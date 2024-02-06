import express from 'express';
import shipmentController from '../../controllers/shipment/shipmentController.js'
import authHandler from '../../middlewares/authHandler.js'

const shipment = express.Router();
shipment.use(authHandler.checkTokenValidation)
shipment.get('/company-bu',shipmentController.getCompanyBu) // TODO to be moved to company module
shipment.get('/buyer-companies',shipmentController.getBuyerCompanies) // TODO to be moved to company module
shipment.delete("/:shipmentId/product-lots/:productLotId", shipmentController.deleteShipmentProductLots)

shipment.post("/", shipmentController.createShipment)

shipment.get("/products", shipmentController.getShipmentProducts)

shipment.get("/external", shipmentController.getExternalVendorShipment)

shipment.post("/external", shipmentController.addExternalShipmentProduct)

shipment.patch("/:shipmentId", shipmentController.patchShipmentById)

shipment.get('/:shipmentId', shipmentController.viewShipment)
shipment.patch('/', shipmentController.patchShipment) // it has link,unlink,shipmentRead API // patchShipment
shipment.delete('/', shipmentController.deleteShipment)
shipment.post('/:shipmentId/shipment-product', shipmentController.addShipmentProduct)
shipment.delete('/:shipmentId/shipment-product/:productId', shipmentController.deleteShipmentProduct)
shipment.post('/external-vendor', shipmentController.createExtShipment)
shipment.get('/external-vendor/:productId', shipmentController.viewExtShipment)
shipment.get("/", shipmentController.getShipments)
shipment.get('/uom/:id', shipmentController.getUom)
shipment.patch("/:shipmentId", shipmentController.patchShipmentById)
 
// shipment.get('/view-txn-certificate/:id',shipmentController.viewTxnCertificate)
export default shipment;