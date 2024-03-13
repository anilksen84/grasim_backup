import IEntityMapper from "./IEntityMapper.js";
import TagEntity from "../../controllers/tag/TagEntity.js";

class TagEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    map(data){
        const tagEntity = new TagEntity();
        tagEntity.tag_id = data.tagId;
        tagEntity.order_id = data.orderId
        tagEntity.order_company_key_id = data.companyKeyId
        tagEntity.brand_company_key_id = data.brandCompanyKeyId
        tagEntity.asset_id = data.assetId
        tagEntity.liva_id = data.livaId
        tagEntity.order_number = data.orderNumber
        tagEntity.label = data.label
        tagEntity.style_no = data.styleNo
        tagEntity.color = data.color
        tagEntity.remarks = data.remarks
        tagEntity.fibre = data.fibre
        tagEntity.garment_type = data.garmentType
        tagEntity.gst = data.gst
        tagEntity.address = data.address
        tagEntity.pincode = data.pincode
        tagEntity.contact_no = data.contactNo
        tagEntity.contact_name = data.contactName
        tagEntity.email = data.email
        tagEntity.quantity_requested = data.quantityRequested
        tagEntity.tracer_certifcate_name = data.tracerCertificateName
        tagEntity.fpt_gpt_report_name = data.fptGptReportName
        tagEntity.created_by = data.userId
        return tagEntity
    }
}

export default TagEntityMapper;