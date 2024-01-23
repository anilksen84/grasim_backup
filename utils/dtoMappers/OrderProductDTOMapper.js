import OrderProductDTO from "../../controllers/order/OrderProductDTO.js";
import { IDTOMapper } from "./IDTOMapper.js";

class  OrderProductDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
    map(data) {
        console.log("DATAAAAA", data)
        const orderProductDto = new OrderProductDTO()
        orderProductDto.orderProductId = data.order_product_id
        orderProductDto.productId = data.product_id
        orderProductDto.productName = data.product_name
        orderProductDto.productTypeId = data.product_type_id
        orderProductDto.productDescription = data.product_description
        orderProductDto.productQty = data.product_qty
        orderProductDto.productUom = data.product_uom
        orderProductDto.GLM = data.glm
        orderProductDto.MPG = data.mpg
        orderProductDto.GPG = data.gpg
        orderProductDto.blendPercentage
        return orderProductDto
    }
    
}

export default OrderProductDTOMapper ;