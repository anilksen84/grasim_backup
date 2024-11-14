import OrderProductDTO from "../../controllers/order/OrderProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class  OrderProductDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
    map(data) {
        const orderProductDto = new OrderProductDTO()
        orderProductDto.orderProductId = data.order_product_id
        orderProductDto.productId = data.product_id
        orderProductDto.productName = data.product_name
        orderProductDto.productTypeId = data.product_type_id
        orderProductDto.productDescription = data.product_description
        orderProductDto.productQty = data.product_qty
        orderProductDto.productUom = data.product_uom
        orderProductDto.productClassification = data.product_classification
        orderProductDto.birlaFibreName = data.birla_fibre_name
        orderProductDto.countValue = data.count_value
        orderProductDto.glm = data.glm
        orderProductDto.mpg = data.mpg
        orderProductDto.gpg = data.gpg
        orderProductDto.blendPercentage = data.blend_percentage
        return orderProductDto
    }
    
}

export default OrderProductDTOMapper ;