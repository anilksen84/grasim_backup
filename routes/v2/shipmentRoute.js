import express from 'express';
import shipmentController from '../../controllers/shipment/shipmentController.js'

const shipment = express.Router();

// shipment.get('/',shipmentController.getNewShipmentCount)
shipment.get('/:shipmentId', shipmentController.viewShipment)
shipment.patch('/', shipmentController.patchShipment) // it has link,unlink,shipmentRead API // patchShipment
shipment.delete('/', shipmentController.deleteShipment)
shipment.post('/:shipmentId/shipment-product', shipmentController.addShipmentProduct)
shipment.delete('/:shipmentId/shipment-product/:productId', shipmentController.deleteShipmentProduct)
shipment.post('/external-vendor', shipmentController.createExtShipment)
shipment.get('/external-vendor/:productId', shipmentController.viewExtShipment)
shipment.post('/', shipmentController.createShipment)
// shipment.get('/view-txn-certificate/:id',shipmentController.viewTxnCertificate)
export default shipment;