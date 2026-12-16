-- =====================================================================
-- InkPixi · Autenticación (Supabase Auth) + RLS
-- Ejecutar en Supabase -> SQL Editor. Se puede ejecutar varias veces
-- (es idempotente): si ya lo habías ejecutado antes, no falla.
--
-- IMPORTANTE: el backend Express usa Prisma con el usuario "postgres",
-- que NO le afectan estas políticas. Este script protege el acceso directo
-- desde Android/Angular con la clave publishable (API de Supabase).
-- =====================================================================

-- 1. Vincular "User" con Supabase Auth ---------------------------------
alter table "User"
  add column if not exists "authId" uuid unique references auth.users (id) on delete cascade;

-- La contraseña la gestiona Supabase Auth, no la tabla "User".
alter table "User"
  alter column "passwordHash" drop not null;

-- 2. Crear la fila en "User" automáticamente al registrarse -------------
create or replace function public.handle_new_user () returns trigger
language plpgsql security definer
set search_path = public as $$
declare
  base_name text := coalesce(
    nullif(new.raw_user_meta_data->>'username', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'user'
  );
begin
  insert into "User" ("authId", email, username, "fullName")
  values (
    new.id,
    coalesce(new.email, new.id::text || '@sin-email.invalid'),
    base_name || '_' || substr(new.id::text, 1, 4),  -- evita choques de username
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), base_name)
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- 3. Helper: id numérico del usuario logueado ----------------------------
create or replace function public.current_user_id () returns int
language sql stable security definer
set search_path = public as $$
  select id from "User" where "authId" = auth.uid()
$$;

-- 4. Activar RLS (sin políticas = tabla cerrada) -------------------------
alter table "User"             enable row level security;
alter table "Image"            enable row level security;
alter table "Category"         enable row level security;
alter table "ImageCategory"    enable row level security;
alter table "Favorite"         enable row level security;
alter table "Portfolio"        enable row level security;
alter table "_prisma_migrations" enable row level security;

-- 5. Permisos por columna en "User" (sin email, passwordHash ni authId) ---
-- OJO: con esto, desde la API un "select=*" sobre "User" falla; hay que pedir
-- las columnas concretas: id, username, fullName, avatarUrl, location, createdAt.
revoke all on "User" from anon, authenticated;

grant select (id, username, "fullName", "avatarUrl", location, "createdAt")
  on "User" to anon, authenticated;

grant update (username, "fullName", "avatarUrl", location)
  on "User" to authenticated;

-- 6. Políticas (se borran antes por si ya existían) -----------------------
-- User
drop policy if exists "perfiles públicos" on "User";
create policy "perfiles públicos" on "User"
  for select to anon, authenticated using (true);

drop policy if exists "editar mi perfil" on "User";
create policy "editar mi perfil" on "User"
  for update to authenticated
  using (id = current_user_id ())
  with check (id = current_user_id ());

-- Image
drop policy if exists "ver imágenes" on "Image";
create policy "ver imágenes" on "Image"
  for select to anon, authenticated using (true);

drop policy if exists "subir mis imágenes" on "Image";
create policy "subir mis imágenes" on "Image"
  for insert to authenticated with check ("userId" = current_user_id ());

drop policy if exists "editar mis imágenes" on "Image";
create policy "editar mis imágenes" on "Image"
  for update to authenticated
  using ("userId" = current_user_id ())
  with check ("userId" = current_user_id ());

drop policy if exists "borrar mis imágenes" on "Image";
create policy "borrar mis imágenes" on "Image"
  for delete to authenticated using ("userId" = current_user_id ());

-- Portfolio
drop policy if exists "ver portfolios" on "Portfolio";
create policy "ver portfolios" on "Portfolio"
  for select to anon, authenticated using (true);

drop policy if exists "crear mi portfolio" on "Portfolio";
create policy "crear mi portfolio" on "Portfolio"
  for insert to authenticated with check ("userId" = current_user_id ());

drop policy if exists "editar mi portfolio" on "Portfolio";
create policy "editar mi portfolio" on "Portfolio"
  for update to authenticated
  using ("userId" = current_user_id ())
  with check ("userId" = current_user_id ());

drop policy if exists "borrar mi portfolio" on "Portfolio";
create policy "borrar mi portfolio" on "Portfolio"
  for delete to authenticated using ("userId" = current_user_id ());

-- Category (solo lectura desde las apps)
drop policy if exists "ver categorías" on "Category";
create policy "ver categorías" on "Category"
  for select to anon, authenticated using (true);

-- ImageCategory (solo sobre mis imágenes)
drop policy if exists "ver categorías de imágenes" on "ImageCategory";
create policy "ver categorías de imágenes" on "ImageCategory"
  for select to anon, authenticated using (true);

drop policy if exists "asignar categoría a mi imagen" on "ImageCategory";
create policy "asignar categoría a mi imagen" on "ImageCategory"
  for insert to authenticated
  with check (
    exists (
      select 1 from "Image" i
      where i.id = "ImageCategory"."imageId"
        and i."userId" = current_user_id ()
    )
  );

drop policy if exists "quitar categoría de mi imagen" on "ImageCategory";
create policy "quitar categoría de mi imagen" on "ImageCategory"
  for delete to authenticated
  using (
    exists (
      select 1 from "Image" i
      where i.id = "ImageCategory"."imageId"
        and i."userId" = current_user_id ()
    )
  );

-- Favorite (privados)
drop policy if exists "ver mis favoritos" on "Favorite";
create policy "ver mis favoritos" on "Favorite"
  for select to authenticated using ("userId" = current_user_id ());

drop policy if exists "añadir favorito" on "Favorite";
create policy "añadir favorito" on "Favorite"
  for insert to authenticated with check ("userId" = current_user_id ());

drop policy if exists "quitar favorito" on "Favorite";
create policy "quitar favorito" on "Favorite"
  for delete to authenticated using ("userId" = current_user_id ());

-- 7. Permisos de tabla y secuencias --------------------------------------
grant select on "Image", "Portfolio", "Category", "ImageCategory" to anon;

grant select, insert, update, delete
  on "Image", "Portfolio", "ImageCategory", "Favorite" to authenticated;

grant select on "Category" to authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- 8. Acceso total para service_role (clave secreta de Supabase) -----------
-- Estaba sin conceder: si algún día se usa supabase-js con la clave secreta
-- (en vez de Prisma), sin estos permisos devuelve "permission denied for table".
-- service_role se salta el RLS, pero los permisos de tabla sí los necesita.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
