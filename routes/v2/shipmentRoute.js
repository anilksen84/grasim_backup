import express from 'express'; 

import shipmentController from '../../controllers/shipment/shipmentController.js'


const shipment = express.Router();

// shipment.get('/',shipmentController.getNewShipmentCount)
shipment.get('/:id',shipmentController.viewShipment)
shipment.patch('/',shipmentController.shipmentRead)
shipment.delete('/',shipmentController.deleteShipment)
shipment.post('/:id/shipment-product',shipmentController.addShipmentProduct)
shipment.delete('/:id/product/:productid',shipmentController.deleteShipmentProduct)
shipment.post('/external-vendor',shipmentController.createExtShipment) // doubt in this end point
shipment.get('/external-vendor/:productId',shipmentController.viewExtShipment)
shipment.post('/',shipmentController.createShipment)
// shipment.get('/view-txn-certificate/:id',shipmentController.viewTxnCertificate)
export default shipment;