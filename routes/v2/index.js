import express from 'express';
import companyRoute from './companyRoute.js';
import userRoute from './userRoute.js';
import tracerTestRoute from './tracerTestRoute.js'
import lookupsRoute from './lookupsRoute.js'
import publicRoute from './publicRoute.js';
import processLossRoute from './processLossRoute.js';
import productRoute from './productRoute.js';
import bannerRoute from './bannerRoute.js';
import businessUnitRoute from './businessUnitRoute.js';
import orderRoute from './orderRoute.js';
import tracerTestRoute from './tracerTestRoute.js';


const router = express.Router();
router.use('/companies', companyRoute);
router.use('/users', userRoute);
router.use('/public', publicRoute);
router.use('/orders', orderRoute)
router.use("/banners", bannerRoute)
router.use("/business-units", businessUnitRoute)
router.use("/process-loss", processLossRoute)
router.use("/products", productRoute)
router.use("/users", userRoute)
router.use('/tracer-tests',tracerTestRoute);
export default router;


