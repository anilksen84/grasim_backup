import express from 'express';
import companyRoute from './companyRoute.js';
import useRoute from './userRoute.js';
import tracerTestRoute from './tracerTestRoute.js'
import publicRoute from './publicRoute.js';

const router = express.Router();
router.use('/companies', companyRoute);
router.use('/user',useRoute);
router.use('/public',publicRoute);
router.use('/tracer-tests',tracerTestRoute);
export default router;


