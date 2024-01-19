import express from 'express';

import shipmentController from '../../controllers/shipment/shipmentController.js'


const shipment = express.Router();

shipment.get('/shipment-count', shipmentController.getNewShipmentCount)

shipment.get("/", shipmentController.getShipments)

shipment.delete("/:id/product-lots/:productLotId", shipmentController.deleteShipmentProductLots)

shipment.post("/", shipmentController.addShipment)

shipment.get("/products", shipmentController.getShipmentProducts)

shipment.get("/external", shipmentController.getExternalVendorShipment)

shipment.post("/external", shipmentController.addExternalShipmentProduct)

shipment.patch("/", shipmentController.patchShipment)

shipment.patch("/:id", shipmentController.patchShipmentById)
// shipment.get('/:id',shipmentController.viewShipment)

export default shipment;