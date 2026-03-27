import express from 'express';
import companyRoute from './companyRoute.js';
import userRoute from './userRoute.js';
import tracerTestRoute from './tracerTestRoute.js'
// import lookupsRoute from './lookupsRoute.js'
import publicRoute from './publicRoute.js';
import processLossRoute from './processLossRoute.js';
import productRoute from './productRoute.js';
import bannerRoute from './bannerRoute.js';
import businessUnitRoute from './businessUnitRoute.js';
import orderRoute from './orderRoute.js';
import uploadRoute from './uploadRoute.js';
import taggingRoute from './tagRoute.js'
import shipmentRoute from './shipmentRoute.js'
//import registerRoute from './registerRoute.js';
import stocksRoute from './stocksRoute.js';
import auditTrailRoute from './auditTrailRoute.js';
import reportsRoute from './reportsRoute.js';
import videosRoute from './videosRoute.js';
import dashboardRoute from './dashboardRoute.js';

import rmUser from './rmUserRoute.js'
import forestRoute from './forestRoute.js';
import PulpRoute from './pulpRoute.js';
import birlaFibreRoute from './birlaFibreRoute.js';

const router = express.Router();
router.use('/companies', companyRoute);
router.use('/users', userRoute);
router.use('/public', publicRoute);
router.use('/orders', orderRoute)
router.use("/banners", bannerRoute)
router.use("/business-units", businessUnitRoute)
router.use("/process-loss", processLossRoute)
router.use("/products", productRoute)
router.use("/upload", uploadRoute)
router.use('/tags', taggingRoute)
router.use('/shipments', shipmentRoute)
//router.use("/register", registerRoute)
router.use("/stocks", stocksRoute);
router.use("/auditTrail", auditTrailRoute);
router.use('/tracer-tests', tracerTestRoute);
router.use('/reports', reportsRoute);
router.use('/video', videosRoute);
router.use('/dashboard', dashboardRoute);

router.use('/relationship-manager', rmUser);
router.use('/forests', forestRoute);
router.use('/pulps', PulpRoute);
router.use('/birla-fibres', birlaFibreRoute)

export default router;
