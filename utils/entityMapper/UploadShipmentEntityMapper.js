import UploadShipmentEntity from "../../controllers/upload/UploadShipmentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class UploadShipmentEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    // purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,
    // product_unit*,blend_percentage*, link_purchase_order

    map(data, userId) {
        const uploadShipmentEntity = new UploadShipmentEntity()
        uploadShipmentEntity.invoice_number = data['invoice_number*']
        uploadShipmentEntity.invoice_date = data['invoice_date*']
        uploadShipmentEntity.supplier_name = data['supplier_name*']
        uploadShipmentEntity.buyer_name = data['buyer_name*']
        uploadShipmentEntity.shipment_description = data['shipment_description'] != undefined ? data['shipment_description'] : null
        uploadShipmentEntity.transport_mode = data['transport_mode'] != undefined ? data['transport_mode'] : null
        uploadShipmentEntity.product_lot_number = data['product_lot_number'] != undefined ? data['product_lot_number'] : null
        uploadShipmentEntity.product = data['product*']
        uploadShipmentEntity.product_description = data['product_description'] != undefined ? data['product_description'] : null
        uploadShipmentEntity.product_quantity = data['product_quantity*']
        uploadShipmentEntity.product_unit = data['product_unit*']
        uploadShipmentEntity.consumed_product = data['consumed_product*']
        uploadShipmentEntity.consumed_unit = data['consumed_unit*']
        uploadShipmentEntity.consumed_quantity = data['consumed_quantity*']
        uploadShipmentEntity.blend_percentage = data['blend_percentage*'] != undefined ? data['blend_percentage*'] : null
        uploadShipmentEntity.seller_unit = data['seller_unit'] != undefined ? data['seller_unit'] : null
        uploadShipmentEntity.created_by = userId
        uploadShipmentEntity.buyer_unit = data['buyer_unit'] != undefined ? data['buyer_unit'] : null
        uploadShipmentEntity.buyer_order_number = data['buyer_order_number'] != undefined ? data['buyer_order_number'] : null
        uploadShipmentEntity.received_invoice_number = data['received_invoice_number*'] != undefined ? data['received_invoice_number*'] : null
        return uploadShipmentEntity

    }
}

export default UploadShipmentEntityMapper