import express from 'express';

import shipmentController from '../../controllers/shipment/shipmentController.js'

const shipment = express.Router();

// 1) REMOVE VERBS FROM THE URL
// 2) MAKE A COMMON CONTROLLER FOR THE REQUESTS ACCORDING TO THE HTTP METHOD USED
// 3) REMOVE THE COMMENTS AFTER COMPLETING


// CHANGE INTO getShipmentById controller AND PASS TYPE AS CERTIFICATE
shipment.get('/:shipmentId', shipmentController.getShipmentById)

// NEVER PASS ANY OTHER ID OTHER THAN shipmentId IF IT IS "/"" URL
shipment.get('/:orderId/shipment-trace-orderId', shipmentController.shipmentTraceByOrderId) //testing pending

// CHANGE THE shipmentProducts into products
shipment.get('/:shipmentId/products', shipmentController.getShipmentProductsByOrderId)

shipment.get('/:shipmentId/validate-stock', shipmentController.validateStock)

// PASS THE ID AS /products/shipmentProductId
shipment.get('/:shipmentProductId/shipment-lots', shipmentController.shipmentLots)


// NEVER PASS ANY OTHER ID OTHER THAN shipmentId IF IT IS "/"" URL
shipment.get('/:orderId/shipment-trace-orderId', shipmentController.shipmentTraceByOrderId) //


// THE URL WILL BE /:shipmentId/products
shipment.get('/:shipmentId/getProductsBy-shipmentId', shipmentController.getShipmentProductByShipmentId) //

shipment.get('/ShipmentId-invoiceNumber/:invoiceNumber', shipmentController.getShipmentIdByInvoiceNumber)



// CHANGE URL
// CHANGE METHOD TO GET
 // Not found in List

// IT IS A PATCH REQUEST AS IT UPDATES ONLY FEW FIELDS
// CHANGE THE CONTROLLER TO patchShipmentDocument
shipment.put("/document/:shipmentDocumentId", shipmentController.rejectShipmentDocument)

// REMOVE UPDATE WORD IN URL
// DON'T USE SHORT-FORM IN URL
// USE /products INSTEAD OF updateProductQty
// IT IS A PATCH REQUEST AS IT UPDATES ONLY FEW FIELDS
shipment.put("/updateProductQty/:shipmentProductId", shipmentController.updateShipmentProductReceQty)

// WHY shipmentDocumentId IS NOT PASSED IN PARAMETER ?
// CHANGE THE CONTROLLER TO patchShipmentDocument
shipment.patch('/document', shipmentController.updateShipmentDocument)

// CHANGE THE shipmentProduct to products instead
// CHANGE THE CONTROLLER TO patchShipmentProduct
shipment.patch("/:shipmentId/shipmentProduct/:shipmentProductId", shipmentController.updateShipmentProduct)


shipment.put("/:shipmentId", shipmentController.updateShipment) 

// NO NEED OF update KEYWORD IN THE URL
// CHANGE THE URL ACCORDING TO THE FUNCTIONALITY
shipment.patch("/:shipmentId/updateReturn-shipment-stock", shipmentController.updateReturnShipmentStock)

// NO NEED OF update KEYWORD IN THE URL
// USE A COMMON CONTROLLER LIKE patchShipmentProductLot
shipment.patch("/:shipmentId/update-productLot", shipmentController.updateShipmentProductLot)

// CHANGE THE URL 
// DON'T USE SHORT FORMS 
shipment.patch("/:shipmentId/reversal-received-reject-shipment", shipmentController.updateReversalReceRejShipment)

// CHANGE TO PATCH
// CHANGE TO PASSING shipmentId AS THE SECOND PART IN URL AND USE A COMMON CONTROLLER LIKE patchShipment
// PASS THE ACTION NEEDED IN REQUEST BODY
shipment.put("/cancelShipment/:shipmentId", shipmentController.cancelShipment) //

// CHANGE TO PATCH
// CHANGE TO PASSING shipmentId AS THE SECOND PART IN URL AND USE A COMMON CONTROLLER LIKE patchShipment
// PASS THE ACTION NEEDED IN REQUEST BODY
shipment.put("/rejectShipment/:shipmentId", shipmentController.rejectShipment) //

// NO SHORT FORM IN URL
// CHANGE THE URL LIKE /external
// NOT A PUT REQUEST
// WHY IS SHIPMENT ID PASSED AS PARAMETER IF THE BODY ALSO CONTAINS SHIPMENT ID
shipment.put("/ext-vendor-shipments-update/:shipmentId", shipmentController.extVendorUpdate) //

// NO SHORT FORM IN URL
// CHANGE THE URL
// NOT A PUT REQUEST
// WHY IS SHIPMENT ID PASSED AS PARAMETER IF THE BODY ALSO CONTAINS SHIPMENT ID
shipment.put("/ext-vendor-shipments-product-update/:shipmentId", shipmentController.extVendorProductUpdate) //

// NO NEED OF placeShipment IN THE URL 
// PASS TYPE=PLACE IN THE BODY
shipment.patch("/placeShipment/:shipmentId", shipmentController.placeShipment) //

// ADDS A NEW RESOURCE SO IT SHOULD BE POST REQUEST
// URL TO BE CHANGED
shipment.post("/addShipmentProductLots", shipmentController.addShipmentProductLots) // Testing Pending

shipment.delete("/deleteExtVendorShipment", shipmentController.deleteExtVendorShipment) // Testing Pending usp_delete_ext_vendor_shipment

shipment.delete("/deleteExtVendorShipmentProduct", shipmentController.deleteExtVendorShipmentProduct) // Testing Pending usp_delete_ext_vendor_shipment
// SHOULD PASS BULK IN THE PARAMETER FOR CSV UPLOAD
shipment.post('/upload', shipmentController.uploadShipmentCsv)




export default shipment;

