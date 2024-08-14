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
        uploadShipmentEntity.invoice_number = data['Invoice Number*']
        uploadShipmentEntity.invoice_date = data['Invoice Date*']
        uploadShipmentEntity.supplier_name = data['Supplier Name*']
        uploadShipmentEntity.buyer_name = data['Buyer Name*']
        uploadShipmentEntity.shipment_description = data['Shipment Description'] != undefined ? data['Shipment Description'] : null
        uploadShipmentEntity.transport_mode = data['Transport Mode'] != undefined ? data['Transport Mode'] : null
        uploadShipmentEntity.product_lot_number = data['Product Lot Number'] != undefined ? data['Product Lot Number'] : null
        uploadShipmentEntity.product = data['Product Name*']
        uploadShipmentEntity.product_description = data['Product Description'] != undefined ? data['Product Description'] : null
        uploadShipmentEntity.product_quantity = data['Product Quantity*']
        //uploadShipmentEntity.product_unit = data['product_unit*']
        uploadShipmentEntity.consumed_product = data['Consumed Quantity*']
       // uploadShipmentEntity.consumed_unit = data['consumed_unit*']
        //uploadShipmentEntity.consumed_quantity = data['consumed_quantity*']
        uploadShipmentEntity.blend_percentage = data['Blend % of Birla Fibre*'] != undefined ? data['Blend % of Birla Fibre*'] : null
       // uploadShipmentEntity.seller_unit = data['seller_unit'] != undefined ? data['seller_unit'] : null
        uploadShipmentEntity.created_by = userId
       // uploadShipmentEntity.buyer_unit = data['buyer_unit'] != undefined ? data['buyer_unit'] : null
        uploadShipmentEntity.buyer_order_number = data['buyer order number'] != undefined ? data['buyer order number'] : null
        uploadShipmentEntity.received_invoice_number = data['received_invoice_number*'] != undefined ? data['received_invoice_number*'] : null
        return uploadShipmentEntity

    }
}

export default UploadShipmentEntityMapper