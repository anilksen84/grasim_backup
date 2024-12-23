import express from 'express';
import shipmentController from '../../controllers/shipment/shipmentController.js'
import authHandler from '../../middlewares/authHandler.js'

const shipment = express.Router();
shipment.use(authHandler.checkTokenValidation)
// Route to check for the duplicate Invoice Number for create and update shipment
shipment.get("/check-duplicate-invoice", shipmentController.checkDuplicateInvoiceNumber)  // to check for the duplicate Invoice Number
shipment.get('/company-bu', shipmentController.getCompanyBu) // TODO to be moved to company module
shipment.get('/buyer-companies', shipmentController.getBuyerCompanies) // TODO to be moved to company module
shipment.get("/products", shipmentController.getShipmentProducts)
shipment.get("/buyerOrders", shipmentController.getBuyerOrders)
shipment.get("/external", shipmentController.getExternalVendorShipment)
//shipment.get("/externalProduct", shipmentController.getExternalVendorShipment)

shipment.get('/:shipmentId', shipmentController.getShipmentById)

shipment.delete('/:shipmentId', shipmentController.deleteShipment)

shipment.delete("/:shipmentId/extVendorShipment/:extVendorShipmentId", shipmentController.deleteExtVendorShipment)

shipment.get('/:shipmentId/products', shipmentController.getShipmentProductsByOrderId)

// TO GET STOCK LOTS ATTACHED WITH A PRODUCT IN THE SHIPMENT (GET LOTS BY SHIPMENTPRODUCTID)
shipment.get('/:shipmentProductId/shipment-lots', shipmentController.shipmentLots) // DTO Done

shipment.get('/shipmentId-invoiceNumber/:invoiceNumber', shipmentController.getShipmentIdByInvoiceNumber)//NoDTO

shipment.patch("/document", shipmentController.patchShipmentDocument) // DTO Done

shipment.patch("/productQuantity/:shipmentProductId", shipmentController.updateShipmentProductReceQty) // DTO done

shipment.patch("/:shipmentId/products/:shipmentProductId", shipmentController.patchShipmentProduct) //DTO done

shipment.put("/:shipmentId", shipmentController.updateShipment)

shipment.patch("/:shipmentId/return-shipment-stock", shipmentController.updateReturnShipmentStock) //NoNeedDTO

shipment.patch("/productLot", shipmentController.patchShipmentProductLot) // DTO done

shipment.patch("/", shipmentController.patchShipment)

shipment.patch("/external-vendor-shipments", shipmentController.extVendorUpdate) // DTO done

shipment.patch("/external-vendor-shipments-product", shipmentController.extVendorProductUpdate) // DTO done

shipment.post("/shipmentProductLots", shipmentController.addShipmentProductLots)

shipment.delete("/extVendorShipmentProduct/:extVendorShipmentProductId", shipmentController.deleteExtVendorShipmentProduct) // No Need DTO

shipment.get('/:orderId/shipment-trace-orderId', shipmentController.shipmentTraceByOrderId) //DTO Done
// // // SHOULD PASS BULK IN THE PARAMETER FOR CSV UPLOAD
 shipment.post('/upload', shipmentController.uploadShipmentCsv)

 shipment.post('/upload-document', shipmentController.uploadShipmentQADocument) // TO UPLOAD QA DOCUMENTS IN A SHIPMENT.

shipment.delete("/:shipmentId/product-lots/:shipmentProductLotId", shipmentController.deleteShipmentProductLots)

shipment.delete("/:shipmentProductId/product-lots", shipmentController.deleteStockLotsByShipmentProductId)

shipment.post("/", shipmentController.createShipment)


shipment.post("/external", shipmentController.addExternalShipmentProduct)

shipment.patch("/:shipmentId", shipmentController.patchShipmentById)

// shipment.get('/:shipmentId', shipmentController.viewShipment)

shipment.patch('/', shipmentController.patchShipment) // it has link,unlink,shipmentRead API // patchShipment

shipment.post('/:shipmentId/shipment-product', shipmentController.addShipmentProduct)

shipment.delete('/:shipmentId/shipment-product/:productId', shipmentController.deleteShipmentProduct)

shipment.delete('/:shipmentId/shipment-products', shipmentController.deleteShipmentAllProductsAndLots)

shipment.post('/external-vendor', shipmentController.createExtShipment)

shipment.get('/external-vendor/:productId', shipmentController.viewExtShipment)

shipment.get("/", shipmentController.getShipments)

shipment.get('/uom/:id', shipmentController.getUom)

shipment.get('/assetId/:assetsId', shipmentController.getShipmentIdByAssetsId)



shipment.get('/extShipmentProduct/:productId', shipmentController.viewExtShipmentProduct)

shipment.patch("/api/cancel-shipments", shipmentController.cancelShippedShipments)


// shipment.get('/view-txn-certificate/:id',shipmentController.viewTxnCertificate)
export default shipment;