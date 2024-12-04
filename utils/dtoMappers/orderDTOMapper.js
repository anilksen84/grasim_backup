import OrderDTO from "../../controllers/order/orderDTO.js";
import OrderProductDTOMapper from "./OrderProductDTOMapper.js"
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class  OrderDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData, productData){
        const orderDto = new OrderDTO()
        orderDto.orderId = orderData.order_id;
        orderDto.assetId = orderData.asset_id;
        orderDto.orderNumber = orderData.order_number;
        orderDto.linkedOrderId = orderData.linked_order_id;
        orderDto.linkedOrderNumber = orderData.linked_order_number;
        // orderDto.supplierCompany.companyId = orderData.receiver_company_key_id || orderData.supplier_company_key_id;
        // orderDto.orderCompanyKeyId = orderData.sender_company_key_id;
        orderDto.buyerCompany.companyName = orderData.sender_company_name || orderData.order_company_name;
        orderDto.buyerCompany.companyKeyId = orderData.order_company_key_id || orderData.sender_company_key_id;
        orderDto.buyerCompany.companyTypeName = orderData.sender_company_type;
        orderDto.supplierCompany.companyTypeName = orderData.seller_company_type_name;
        orderDto.supplierCompany.parentCompanyId = orderData.receiver_parent_company_id;
        orderDto.supplierCompany.companyKeyId = orderData.receiver_company_key_id || orderData.supplier_company_key_id;
        orderDto.supplierCompany.parentCompanyName = orderData.receiver_parent_company_name 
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
        orderDto.shipmentStatus = orderData.shipment_status;
        orderDto.isRead = orderData.is_read;
        orderDto.orderExpectedDate = orderData.order_expected_date;
        orderDto.cancellationReason = orderData.cancellation_reason;
        orderDto.cancellationDate = orderData.cancellation_date;
        orderDto.linkedBuyerName =  orderData.linked_buyer_name;
        orderDto.linkedBuyerProductName = orderData.linked_buyer_product_name;
        orderDto.linkedBuyerProductQty = orderData.linked_buyer_product_qty;
        orderDto.linkedBuyerProductUom = orderData.linked_buyer_product_uom;
        orderDto.shipmentStatus = orderData.shipment_status;
        if(productData != undefined){
            orderDto.orderProducts = productData.map((product) => new OrderProductDTOMapper().map(product))
        } else if(orderData.product_name != undefined){
                const productArray = [ {product_name:orderData.product_name, product_description:orderData.product_description, product_qty:qtyCheck(orderData.product_qty), product_uom:orderData.product_uom, glm:orderData.glm, mpg:orderData.mpg,gpg:orderData.gpg, count_value:orderData.count_value, birla_fibre_name:orderData.birla_fibre_name, 
                    product_classification:orderData.product_classification, blend_percentage:orderData.blend_percentage}]
                orderDto.orderProducts = productArray.map((product) => new OrderProductDTOMapper().map(product))
            } else {
                orderDto.orderProducts = []
            }
        return orderDto;
    }
    
}

export default OrderDTOMapper ;