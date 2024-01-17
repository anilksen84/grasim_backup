import express from 'express';

import shipmentController from '../../controllers/shipment/shipmentController.js'


const shipment = express.Router();

shipment.get('/shipment-count', shipmentController.getNewShipmentCount)

shipment.get("/", shipmentController.getShipments)

shipment.delete("/:id/product-lots/:productLotId", shipmentController.deleteShipmentProductLots)

shipment.post("/", shipmentController.generateForestShipment)

shipment.get("/products", shipmentController.getShipmentProducts)
// shipment.get('/:id',shipmentController.viewShipment)

export default shipment;