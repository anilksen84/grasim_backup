import express from 'express'
import authHandler from '../../middlewares/authHandler.js';
import adminReportController from '../../controllers/reports/adminReportController.js';

const reportsRoute = express.Router();
reportsRoute.use(authHandler.checkTokenValidation)

reportsRoute.get("", adminReportController.getAdminReport)
reportsRoute.get("/getAdminUserData", adminReportController.getAdminUserData)
reportsRoute.get("/getAdminProductData", adminReportController.getAdminProductData)
reportsRoute.get("/getAllStockProductData", adminReportController.getAllStockProductData)
reportsRoute.get("/getOrderShipmentData", adminReportController.getOrderShipmentData)
// Route to get the order data in the Admin Reports
reportsRoute.get("/getOrderData", adminReportController.getOrderData)
reportsRoute.get("/getProductMasterData", adminReportController.getProductMasterData)

export default reportsRoute