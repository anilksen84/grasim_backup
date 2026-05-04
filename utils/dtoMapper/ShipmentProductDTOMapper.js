import ShipmentProductDTO from "../../controllers/shipment/ShipmentProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class ShipmentProductDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const shipmentProduct = new ShipmentProductDTO()
        shipmentProduct.shipmentProductId = data.shipment_product_id
        shipmentProduct.shipmentId = data.shipment_id
        shipmentProduct.invoiceNumber = data.invoice_number
        shipmentProduct.receivedInvoiceNumber = data.received_invoice_number
        shipmentProduct.shipmentProductLotNo = data.shipment_product_lot_no
        shipmentProduct.productId = data.product_id
        shipmentProduct.productName = data.product_name
        shipmentProduct.productTypeName = data.product_type_name
        shipmentProduct.productTypeId = data.product_type_id
        shipmentProduct.productClassification = data.product_classification
        shipmentProduct.birlaFibreName = data.birla_fibre_name
        shipmentProduct.countValue = data.count_value
        shipmentProduct.fibreProductNames = data.fibre_product_names
        shipmentProduct.fibreProductQtyPerUnit = data.fibre_product_qty_per_unit
        shipmentProduct.birlaFibreNames = data.birla_fibre_names
        shipmentProduct.birlaFibreQtyPerUnit = data.birla_fibre_qty_per_unit
        shipmentProduct.mpg = data.mpg
        shipmentProduct.glm = data.glm
        shipmentProduct.fabricGsm = data.fabric_gsm
        shipmentProduct.fabricWidth = data.fabric_width
        shipmentProduct.epi = data.epi
        shipmentProduct.ppi = data.ppi
        shipmentProduct.gpg = data.gpg
        shipmentProduct.gauge = data.gauge
        shipmentProduct.yarnCount = data.yarn_count
        shipmentProduct.diameter = data.diameter
        shipmentProduct.stitchLength = data.stitch_length
        shipmentProduct.courseLength = data.course_length
        shipmentProduct.selectedProcess = data.selected_process
        shipmentProduct.processLossGarmenter = data.process_loss_garmenter
        shipmentProduct.processLossFfm = data.process_loss_ffm
        shipmentProduct.processLossGfm = data.process_loss_gfm
        shipmentProduct.processLossSpinner = data.process_loss_spinner
        shipmentProduct.processLossFlatknitting = data.process_loss_flatknitting
        shipmentProduct.productDescription = data.product_description
        shipmentProduct.productQty = qtyCheck(data.product_qty)
        shipmentProduct.productUom = data.product_uom
        shipmentProduct.blendPercentage = data.blend_percentage
        shipmentProduct.productQtReceived = qtyCheck(data.product_qty_received)
        shipmentProduct.productReceivedDescription = data.product_received_description
        shipmentProduct.isDeleted = data.is_deleted
        shipmentProduct.createdDate = data.created_date
        shipmentProduct.createdBy = data.userId
        shipmentProduct.modifiedDate = data.modified_date
        shipmentProduct.modifiedBy = data.modified_by
        shipmentProduct.stocks = data.stocks
        shipmentProduct.receivedDateShipment = data.received_date
        return shipmentProduct
    }
}

export default ShipmentProductDTOMapper