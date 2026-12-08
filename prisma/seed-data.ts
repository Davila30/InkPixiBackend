// Construye los datos de prueba de InkPixi sin tocar la base de datos.

export type SaveType = 'FAVORITE' | 'SAVED';

export interface SeedUser {
  username: string;
  email: string;
  fullName: string;
  location: string;
  portfolio: { title: string; description: string };
}

export interface SeedImage {
  ownerIndex: number; // posición del usuario dentro de SeedData.users (0..9)
  title: string;
  description: string;
  url: string;
  publicId: string;
  price: string | null;
  format: string | null;
  categories: string[];
}

export interface SeedFavorite {
  userIndex: number;
  imageIndex: number;
  type: SaveType;
}

export interface SeedData {
  users: SeedUser[];
  categories: string[];
  images: SeedImage[];
  favorites: SeedFavorite[];
}

// Contraseña común de todos los usuarios de prueba (se guarda con hash bcrypt)
export const SEED_PASSWORD = 'InkPixi2026!';

const CATEGORIES = [
  'Concept Art',
  'Diseño de Personajes',
  'Ilustración Digital',
  'Entornos y Escenarios',
  'Retrato',
  'Arquitectura',
  'Boceto',
];

const PEOPLE = [
  ['ana_trazos', 'Ana García Ruiz', 'Madrid', 'Dibujo a lápiz, sobre todo retrato y figura humana.'],
  ['marcos_tinta', 'Marcos Fernández Gil', 'Barcelona', 'Ilustración a tinta y estudios de arquitectura.'],
  ['lucia_boceto', 'Lucía Moreno Vidal', 'Valencia', 'Cuaderno de bocetos diario: gente, calles y escenarios.'],
  ['pablo_carbon', 'Pablo Sánchez Ortega', 'Sevilla', 'Carboncillo y sanguina. Paisaje y concept art.'],
  ['carmen_lineas', 'Carmen Díaz Navarro', 'Zaragoza', 'Dibujo de línea fina y estudios del natural.'],
  ['javi_grafito', 'Javier Romero Castillo', 'Málaga', 'Grafito realista y diseño de personajes por encargo.'],
  ['elena_sepia', 'Elena Torres Molina', 'Bilbao', 'Tintas sepia e ilustración digital atmosférica.'],
  ['hugo_croquis', 'Hugo Vega Lara', 'Granada', 'Croquis urbanos y arquitectura fantástica.'],
  ['sofia_pluma', 'Sofía Herrero Campos', 'Valladolid', 'Pluma, tinta e ilustración editorial.'],
  ['marta_estudio', 'Marta Iglesias León', 'Alicante', 'Estudios de figura, luz y anatomía.'],
] as const;

