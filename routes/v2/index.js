import express from 'express';
import coRoute from './companyRoute.js';
import useRoute from './userRoute.js';
import orderRoute from './orderRoute.js'
import lookups from './publicRoute.js';
import shipmentRoute from './shipmentRoute.js'


const router = express.Router();
router.use('/company', coRoute);
router.use('/user',useRoute);
router.use('/orders',orderRoute);
router.use('/public/lookups',lookups);
router.use('/shipments',shipmentRoute)
export default router;
