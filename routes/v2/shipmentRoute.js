import express from 'express';
import shipmentController from '../../controllers/shipment/shipmentController.js'
import authHandler from '../../middlewares/authHandler.js'

const shipment = express.Router();
shipment.use(authHandler.checkTokenValidation)
shipment.get('/company-bu',shipmentController.getCompanyBu) // TODO to be moved to company module
shipment.get('/buyer-companies',shipmentController.getBuyerCompanies) // TODO to be moved to company module
shipment.get("/products", shipmentController.getShipmentProducts)
shipment.get("/buyerOrders",shipmentController.getBuyerOrders)
shipment.get("/external", shipmentController.getExternalVendorShipment)

shipment.get('/:shipmentId', shipmentController.getShipmentById) // no need session

shipment.delete('/:shipmentId', shipmentController.deleteShipment)

shipment.get('/:shipmentId/products', shipmentController.getShipmentProductsByOrderId) // no need session

shipment.get('/:shipmentProductId/shipment-lots', shipmentController.shipmentLots)

shipment.get('/shipmentId-invoiceNumber/:invoiceNumber', shipmentController.getShipmentIdByInvoiceNumber)//session done

shipment.patch("/document", shipmentController.patchShipmentDocument) // session done

shipment.patch("/productQuantity/:shipmentProductId", shipmentController.updateShipmentProductReceQty) // session done

shipment.patch("/:shipmentId/products/:shipmentProductId", shipmentController.patchShipmentProduct) //session done

shipment.put("/:shipmentId", shipmentController.updateShipment) // session done

shipment.patch("/:shipmentId/return-shipment-stock", shipmentController.updateReturnShipmentStock) //session done

shipment.patch("/productLot", shipmentController.patchShipmentProductLot) // session done

 shipment.patch("/", shipmentController.patchShipment) // session done

shipment.patch("/external-vendor-shipments", shipmentController.extVendorUpdate) // session done

shipment.patch("/external-vendor-shipments-product", shipmentController.extVendorProductUpdate) // session done

 shipment.post("/shipmentProductLots", shipmentController.addShipmentProductLots) // session done

 shipment.delete("/extVendorShipment", shipmentController.deleteExtVendorShipment) // session done

 shipment.delete("/extVendorShipmentProduct", shipmentController.deleteExtVendorShipmentProduct) // session done

 shipment.get('/:orderId/shipment-trace-orderId', shipmentController.shipmentTraceByOrderId) //testing pending
// // // SHOULD PASS BULK IN THE PARAMETER FOR CSV UPLOAD
// // shipment.post('/upload', shipmentController.uploadShipmentCsv)

shipment.delete("/:shipmentId/product-lots/:productLotId", shipmentController.deleteShipmentProductLots)

shipment.post("/", shipmentController.createShipment)

shipment.get("/products", shipmentController.getShipmentProducts)

shipment.post("/external", shipmentController.addExternalShipmentProduct)

shipment.patch("/:shipmentId", shipmentController.patchShipmentById)

// shipment.get('/:shipmentId', shipmentController.viewShipment)

shipment.patch('/', shipmentController.patchShipment) // it has link,unlink,shipmentRead API // patchShipment

shipment.post('/:shipmentId/shipment-product', shipmentController.addShipmentProduct)

shipment.delete('/:shipmentId/shipment-product/:productId', shipmentController.deleteShipmentProduct)

shipment.post('/external-vendor', shipmentController.createExtShipment)

shipment.get('/external-vendor/:productId', shipmentController.viewExtShipment)

shipment.get("/", shipmentController.getShipments)

shipment.get('/uom/:id', shipmentController.getUom)

shipment.patch("/:shipmentId", shipmentController.patchShipmentById)


 
// shipment.get('/view-txn-certificate/:id',shipmentController.viewTxnCertificate)
export default shipment;