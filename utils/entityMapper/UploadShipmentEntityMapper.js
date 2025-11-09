import UploadShipmentEntity from "../../controllers/upload/UploadShipmentEntity.js";
import IEntityMapper from "./IEntityMapper.js";
import { getDateYYYYMMDD }  from '../../helpers/commonFunctions.js'

class UploadShipmentEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }
    // purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,
    // product_unit*,blend_percentage*, link_purchase_order

    map(data, userId) {
        const uploadShipmentEntity = new UploadShipmentEntity()
        uploadShipmentEntity.invoice_number = data['Invoice Number*']
        uploadShipmentEntity.invoice_date = getDateYYYYMMDD(data['Invoice Date*\n(DD-MM-YYYY)'])
        uploadShipmentEntity.supplier_name = data['Supplier Name*'] != undefined ? data['Supplier Name*'] : data['Supplier Name'] != undefined ? data['Supplier Name'] : null
        uploadShipmentEntity.buyer_name = data['Buyer Name*']
        uploadShipmentEntity.shipment_description = data['Shipment Description'] != undefined ? data['Shipment Description'] : null
        uploadShipmentEntity.transport_mode = data['Transport Mode'] != undefined ? data['Transport Mode'] : null
        uploadShipmentEntity.product_lot_number = data['Product Lot Number'] != undefined ? data['Product Lot Number'] : null
        uploadShipmentEntity.product = data['Product Name*']
        uploadShipmentEntity.product_description = data['Product Description'] != undefined ? data['Product Description'] : null
        uploadShipmentEntity.product_quantity = data['Product Quantity*']
        uploadShipmentEntity.consumed_product = data['Consumed Product Name*'] !== undefined ? data['Consumed Product Name*'] : data['Consumed Product Name'] !== undefined ? data['Consumed Product Name'] : null
        uploadShipmentEntity.consumed_quantity = data['Consumed Quantity*'] !== undefined ? data['Consumed Quantity*'] : data['Consumed Quantity'] !== undefined ? data['Consumed Quantity'] : null
       // uploadShipmentEntity.consumed_unit = data['consumed_unit*']
        //uploadShipmentEntity.consumed_quantity = data['consumed_quantity*']
        // uploadShipmentEntity.blend_percentage = data['Blend % of Birla Fibre*'] != undefined ? data['Blend % of Birla Fibre*'] : null
       // uploadShipmentEntity.seller_unit = data['seller_unit'] != undefined ? data['seller_unit'] : null
        uploadShipmentEntity.created_by = userId
        uploadShipmentEntity.received_invoice_number = data['Supplier Invoice Number*'] != undefined ? data['Supplier Invoice Number*'] : data['Supplier Invoice Number'] != undefined ? data['Supplier Invoice Number'] : null
        uploadShipmentEntity.buyer_order_number = data['Buyer Purchase Order Number'] != undefined ? data['Buyer Purchase Order Number'] : null
        //uploadShipmentEntity.received_invoice_number = data['Supplier Invoice Number*'] != undefined ? data['Supplier Invoice Number*'] : null
        uploadShipmentEntity.fabric_gsm = data['Grams Per Square Meter (GSM)*'] != undefined ? data['Grams Per Square Meter (GSM)*'] : data['Grams Per Square Meter (GSM)'] != undefined ? data['Grams Per Square Meter (GSM)'] : null
        uploadShipmentEntity.fabric_width = data['Fabric Width (in inches)*'] != undefined ? data['Fabric Width (in inches)*'] : data['Fabric Width (in inches)'] != undefined ? data['Fabric Width (in inches)'] : null
        uploadShipmentEntity.epi = data['Ends Per Inch (EPI)*'] != undefined ? data['Ends Per Inch (EPI)*'] : data['Ends Per Inch (EPI)'] != undefined ? data['Ends Per Inch (EPI)'] : null
        uploadShipmentEntity.mpg = data['Meters Per Garment (MPG)*'] != undefined ? data['Meters Per Garment (MPG)*'] : data['Meters Per Garment (MPG)'] != undefined ? data['Meters Per Garment (MPG)'] : null
        uploadShipmentEntity.glm = data['Grams Per Linear Meter (GLM)*'] != undefined ? data['Grams Per Linear Meter (GLM)*'] : data['Grams Per Linear Meter (GLM)'] != undefined ? data['Grams Per Linear Meter (GLM)'] : null
        uploadShipmentEntity.ppi = data['Picks Per Inch (PPI)*'] != undefined ? data['Picks Per Inch (PPI)*'] : data['Picks Per Inch (PPI)'] != undefined ? data['Picks Per Inch (PPI)'] : null
        uploadShipmentEntity.process_selection = data['Process Selection*'] != undefined ? data['Process Selection*'] : null
        uploadShipmentEntity.process_loss_garmenter = data['Process Loss Garment Maker (%)*'] != undefined ? data['Process Loss Garment Maker (%)*'] : data['Process Loss Garment Maker (%)'] != undefined ? data['Process Loss Garment Maker (%)'] : null
        uploadShipmentEntity.process_loss_ffm = data['Process Loss (%)*'] != undefined ? data['Process Loss (%)*'] : data['Process Loss Finished Fabric Manufacturer (%)'] != undefined ? data['Process Loss Finished Fabric Manufacturer (%)'] : null
        uploadShipmentEntity.process_loss_gfm = data['Process Loss (%)*'] != undefined ? data['Process Loss (%)*'] : data['Process Loss Greige Fabric Manufacturer (%)'] != undefined ? data['Process Loss Greige Fabric Manufacturer (%)'] : null
        uploadShipmentEntity.process_loss_spinner = data['Process Loss (%)*'] != undefined ? data['Process Loss (%)*'] : data['Process Loss Spinning (%)'] != undefined ? data['Process Loss Spinning (%)'] : null
       
        return uploadShipmentEntity

    }
}

export default UploadShipmentEntityMapper