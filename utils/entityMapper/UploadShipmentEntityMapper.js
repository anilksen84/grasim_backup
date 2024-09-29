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
        uploadShipmentEntity.invoice_date = data['Invoice Date*\n(DD-MM-YYYY)']
        uploadShipmentEntity.supplier_name = data['Supplier Name*']
        uploadShipmentEntity.buyer_name = data['Buyer Name*']
        uploadShipmentEntity.shipment_description = data['Shipment Description'] != undefined ? data['Shipment Description'] : null
        uploadShipmentEntity.transport_mode = data['Transport Mode'] != undefined ? data['Transport Mode'] : null
        uploadShipmentEntity.product_lot_number = data['Product Lot Number'] != undefined ? data['Product Lot Number'] : null
        uploadShipmentEntity.product = data['Product Name*']
        uploadShipmentEntity.product_description = data['Product Description'] != undefined ? data['Product Description'] : null
        uploadShipmentEntity.product_quantity = data['Product Quantity*']
        uploadShipmentEntity.consumed_product = data['Consumed Product Name*']
        uploadShipmentEntity.consumed_quantity = data['Consumed Quantity*']
       // uploadShipmentEntity.consumed_unit = data['consumed_unit*']
        //uploadShipmentEntity.consumed_quantity = data['consumed_quantity*']
        uploadShipmentEntity.blend_percentage = data['Blend % of Birla Fibre*'] != undefined ? data['Blend % of Birla Fibre*'] : null
       // uploadShipmentEntity.seller_unit = data['seller_unit'] != undefined ? data['seller_unit'] : null
        uploadShipmentEntity.created_by = userId
        uploadShipmentEntity.received_invoice_number = data['Supplier Invoice Number*'] != undefined ? data['Supplier Invoice Number*'] : null
        uploadShipmentEntity.buyer_order_number = data['Purchase Order Number'] != undefined ? data['Purchase Order Number'] : null
        //uploadShipmentEntity.received_invoice_number = data['Supplier Invoice Number*'] != undefined ? data['Supplier Invoice Number*'] : null
        uploadShipmentEntity.gram_per_sqr_mtr = data['Grams Per Square Meter (GSM)*'] != undefined ? data['Grams Per Square Meter (GSM)*'] : null
        uploadShipmentEntity.fabric_width = data['Fabric Width (In Inches)*'] != undefined ? data['Fabric Width (In Inches)*'] : null
        uploadShipmentEntity.ends_per_inch = data['Ends Per Inch (EPI)*'] != undefined ? data['Ends Per Inch (EPI)*'] : null
        uploadShipmentEntity.mtr_per_garment = data['Meters Per Garment (MPG)*'] != undefined ? data['Meters Per Garment (MPG)*'] : null
        uploadShipmentEntity.grams_per_linear_mtr = data['Grams Per Linear Meter (GLM)*'] != undefined ? data['Grams Per Linear Meter (GLM)*'] : null
        uploadShipmentEntity.picks_per_inch = data['Picks Per Inch (PPI)*'] != undefined ? data['Picks Per Inch (PPI)*'] : null
        uploadShipmentEntity.process_selection = data['Process Selection*'] != undefined ? data['Process Selection*'] : null
       
        return uploadShipmentEntity

    }
}

export default UploadShipmentEntityMapper