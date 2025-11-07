// product_id int(11) AI PK 
// product_name varchar(200) 
// product_description varchar(250) 
// product_type_id int(11) 
// product_uom varchar(100) 
// company_key_id int(11) 
// is_deleted tinyint(4) 
// created_date datetime 
// created_by int(11) 
// modified_date datetime 
// modified_by int(11)

class ProductDTO {
    SNo
    productId
    productName
    productDescription
    productTypeId
    productUom
    isDeleted
    createdDate
    createdBy
    modifiedBy
    modifiedDate
    productTypeName
    companyTypeName
    productClassification
    birlaFibreName
    countValue
    blendPercentage
}

export default ProductDTO