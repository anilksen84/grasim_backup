import IDTOMapper from "./IDTOMapper.js";
import DispatchTagDTO from "../../controllers/tag/DispatchTagDTO.js";

class DispatchTagDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        {
            const dispatchTags = new DispatchTagDTO()
            dispatchTags.dispatchId = data.dispatch_id
            dispatchTags.tagId = data.tag_id 
            dispatchTags.quantityDispatched = data.quantity_dispatched 
            dispatchTags.courierService = data.courier_service 
            dispatchTags.tagWeight = data.tag_weight 
            dispatchTags.dContactName = data.d_contact_name
            dispatchTags.dContactNo = data.d_contact_no 
            dispatchTags.isDeleted = data.is_deleted 
            dispatchTags.dispatchDate = data.dispatch_date  
            dispatchTags.createdDate = data.created_date  
            dispatchTags.createdBy = data.created_by 
            dispatchTags.modifiedDate = data.modified_date  
            dispatchTags.modifiedBy = data.modified_by 
            dispatchTags.isAcknowledge = data.is_acknowledge 
            dispatchTags.receiveDate = data.receive_date  
            dispatchTags.isReceive = data.is_receive
            return dispatchTags
        }

    }
}

export default DispatchTagDTOMapper