import OrderDTO from "../../controllers/order/orderDTO.js";
import { IDTOMapper } from "./IDTOMapper.js";

class  OrderDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
    map(data) {
        const orderDto = new OrderDTO()
        orderDto.orderId = data.order_id;
        orderDto.assetId = data.asset_id;
        orderDto.orderNumber = data.order_number;
        orderDto.linkedOrderId = data.linked_order_id;
        orderDto.linkedOrderNumber = data.linked_order_number;
        orderDto.supplierCompany.companyId = data.receiver_company_key_id;// doubt
        orderDto.orderCompanyKeyId = data.sender_company_key_id;
        orderDto.buyerCompany.companyName = data.sender_company_name;
        orderDto.buyerCompany.companyTypeName = data.sender_company_type;
        orderDto.supplierCompany.parentCompanyId = data.receiver_parent_company_id;
        orderDto.supplierCompany.companyName = data.receiver_parent_company_name;
        orderDto.orderDate = data.order_date;
        orderDto.orderDescription = data.order_description;
        orderDto.orderStatus = data.order_status;
        orderDto.orderStage = data.order_stage;
        orderDto.isOrderPlaced = data.is_order_placed;
        orderDto.isLinked = data.is_linked;
        orderDto.isDeleted = data.is_deleted;
        orderDto.isCancelled = data.is_cancelled;
        orderDto.createdDate = data.created_date;
        orderDto.createdBy = data.created_by;
        orderDto.modifiedDate = data.modified_date;
        orderDto.modifiedBy = data.modified_by;
        orderDto.isRead = data.is_read;
        orderDto.orderExpectedDate = data.order_expected_date;
       //  data[1].isArray()
      //  orderDto.orderProduct = data.order_
/// [] when is it contains value 


        {}
        return orderDto
    }
    
}

export default OrderDTOMapper ;