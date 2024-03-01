import IEntityMapper from "./IEntityMapper.js";
import DispatchTagEntity from "../../controllers/tag/DispatchTagEntity.js";

class DispatchTagEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    map(data){
        const dispatchTagEntity = new DispatchTagEntity();
        dispatchTagEntity.dispatch_id = data.dispatchId
        dispatchTagEntity.tag_id = data.tagId
        dispatchTagEntity.quantity_dispatched = data.quantityDispatched 
        dispatchTagEntity.courier_service = data.courierService 
        dispatchTagEntity.tag_weight = data.tagWeight 
        dispatchTagEntity.d_contact_name = data.dContactName 
        dispatchTagEntity.d_contact_no = data.dContactNo 
        // dispatchTagEntity.is_deleted = data.isDeleted 
        dispatchTagEntity.dispatch_date = data.dispatchDate  
        dispatchTagEntity.created_date = data.createdDate  
        dispatchTagEntity.created_by = data.userId 
        dispatchTagEntity.modified_date = data.modifiedDate  
        dispatchTagEntity.modified_by = data.userId 
        dispatchTagEntity.is_acknowledge = data.isAcknowledge 
        dispatchTagEntity.receive_date = data.receiveDate  
        dispatchTagEntity.is_receive = data.isReceive 
        return dispatchTagEntity
    }
}

export default DispatchTagEntityMapper;