import ShipmentEntity from "../../controllers/shipment/ShipmentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class ShipmentEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const shipmentEntity = new ShipmentEntity()
        shipmentEntity.shipment_id = data.shipmentId
        shipmentEntity.invoice_number = data.invoiceNumber
        shipmentEntity.invoice_date = data.invoiceDate
        shipmentEntity.shipment_transport_mode = data.shipmentTransportMode
        shipmentEntity.shipment_description = data.shipmentDescription
        shipmentEntity.seller_company_key_id = data.sellerCompanyKeyId
        shipmentEntity.buyer_company_key_id = data.buyerCompanyKeyId
        shipmentEntity.seller_company_bu_id = data.sellerCompanyBuId
        shipmentEntity.buyer_company_bu_id = data.buyerCompanyBuId
        shipmentEntity.linked_forest_key_id = data.forestCompanyKeyId
        shipmentEntity.is_linked = data.isLinked
        shipmentEntity.asset_id = data.assetId
        shipmentEntity.is_shipped = data.is_shipped
        shipmentEntity.shipment_date = data.shipmentDate
        shipmentEntity.is_received = data.isReceived
        shipmentEntity.received_date = data.receivedDate
        shipmentEntity.is_cancelled = data.isCancelled
        shipmentEntity.cancellation_date = data.cancellationDate
        shipmentEntity.cancellation_reason = data.cancellationReason
        shipmentEntity.is_rejected = data.isRejected
        shipmentEntity.rejected_reason = data.rejectedReason
        shipmentEntity.rejected_date = data.rejectedDate
        shipmentEntity.is_deleted = data.isDeleted
        shipmentEntity.is_read = data.isRead
        shipmentEntity.created_date = data.createdDate
        shipmentEntity.created_by = data.userId
        shipmentEntity.modified_date = data.modifiedDate
        shipmentEntity.modified_by = data.modifiedBy
        shipmentEntity.is_csv = data.isCsv
        shipmentEntity.added_from = data.addedFrom
        return shipmentEntity
    }
}
export default ShipmentEntityMapper