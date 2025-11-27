import ProductDTO from "../../controllers/product/ProductDTO.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class ProductDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const product = new ProductDTO()
        product.SNo = data.sno
        product.productId = data.product_id
        product.productName = data.product_name
        product.productDescription = data.product_description
        product.productTypeId = data.product_type_id
        product.productUom = data.product_uom
        product.isDeleted = data.is_deleted
        product.createdDate = data.created_date
        product.createdBy = data.created_by
        product.companyTypeName = data.company_type_name
        product.productTypeName = data.product_type_name
        product.birlaFibreName = data.birla_fibre_name
        product.countValue = data.count_value
        product.productClassification = data.product_classification
        product.blendPercentage = data.blend_percentage
        return product
    }
}

export default ProductDTOMapper