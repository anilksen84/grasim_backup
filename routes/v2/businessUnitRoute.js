import express from 'express'
import businessUnitController from '../../controllers/businessUnit/businessUnitController.js'
import authHandler from '../../middlewares/authHandler.js'

const businessUnitRoute = express.Router()
businessUnitRoute.use(authHandler.checkTokenValidation)

businessUnitRoute.get("/:businessUnitId", businessUnitController.getBusinessUnitById)

businessUnitRoute.delete("/:businessUnitId", businessUnitController.deleteBusinessUnit)

businessUnitRoute.get("/", businessUnitController.getBusinessUnit)

businessUnitRoute.post("/", businessUnitController.createCompanyBusinessUnit)


export default businessUnitRoute;