const { Router } = require('express');
const { getObras } = require('../controllers/obras.controller');

const router = Router();

router.get('/obras', getObras);

module.exports = router;
