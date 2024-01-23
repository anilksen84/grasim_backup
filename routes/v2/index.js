import express from 'express';
import coRoute from './companyRoute.js';
import useRoute from './userRoute.js';
import orderRoute from './orderRoute.js'
import publicRoute from './publicRoute.js';


const router = express.Router();
router.use('/company', coRoute);
router.use('/user',useRoute);
router.use('/orders',orderRoute);
router.use('/public',publicRoute);
export default router;
