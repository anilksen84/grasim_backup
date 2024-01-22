import express from 'express';
import coRoute from './companyRoute.js';
import useRoute from './userRoute.js';

import shipmentRoute from './shipmentRoute.js'


const router = express.Router();
router.use('/company', coRoute);
router.use('/user', useRoute);

router.use('/shipments', shipmentRoute)
export default router;
