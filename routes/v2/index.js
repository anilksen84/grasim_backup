import express from 'express';

import shipmentRoute from './shipmentRoute.js'


const router = express.Router();

router.use('/shipments', shipmentRoute)
export default router;
