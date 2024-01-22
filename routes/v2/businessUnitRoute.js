import express from 'express'
import businessUnitController from '../../controllers/businessUnit/businessUnitController.js'

const businessUnitRoute = express.Router()

businessUnitRoute.get("/:businessUnitId", businessUnitController.getBusinessUnitById)

businessUnitRoute.delete("/:businessUnitId", businessUnitController.deleteBusinessUnit)


export default businessUnitRoute;