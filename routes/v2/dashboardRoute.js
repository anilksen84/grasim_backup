import express from 'express';
import dashboardController from '../../controllers/dashboard/dashboardController.js';
import authHandler from '../../middlewares/authHandler.js'

const dashboard = express.Router()
dashboard.use(authHandler.checkTokenValidation)


dashboard.get("/sentOrders", dashboardController.getSentOrdersRecords)
dashboard.get("/receivedOrders", dashboardController.getReceivedOrdersRecords)
dashboard.get("/birla-fibre-names", dashboardController.getBirlaFibreNames)
dashboard.get("/dispatchedShipments", dashboardController.getDispatchedShipmentsRecords)
dashboard.get("/receivedShipments", dashboardController.getReceivedShipmentsRecords)
dashboard.get("/stocksLotforCompany", dashboardController.getstocksLotforCompany)
dashboard.get("/geoMapDashboard", dashboardController.getGeoDashboardData)
dashboard.get("/sentOrdersNew", dashboardController.getSentOrdersNewRecords)
dashboard.get("/tracerTest", dashboardController.getTracerTestRecords)
dashboard.get('/company-types', dashboardController.getCompanyTypes)
dashboard.get('/child-company', dashboardController.getChildCompany)
dashboard.get('/product-type', dashboardController.getProductType)
dashboard.get('/inventory', dashboardController.getInventroyRecords)
dashboard.get('/inventory-ageing', dashboardController.getInventroyRecordsageingWise)
dashboard.get("/tracerTest-lab", dashboardController.getTracerTestLabMarketingRecords)
export default dashboard;