// 30 obras (3 por usuario) con categorías y precios variados (null = no está a la venta)
const ARTWORKS: Omit<SeedImage, 'publicId' | 'format'>[] = [
  // Usuario 0: ana_trazos
  { ownerIndex: 0, title: 'Estudio de mirada en grafito', description: 'Retrato rápido a lápiz HB y 4B sobre papel rugoso.', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&q=80', price: '45.00', categories: ['Retrato', 'Boceto'] },
  { ownerIndex: 0, title: 'Luz de mediodía en el estudio', description: 'Boceto tonal centrado en sombras duras.', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=80', price: null, categories: ['Boceto'] },
  { ownerIndex: 0, title: 'Perfil clásico en sanguina', description: 'Práctica de proporciones faciales.', url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&q=80', price: '75.00', categories: ['Retrato'] },

  // Usuario 1: marcos_tinta
  { ownerIndex: 1, title: 'Catedral sumergida', description: 'Concept art de arquitectura gótica inundada.', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900&q=80', price: '150.00', categories: ['Arquitectura', 'Concept Art'] },
  { ownerIndex: 1, title: 'Puente del distrito alto', description: 'Ilustración a tinta china y aguada.', url: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=900&q=80', price: '95.00', categories: ['Arquitectura', 'Entornos y Escenarios'] },
  { ownerIndex: 1, title: 'Apuntes de fachadas antiguas', description: 'Página de cuaderno de viaje.', url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&q=80', price: null, categories: ['Arquitectura', 'Boceto'] },

  // Usuario 2: lucia_boceto
  { ownerIndex: 2, title: 'Mercado nocturno de neón', description: 'Exploración de color para escenario cyberpunk.', url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=900&q=80', price: '180.00', categories: ['Entornos y Escenarios', 'Ilustración Digital'] },
  { ownerIndex: 2, title: 'Viajero del desierto', description: 'Diseño inicial de silueta y vestuario.', url: 'https://images.unsplash.com/photo-1549490349-8643362247b5?w=900&q=80', price: '110.00', categories: ['Diseño de Personajes', 'Concept Art'] },
  { ownerIndex: 2, title: 'Bocetos de gestos en cafetería', description: 'Poses de 2 minutos a rotulador.', url: 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=900&q=80', price: null, categories: ['Boceto'] },

  // Usuario 3: pablo_carbon
  { ownerIndex: 3, title: 'Cordillera al amanecer', description: 'Paisaje atmosférico trabajado con carboncillo.', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80', price: '130.00', categories: ['Entornos y Escenarios', 'Concept Art'] },
  { ownerIndex: 3, title: 'Bosque de niebla', description: 'Estudio de profundidad y planos de luz.', url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900&q=80', price: '85.50', categories: ['Entornos y Escenarios'] },
  { ownerIndex: 3, title: 'Ruinas en el acantilado', description: 'Composición en blanco y negro.', url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=900&q=80', price: null, categories: ['Concept Art', 'Arquitectura'] },

  // Usuario 4: carmen_lineas
  { ownerIndex: 4, title: 'Botánica fantástica I', description: 'Ilustración de flora imaginaria con estilógrafo.', url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&q=80', price: '55.00', categories: ['Ilustración Digital', 'Boceto'] },
  { ownerIndex: 4, title: 'Retrato botánico', description: 'Fusión de retrato y elementos orgánicos.', url: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900&q=80', price: '140.00', categories: ['Retrato', 'Ilustración Digital'] },
  { ownerIndex: 4, title: 'Estudio de manos entrelazadas', description: 'Práctica anatómica a línea limpia.', url: 'https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=900&q=80', price: null, categories: ['Boceto'] },

  // Usuario 5: javi_grafito
  { ownerIndex: 5, title: 'Guardiana del templo', description: 'Character sheet completo con vistas frontal y dorsal.', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&q=80', price: '260.00', categories: ['Diseño de Personajes', 'Concept Art'] },
  { ownerIndex: 5, title: 'Alquimista errante', description: 'Diseño de personaje y props principales.', url: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?w=900&q=80', price: '210.00', categories: ['Diseño de Personajes'] },
  { ownerIndex: 5, title: 'Expresiones faciales - Pack', description: 'Hoja de expresiones para animación.', url: 'https://images.unsplash.com/photo-1578926375605-eaf7559b1458?w=900&q=80', price: null, categories: ['Diseño de Personajes', 'Boceto'] },

  // Usuario 6: elena_sepia
  { ownerIndex: 6, title: 'Puerto de bruma', description: 'Ilustración digital con paleta cálida y atmósfera densa.', url: 'https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=900&q=80', price: '175.00', categories: ['Ilustración Digital', 'Entornos y Escenarios'] },
  { ownerIndex: 6, title: 'Observatorio astronómico', description: 'Concept art de interior con iluminación dramática.', url: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=900&q=80', price: '300.00', categories: ['Concept Art', 'Arquitectura'] },
  { ownerIndex: 6, title: 'Miniaturas de composición', description: 'Thumbnails en escala de grises.', url: 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=900&q=80', price: null, categories: ['Concept Art', 'Boceto'] },

  // Usuario 7: hugo_croquis
  { ownerIndex: 7, title: 'Ciudadela vertical', description: 'Diseño arquitectónico sci-fi en perspectiva.', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900&q=80', price: '220.00', categories: ['Arquitectura', 'Concept Art'] },
  { ownerIndex: 7, title: 'Callejón de los faroles', description: 'Escenario urbano nocturno.', url: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=900&q=80', price: '90.00', categories: ['Entornos y Escenarios', 'Arquitectura'] },
  { ownerIndex: 7, title: 'Perspectiva a dos puntos', description: 'Ejercicio de estructura arquitectónica.', url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&q=80', price: null, categories: ['Arquitectura', 'Boceto'] },

  // Usuario 8: sofia_pluma
  { ownerIndex: 8, title: 'Crónicas del bosque antiguo', description: 'Portada ilustrada para novela de fantasía.', url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&q=80', price: '350.00', categories: ['Ilustración Digital', 'Concept Art'] },
  { ownerIndex: 8, title: 'Caballero de la orden gris', description: 'Ilustración de personaje con armadura detallada.', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&q=80', price: '165.00', categories: ['Diseño de Personajes', 'Ilustración Digital'] },
  { ownerIndex: 8, title: 'Boceto de criatura alada', description: 'Diseño preliminar de fauna fantástica.', url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&q=80', price: null, categories: ['Concept Art', 'Boceto'] },

  // Usuario 9: marta_estudio
  { ownerIndex: 9, title: 'Retrato al óleo digital', description: 'Estudio de pincelada y temperatura de color.', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&q=80', price: '120.50', categories: ['Retrato', 'Ilustración Digital'] },
  { ownerIndex: 9, title: 'Figura en movimiento', description: 'Estudio dinámico de anatomía y telas.', url: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900&q=80', price: '65.00', categories: ['Boceto', 'Ilustración Digital'] },
  { ownerIndex: 9, title: 'Estudio de iluminación lateral', description: 'Práctica de claroscuro en rostro.', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=80', price: null, categories: ['Retrato', 'Boceto'] },
];

export function buildSeed(): SeedData {
  const users: SeedUser[] = PEOPLE.map(([username, fullName, location, bio]) => ({
    username,
    email: `${username}@inkpixi.test`,
    fullName,
    location,
    portfolio: {
      title: `Portfolio de ${fullName.split(' ')[0]}`,
      description: bio,
    },
  }));

  const images: SeedImage[] = ARTWORKS.map((art, i) => ({
    ...art,
    publicId: `seed/inkpixi-obra-${String(i + 1).padStart(2, '0')}`,
    format: 'jpg',
  }));

  // Cada usuario marca 2 FAVORITE y 1 SAVED sobre obras de otros artistas
  const favorites: SeedFavorite[] = [];
  const used = new Set<string>();
  const add = (userIndex: number, type: SaveType, start: number, step: number, n: number) => {
    let added = 0;
    for (let j = 0; j < images.length && added < n; j++) {
      const imageIndex = (start + j * step) % images.length;
      const key = `${userIndex}:${imageIndex}:${type}`;
      const image = images[imageIndex];
      if (!image || image.ownerIndex === userIndex || used.has(key)) continue;
      used.add(key);
      favorites.push({ userIndex, imageIndex, type });
      added++;
    }
  };

  users.forEach((_, u) => {
    add(u, 'FAVORITE', u * 3 + 4, 7, 2);
    add(u, 'SAVED', u * 5 + 2, 11, 1);
  });

  return { users, categories: CATEGORIES, images, favorites };
}