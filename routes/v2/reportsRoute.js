import express from 'express'
import authHandler from '../../middlewares/authHandler.js';
import adminReportController from '../../controllers/reports/adminReportController.js';

const reportsRoute = express.Router();
reportsRoute.use(authHandler.checkTokenValidation)

reportsRoute.get("", adminReportController.getAdminReport)
reportsRoute.get("/getAdminUserData", adminReportController.getAdminUserData)
reportsRoute.get("/getAdminProductData", adminReportController.getAdminProductData)


export default reportsRoute