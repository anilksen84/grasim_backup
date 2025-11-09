import UploadOrderEntity from "../../controllers/upload/UploadOrderEntity.js";
import IEntityMapper from "./IEntityMapper.js";
import { getDateYYYYMMDD }  from '../../helpers/commonFunctions.js'

class UploadOrderEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    // purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,
    // product_unit*,blend_percentage*, link_purchase_order
    map(data, userId) {
        const uploadOrderEntity = new UploadOrderEntity()
        uploadOrderEntity.purchase_order = data['Purchase Order Number*']
        uploadOrderEntity.order_date = getDateYYYYMMDD(data['Order Date*'])
        uploadOrderEntity.order_expected_date = data['Order Expected Date'] ? getDateYYYYMMDD(data['Order Expected Date']) : null
        uploadOrderEntity.supplier_company_name = data['Supplier Company Name*']
        uploadOrderEntity.order_description = data['Order Description'] != undefined ? data['Order Description'] : null
        uploadOrderEntity.product = data['Product Name*']
        uploadOrderEntity.product_description = data['Product Description'] != undefined ? data['Product Description'] : null
        uploadOrderEntity.quantity = data['Product Quantity*']
        // uploadOrderEntity.product_unit = data['product_unit*']
        // uploadOrderEntity.blend_percentage = data['Blend % of Birla Fibre*'] != undefined ? data['Blend % of Birla Fibre*'] : null
        uploadOrderEntity.link_purchase_order = data['Buyer Purchase Order Number'] != undefined ? data['Buyer Purchase Order Number'] : null
        uploadOrderEntity.created_by = userId
       // uploadOrderEntity.mpg = data['mpg*'] != undefined ? data['mpg*'] : null
        // uploadOrderEntity.gpg = data['gpg*'] != undefined ? data['gpg*'] : null
       // uploadOrderEntity.glm = data['glm*'] != undefined ? data['glm*'] : null
        return uploadOrderEntity

    }
}

export default UploadOrderEntityMapper