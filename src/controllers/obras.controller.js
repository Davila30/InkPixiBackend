const { getAllObras } = require('../services/obras.service');

async function getObras(_req, res, next) {
  try {
    const obras = await getAllObras();
    res.status(200).json(obras);
  } catch (error) {
    next(error);
  }
}

module.exports = { getObras };
