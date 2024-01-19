import express from 'express';
import companyRoute from './companyRoute.js';
import useRoute from './userRoute.js';
import adminRoute from './adminRoute.js';
import publicRoute from './publicRoute.js';

const router = express.Router();
router.use('/companies', companyRoute);
router.use('/user',useRoute);
router.use('/admin', adminRoute);
router.use('/public',publicRoute);
// router.use('/order',)
export default router;


