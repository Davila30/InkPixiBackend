const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

// Configura Express pero NO abre el puerto (eso lo hace server.js).
const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json());

app.use(routes);

// Siempre al final, después de todas las rutas.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
