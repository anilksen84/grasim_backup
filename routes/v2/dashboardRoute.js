import express from 'express';
import dashboardController from '../../controllers/dashboard/dashboardController.js';
import authHandler from '../../middlewares/authHandler.js'

const dashboard = express.Router()
dashboard.use(authHandler.checkTokenValidation)


dashboard.get("/sentOrders", dashboardController.getSentOrdersRecords)
dashboard.get("/receivedOrders", dashboardController.getReceivedOrdersRecords)



export default dashboard;