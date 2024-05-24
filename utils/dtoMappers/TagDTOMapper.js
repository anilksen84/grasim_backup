import IDTOMapper from "./IDTOMapper.js";
import TagDTO from "../../controllers/tag/TagDTO.js";

class TagDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        {
            const tags = new TagDTO()
            tags.tagId = data.tag_id
            tags.orderId = data.order_id  
            tags.company.companyKeyId = data.order_company_key_id  
            tags.company.companyName = data.company_name
            tags.brandCompanyKeyId = data.brand_company_key_id
            tags.assetId = data.asset_id
            tags.livaId = data.liva_id
            tags.orderNumber = data.order_number
            tags.label = data.label
            tags.styleNo = data.style_no
            tags.color = data.color
            tags.remarks = data.remarks
            tags.fibre = data.fibre
            tags.garmentType = data.garment_type
            tags.gst = data.gst
            tags.address = data.address
            tags.pincode  = data.pincode
            tags.contactNo = data.contact_no
            tags.contactName = data.contact_name
            tags.email = data.email
            tags.quantityRequested = data.quantity_requested  
            tags.tracerCertificateName = data.tracer_certifcate_name
            tags.fptGptReportName = data.fpt_gpt_report_name
            tags.isApproved = data.is_approved
            tags.isDeleted = data.is_deleted
            tags.isDispatched = data.is_dispatched
            tags.isAcknowledged = data.is_acknowledge
            tags.isReceived = data.is_received
            tags.isCancelled = data.is_cancelled
            tags.isShortClosed = data.is_short_closed
            tags.cancellationReason = data.cancellation_reason
            tags.cancellationDate = data.cancellation_date
            tags.shortClosedReason = data.short_closed_reason
            tags.shortClosedDate = data.short_closed_date
            tags.createdDate = data.created_date
            tags.createdBy  = data.created_by
            tags.modifiedDate = data.modified_date
            tags.modifiedBy = data.modified_by
            tags.receiveDate = data.receive_date
            tags.dispatchId = data.dispatch_id
            tags.dispatchDate = data.dispatch_date
            tags.quantityDispatched = data.quantity_dispatched
            tags.totalDispatched = data.total_dispatched
            tags.dContactName = data.d_contact_name
            tags.dContactNo = data.d_contact_no
            tags.tagStatus = data.status
            tags.courierService = data.courier_service
            tags.documentName = data.document_name
            return tags
        }

    }
}

export default TagDTOMapper