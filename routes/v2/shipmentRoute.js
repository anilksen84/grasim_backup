import express from 'express';

import shipmentController from '../../controllers/shipment/shipmentController.js'


const shipment = express.Router();

shipment.get('/shipment-count', shipmentController.getNewShipmentCount)

shipment.get("/", shipmentController.getShipments)
// shipment.get('/:id',shipmentController.viewShipment)

export default shipment;