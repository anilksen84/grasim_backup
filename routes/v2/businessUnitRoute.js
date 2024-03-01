import express from 'express'
import businessUnitController from '../../controllers/businessUnit/businessUnitController.js'
import authHandler from '../../middlewares/authHandler.js'

const businessUnitRoute = express.Router()
businessUnitRoute.use(authHandler.checkTokenValidation)

businessUnitRoute.get("/company", businessUnitController.getBusinessUnit)

businessUnitRoute.get("/:businessUnitId", businessUnitController.getBusinessUnitById)

businessUnitRoute.delete("/:businessUnitId", businessUnitController.deleteBusinessUnit)

businessUnitRoute.post("/", businessUnitController.createCompanyBusinessUnit)

businessUnitRoute.put("/", businessUnitController.updateCompanyBusinessUnit)

// API ENDPOINT TO GET BUSINESS UNIT DETAILS BY COMPANY BU ID
businessUnitRoute.get("/:id", businessUnitController.getBusniessUnitDetailsbyID);
// API ENDPOINT TO GET ALL BUSINESS UNIT LSIT BY VARIOUS FILTERS (SEARCH FILTER, PAGE_NO, PAGE_SIZE)
businessUnitRoute.get("/", businessUnitController.getAllBusniessUnits);


export default businessUnitRoute;