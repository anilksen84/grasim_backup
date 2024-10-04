import ShipmentDocumentDTO from "../../controllers/shipment/ShipmentDocumentDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class ShipmentDocumentDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const document = new ShipmentDocumentDTO()
        document.documentId = data.shipment_document_id
        document.shipmentId = data.shipment_id
        document.documentName = data.document_name
        document.documentFileName = data.document_file_name
        document.isApproved = data.is_approved
        document.isShipped = data.is_shipped
        document.isDeleted = data.is_deleted
        document.createdDate = data.created_date
        document.createdBy = data.created_by
        document.modifiedDate = data.modified_date
        document.modifiedBy = data.modified_by
        return document
    }
}

export default ShipmentDocumentDTOMapper