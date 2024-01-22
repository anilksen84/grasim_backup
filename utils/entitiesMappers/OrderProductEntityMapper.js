import OrderProductEntity from "../../controllers/order/OrderProductEntity.js"
import { IEntityMapper } from "./IEntitymapper.js";

export class OrderProductEntityMapper extends IEntityMapper {
    constructor(){
        super();
    }
    map(data) {
        const orderProductEntity =  new OrderProductEntity();
        orderProductEntity.order_product_id = data.orderProductId
        orderProductEntity.order_id = data.orderId
        orderProductEntity.product_id = data.productId
        orderProductEntity.product_description = data.productDescription
        orderProductEntity.product_qty = data.productQty
        orderProductEntity.product_uom = data.productUom
        orderProductEntity.GLM = data.pGLM
        orderProductEntity.MPG = data.pMPG
        orderProductEntity.GPG = data.pGPG
        orderProductEntity.blend_percentage = data.blendPercentage
        orderProductEntity.is_deleted = data.isDeleted
        orderProductEntity.created_by = data.userId
        orderProductEntity.modified_date = data.modifiedDate
        orderProductEntity.modified_by = data.userId 
        return orderProductEntity
    }
}