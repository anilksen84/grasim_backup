import express from 'express';
import coRoute from './companyRoute.js';
import useRoute from './userRoute.js';


const router = express.Router();
router.use('/company', coRoute);
router.use('/user',useRoute);
// router.use('/order',)
export default router;


