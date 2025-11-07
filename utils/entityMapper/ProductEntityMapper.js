import ProductEntity from "../../controllers/product/ProductEntity.js";

class ProductEntityMapper extends ProductEntity {
    constructor() {
        super()
    }

    map(data) {
        const product = new ProductEntity()
        product.product_id = data.productId
        product.product_name = data.productName
        product.product_description = data.productDescription
        product.product_type_id = data.productTypeId
        product.product_uom = data.productUom
        product.company_key_id = data.companyKeyId
        product.product_classification = data.productClassification
        product.birla_fibre_name = data.birlaFibreName
        product.count_value = data.countValue
        product.blend_percentage = data.blendPercentage
        product.is_deleted = data.isDeleted
        product.created_date = data.createdDate
        product.created_by = data.userId
        product.modified_date = data.modifiedDate
        product.modified_by = data.modifiedBy
        return product
    }
}

export default ProductEntityMapper
