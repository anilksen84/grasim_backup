export class ProductEntity{
    product_id 
    product_name 
    product_description 
    product_type_id  
    product_uom  
    company_key_id  
    is_deleted
    created_date  
    created_by 
    modified_date  
    modified_by

        constructor(productData){
            this.product_id = productData.productId,
            this.product_name = productData.productName,
            this.product_description = productData.productDescription,
            this.product_type_id = productData.productTypeId,
            this.product_uom = productData.productUom, 
            this.company_key_id = productData.companyKeyId, 
            this.is_deleted = productData.isDeleted,
            this.created_date = productData.createdDate,  
            this.created_by = productData.createdBy, 
            this.modified_date = productData.modifiedDate,  
            this.modified_by = productData.modifiedBy
        }
}