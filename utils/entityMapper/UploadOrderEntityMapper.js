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
        uploadOrderEntity.purchase_order = data['purchase_order*']
        uploadOrderEntity.order_date = getDateYYYYMMDD(data['order_date*'])
        uploadOrderEntity.order_expected_date = data['order_expected_date'] != undefined ? getDateYYYYMMDD(data['order_expected_date']) : null
        uploadOrderEntity.supplier_company_name = data['supplier_company_name*']
        uploadOrderEntity.order_description = data['order_description'] != undefined ? data['order_description'] : null
        uploadOrderEntity.product = data['product*']
        uploadOrderEntity.product_description = data['product_description'] != undefined ? data['product_description'] : null
        uploadOrderEntity.quantity = data['quantity*']
        uploadOrderEntity.product_unit = data['product_unit*']
        uploadOrderEntity.blend_percentage = data['blend_percentage*'] != undefined ? data['blend_percentage*'] : null
        uploadOrderEntity.link_purchase_order = data['link_purchase_order'] != undefined ? data['link_purchase_order'] : null
        uploadOrderEntity.created_by = userId
       // uploadOrderEntity.mpg = data['mpg*'] != undefined ? data['mpg*'] : null
        uploadOrderEntity.gpg = data['gpg*'] != undefined ? data['gpg*'] : null
       // uploadOrderEntity.glm = data['glm*'] != undefined ? data['glm*'] : null
        return uploadOrderEntity

    }
}

export default UploadOrderEntityMapper