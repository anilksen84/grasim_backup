import ShipmentDTO from "../../controllers/shipment/ShipmentDocumentDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class ShipmentDocumentDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const shipment = new ShipmentDocumentDTO()
        shipment.shipmentId = data.shipment_id
        shipment.invoiceNumber = data.invoice_number
        shipment.invoiceDate = data.invoice_date
        shipment.shipmentTransportMode = data.shipment_transport_mode
        shipment.sellerCompany.companyName = data.seller_company_name != undefined ? data.seller_company_name : null
        shipment.sellerCompany.companyId = data.seller_company_key_id != undefined ? data.seller_company_key_id : null
        shipment.buyerCompany.companyName = data.buyer_company_name != undefined ? data.buyer_company_name : null
        shipment.buyerCompany.parentCompanyId = data.buyer_parent_company_id != undefined ? data.buyer_parent_company_id : null
        shipment.buyerCompany.parentCompanyName = data.buyer_parent_company_name != undefined ? data.buyer_parent_company_name : null
        shipment.buyerCompany.companyId = data.buyer_company_key_id != undefined ? data.buyer_company_key_id : null
        shipment.sellerCompany.companyBuId = data.seller_company_bu_id != undefined ? data.seller_company_bu_id : null
        shipment.buyerCompany.companyBuId = data.buyer_company_bu_id != undefined ? data.buyer_company_bu_id : null
        shipment.isLinked = data.is_linked
        shipment.assetId = data.asset_id != undefined ? data.seller_company_name : null
        shipment.status = data.status
        shipment.isShipped = data.is_shipped
        shipment.shipmentDate = data.shipment_date
        shipment.isReceived = data.is_received
        shipment.receivedDate = data.received_date
        shipment.isCancelled = data.is_cancelled
        shipment.cancellationDate = data.cancellation_date
        shipment.createdDate = data.created_date
        shipment.isRejected = data.is_rejected
        shipment.rejectedDate = data.rejected_date
        shipment.rejectedReason = data.rejected_reason
        shipment.isRead = data.is_read
        shipment.shipmentProduct.productName = data.product_name
        shipment.shipmentProduct.productDescription = data.product_description
        shipment.shipmentProduct.productQty = data.product_qty
        shipment.shipmentProduct.productUOM = data.product_uom
        shipment.shipmentProduct.productQtReceived = data.product_qty_received
        shipment.shipmentProduct.productDescription = data.product_received_description
        //TODO : ADD FOR ORDER
        //shipment.order.orderId = data.order_id
        //shipment.order.linkedPO = data.linked_po
        return shipment
    }
}

export default ShipmentDTOMapper