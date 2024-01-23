import OrderDTO from "../../controllers/order/orderDTO.js";
import OrderProductDTOMapper from "./OrderProductDTOMapper.js"
import { IDTOMapper } from "./IDTOMapper.js";

class  OrderDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
//     map(data) {
//         const orderDto = new OrderDTO()
//         orderDto.orderId = data.order_id;
//         orderDto.assetId = data.asset_id;
//         orderDto.orderNumber = data.order_number;
//         orderDto.linkedOrderId = data.linked_order_id;
//         orderDto.linkedOrderNumber = data.linked_order_number;
//         // orderDto.supplierCompany.companyId = data.receiver_company_key_id || data.supplier_company_key_id;
//         // orderDto.orderCompanyKeyId = data.sender_company_key_id;
//         orderDto.buyerCompany.companyName = data.sender_company_name || data.ordercompanyname;
//         orderDto.buyerCompany.companyKeyId = data.order_company_key_id || data.sender_company_key_id;
//         orderDto.buyerCompany.companyTypeName = data.sender_company_type;
//         orderDto.supplierCompany.parentCompanyId = data.receiver_parent_company_id;
//         orderDto.supplierCompany.companyKeyId = data.receiver_company_key_id || data.supplier_company_key_id;
//         orderDto.supplierCompany.companyName = data.receiver_parent_company_name || data.supplier_company_name;
//         orderDto.orderDate = data.order_date;
//         orderDto.orderDescription = data.order_description;
//         orderDto.orderStatus = data.order_status;
//         orderDto.orderStage = data.order_stage;
//         orderDto.isOrderPlaced = data.is_order_placed;
//         orderDto.isLinked = data.is_linked;
//         orderDto.isDeleted = data.is_deleted;
//         orderDto.isCancelled = data.is_cancelled;
//         orderDto.createdDate = data.created_date;
//         orderDto.createdBy = data.created_by;
//         orderDto.modifiedDate = data.modified_date;
//         orderDto.modifiedBy = data.modified_by;
//         orderDto.isRead = data.is_read;
//         orderDto.orderExpectedDate = data.order_expected_date;
//         orderDto.cancellationReason = data.cancellation_reason;
//         orderDto.cancellationDate = data.cancellation_date;
//         return orderDto
//     }

    map(orderData, productData){
        const orderDto = new OrderDTO()
        orderDto.orderId = orderData.order_id;
        orderDto.assetId = orderData.asset_id;
        orderDto.orderNumber = orderData.order_number;
        orderDto.linkedOrderId = orderData.linked_order_id;
        orderDto.linkedOrderNumber = orderData.linked_order_number;
        // orderDto.supplierCompany.companyId = orderData.receiver_company_key_id || orderData.supplier_company_key_id;
        // orderDto.orderCompanyKeyId = orderData.sender_company_key_id;
        orderDto.buyerCompany.companyName = orderData.sender_company_name || orderData.ordercompanyname;
        orderDto.buyerCompany.companyKeyId = orderData.order_company_key_id || orderData.sender_company_key_id;
        orderDto.buyerCompany.companyTypeName = orderData.sender_company_type;
        orderDto.supplierCompany.parentCompanyId = orderData.receiver_parent_company_id;
        orderDto.supplierCompany.companyKeyId = orderData.receiver_company_key_id || orderData.supplier_company_key_id;
        // orderDto.supplierCompany.parentCompanyName = orderData.receiver_parent_company_name 
        orderDto.supplierCompany.companyName = orderData.receiver_company_name || orderData.supplier_company_name;
        orderDto.orderDate = orderData.order_date;
        orderDto.orderDescription = orderData.order_description;
        orderDto.orderStatus = orderData.order_status;
        orderDto.orderStage = orderData.order_stage;
        orderDto.isOrderPlaced = orderData.is_order_placed;
        orderDto.isLinked = orderData.is_linked;
        orderDto.isDeleted = orderData.is_deleted;
        orderDto.isCancelled = orderData.is_cancelled;
        orderDto.createdDate = orderData.created_date;
        orderDto.createdBy = orderData.created_by;
        orderDto.modifiedDate = orderData.modified_date;
        orderDto.modifiedBy = orderData.modified_by;
        orderDto.isRead = orderData.is_read;
        orderDto.orderExpectedDate = orderData.order_expected_date;
        orderDto.cancellationReason = orderData.cancellation_reason;
        orderDto.cancellationDate = orderData.cancellation_date;
        if(productData != undefined){
            orderDto.orderProducts = productData.map((product) => new OrderProductDTOMapper().map(product))
        } else {
            orderDto.orderProducts = new OrderProductDTOMapper().map(orderData)
        }
        return orderDto;
    }
    
}

export default OrderDTOMapper ;