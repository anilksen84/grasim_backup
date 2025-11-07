import UploadProductEntity from "../../controllers/upload/UploadProductEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class UploadProductEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    // purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,
    // product_unit*,blend_percentage*, link_purchase_order

    map(data, userId) {
        const uploadProductEntity = new UploadProductEntity()
        uploadProductEntity.product_name = data['product_name*']
        uploadProductEntity.product_type = data['product_type*']
        uploadProductEntity.product_unit = data['product_unit*']
        uploadProductEntity.product_description = data['product_description'] != undefined ? data['product_description'] : null
        uploadProductEntity.product_count_value = data['count_value*']
        uploadProductEntity.product_classification = data['product_classification*']
        uploadProductEntity.product_birla_fibre_name = data['birla_fibre_name*'] 
        uploadProductEntity.blend_percentage = data['blend_percentage*']      
        uploadProductEntity.created_by = userId
        
        return uploadProductEntity

    }
}

export default UploadProductEntityMapper