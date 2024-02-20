import ShipmentDocumentEntity from "../../controllers/shipment/ShipmentDocumentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class ShipmentDocumentEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const shipmentDocumentEntity = new ShipmentDocumentEntity()
        shipmentDocumentEntity.shipment_document_id = data.documentId
        shipmentDocumentEntity.shipment_id = data.shipmentId
        shipmentDocumentEntity.document_name = data.documentName
        shipmentDocumentEntity.document_file_name = data.documentFileName
        shipmentDocumentEntity.is_approved = data.isApproved
        shipmentDocumentEntity.remarks = data.reason
        shipmentDocumentEntity.is_deleted = data.isDeleted
        shipmentDocumentEntity.created_date = data.createdDate
        shipmentDocumentEntity.created_by = data.userId
        shipmentDocumentEntity.modified_date = data.modifiedDate
        shipmentDocumentEntity.modified_by = data.modifiedBy
        return shipmentDocumentEntity
    }
}
export default ShipmentDocumentEntityMapper