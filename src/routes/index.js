const { Router } = require('express');
const healthRoutes = require('./health.routes');
const obrasRoutes = require('./obras.routes');

const router = Router();

router.use(healthRoutes);
router.use(obrasRoutes);

module.exports = router;
