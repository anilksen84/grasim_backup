import express from 'express';
import shipmentController from '../../controllers/shipment/shipmentController.js'
import authHandler from '../../middlewares/authHandler.js'


const shipment = express.Router();
shipment.use(authHandler.checkTokenValidation)

shipment.get('/shipment-count', shipmentController.getNewShipmentCount)

shipment.get("/", shipmentController.getShipments)

shipment.delete("/:shipmentId/product-lots/:productLotId", shipmentController.deleteShipmentProductLots)

shipment.post("/", shipmentController.createShipment)

shipment.get("/products", shipmentController.getShipmentProducts)

shipment.get("/external", shipmentController.getExternalVendorShipment)

shipment.post("/external", shipmentController.addExternalShipmentProduct)

shipment.patch("/", shipmentController.patchShipment)

shipment.patch("/:shipmentId", shipmentController.patchShipmentById)
// shipment.get('/:id',shipmentController.viewShipment)

export default shipment;