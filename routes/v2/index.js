import express from 'express';
import companyRoute from './companyRoute.js';
import useRoute from './userRoute.js';
import tracerTestRoute from './tracerTestRoute.js'
import lookupsRoute from './lookupsRoute.js'
import publicRoute from './publicRoute.js';

const router = express.Router();
router.use('/companies', companyRoute);
router.use('/user',useRoute);
router.use('/tracer-tests',tracerTestRoute);
router.use('/public',publicRoute)

export default router;


