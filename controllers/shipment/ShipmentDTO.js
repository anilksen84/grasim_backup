// ORDERS
// SHIPMENTS PRODUCTS

import CompanyDTO from "../company/CompanyDTO.js"
import ShipmentProductDTO from "./ShipmentProductDTO.js"


class ShipmentDTO {
    shipmentId
    invoiceNumber
    invoiceDate
    shipmentTransportMode
    shipmentDescription
    isLinked
    assetId
    status
    isShipped
    shipmentDate
    isReceived
    receivedDate
    isCancelled
    cancellationDate
    cancellationReason
    createdDate
    orderCreatedDate
    isRejected
    rejectedDate
    rejectedReason
    isRead 
    linkedPo
    certificate
    rInvoiceNumber
    consumeProductUom
    consumeProductQty
    tempWrapWeftConsume
    forestCompanyKeyId
    linkForestCompanyName
    supplierCompanyKeyId2
    shipmentCompanyKeyId
    sellerCompany = new CompanyDTO()
    buyerCompany = new CompanyDTO()
   
   // shipmentProduct = new ShipmentProductDTO()
    shipmentProducts = []
    //TODO : import orderDTO
    // order = new OrderDTO() 
}

export default ShipmentDTO