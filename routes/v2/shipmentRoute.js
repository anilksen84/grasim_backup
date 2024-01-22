import express from 'express'; 

import shipmentController from '../../controllers/shipment/shipmentController.js'

const shipment = express.Router();

shipment.get('/shipment-count',shipmentController.getNewShipmentCount)

shipment.get('/:shipmentId/certificate',shipmentController.getShipmentCertificate)

shipment.get('/:shipmentId/shipmentDocument',shipmentController.getShipmentDocument)

shipment.get('/:shipmentId/shipmentEmailUsers',shipmentController.getShipmentEmailUsers)

shipment.get('/:shipmentId/validate-shipment-lot-existence',shipmentController.validateShipmentLotExistence)

shipment.get('/:assetsId/shipmentIdByAssetsId',shipmentController.getShipmentIdByAssetsId)

shipment.get('/:shipmentId/shipmentProducts',shipmentController.getShipmentProductsByOrderId)

//shipment.get('/:shipmentId/get-export-documentBy-shipmentId',shipmentController.getExportDocumentShipmentId)
//Not in Use
//shipment.get('/:id',shipmentController.viewShipment)
shipment.put("/document/:shipmentDocumentId", shipmentController.rejectShipmentDocument)

shipment.put("/updateProductQty/:shipmentProductId", shipmentController.updateShipmentProductReceQty)

shipment.patch('/document',shipmentController.updateShipmentDocument) 

shipment.patch("/:shipmentId/shipmentProduct/:shipmentProductId", shipmentController.updateShipmentProduct) 

shipment.patch("/:shipmentId", shipmentController.updateShipment) //

shipment.patch("/:shipmentId/updateReturn-shipment-stock", shipmentController.updateReturnShipmentStock) 

shipment.patch("/:shipmentId/update-productLot", shipmentController.updateShipmentProductLot) 

shipment.patch("/:shipmentId/reversal-received-reject-shipment", shipmentController.updateReversalReceRejShipment) 

shipment.put("/cancelShipment/:shipmentId", shipmentController.cancelShipment) //

shipment.put("/rejectShipment/:shipmentId", shipmentController.rejectShipment) //

shipment.put("/ext-vendor-shipments-update/:shipmentId", shipmentController.extVendorUpdate) //

shipment.put("/ext-vendor-shipments-product-update/:shipmentId", shipmentController.extVendorProductUpdate) //

shipment.patch("/placeShipment/:shipmentId", shipmentController.placeShipment) //

shipment.post("/addShipmentProductLots", shipmentController.addShipmentProductLots) // Testing Pending

shipment.post("/deleteExtVendorShipment", shipmentController.deleteExtVendorShipment) // Testing Pending usp_delete_ext_vendor_shipment

shipment.post("/deleteExtVendorShipmentProduct", shipmentController.deleteExtVendorShipmentProduct) // Testing Pending usp_delete_ext_vendor_shipment

shipment.get('/validate-stock',shipmentController.validateStock)

shipment.get('/get-shipment-prodcutId',shipmentController.getShipmentProductId) // not in list

shipment.get('/:shipmentProductId/shipment-lots',shipmentController.shipmentLots) 

shipment.get('/:shipmentId/check-shipment-lots',shipmentController.checkShipmentLots) //

shipment.get('/:orderId/shipment-trace-orderId',shipmentController.shipmentTraceByOrderId) //

shipment.get('/:shipmentId/shipment-trace-shipmentId',shipmentController.shipmentTraceByShipmentId) //

shipment.get('/:shipmentId/certificate-trace-shipmentId',shipmentController.shipmentTraceByShipmentId) //

shipment.get('/:shipmentId/shipment-trace-geo',shipmentController.shipmentTraceGeoByShipmentId) //

shipment.get('/:shipmentId/getProductsBy-shipmentId',shipmentController.getShipmentProductByShipmentId) //
shipment.get('/:orderId/shipment-trace-shipmentId',shipmentController.shipmentTraceByShipmentId) //testing pending

shipment.post('/getShipment-invoiceNumber',shipmentController.getShipmentIdByInvoiceNumber) // Not found in List

shipment.post('/check-productLots',shipmentController.checkProductLotsDuplicate) 

shipment.post('/upload',shipmentController.uploadShipmentCsv) 




export default shipment;

