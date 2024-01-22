import OrderEntity from "../../controllers/order/OrderEntity.js"
import { IEntityMapper } from "./IEntitymapper.js";

export class OrderEntityMapper extends IEntityMapper {
    constructor(){
        super();
    }
    map(data) {
        const orderEntity =  new OrderEntity();
        orderEntity.order_id = data.orderId 
        orderEntity.order_number = data.orderNumber
        orderEntity.order_company_key_id = data.orderCompanyKeyId
        orderEntity.supplier_company_key_id = data.supplierCompanyKeyId
        orderEntity.order_date = data.orderDate
        orderEntity.order_expected_date = data.orderExpectedDate
        orderEntity.order_status = data.orderStatus
        orderEntity.order_description = data.orderDescription
        orderEntity.asset_id = data.assetId
        orderEntity.modified_by = data.userId
        orderEntity.created_by = data.createdBy
        return orderEntity
    }
}