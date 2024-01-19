import ProductDTO from "../product/ProductDTO.js"

class OrderProductDTO{
    orderProductId
    orderId
    product = new ProductDTO()
    productDescription
    productQty
    productUom
    GLM
    MPG
    GPG
    blendPercentage
    isDeleted
    createdDate  
    createdBy
    modifiedDate  
    modifiedBy
    }
    export default OrderProductDTO