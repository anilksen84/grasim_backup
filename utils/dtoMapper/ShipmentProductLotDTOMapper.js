import ShipmentProductLotDTO from "../../controllers/shipment/ShipmentProductLotDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class ShipmentProductLotDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const shipmentProductLot = new ShipmentProductLotDTO()
        shipmentProductLot.shipmentProductLotId = data.shipment_product_lot_id
        shipmentProductLot.shipmentProductId = data.shipment_product_id
        shipmentProductLot.invoiceNumber = data.invoice_number
        shipmentProductLot.stock.stockLotId = data.consume_stock_lot_id
        shipmentProductLot.stock.lotNumber = data.consume_lot_number
        // shipmentProductLot.consumeProductId = data.consume_product_id
        // shipmentProductLot.productQty = data.consume_product_qty
        shipmentProductLot.stock.isDeleted = data.is_deleted
        shipmentProductLot.stock.createdDate = data.created_date
        shipmentProductLot.stock.createdBy = data.userId
        shipmentProductLot.stock.modifiedDate = data.modified_date
        shipmentProductLot.stock.modifiedBy = data.modified_by
        shipmentProductLot.stock.productUOM = data.product_uom != undefined ? data.product_uom : null
        shipmentProductLot.stock.blendPercentage = data.blend_percentage != undefined ? data.blend_percentage : null
        shipmentProductLot.stock.productQty = data.consume_product_qty != undefined ? qtyCheck(data.consume_product_qty) : null
        shipmentProductLot.stock.product.productId = data.consume_product_id != undefined ? data.consume_product_id : null
        shipmentProductLot.stock.product.productName = data.product_name != undefined ? data.product_name : null
        shipmentProductLot.stock.product.birlaFibreName = data.birla_fibre_name != undefined ? data.birla_fibre_name : null
        
        
        return shipmentProductLot
    }
}

export default ShipmentProductLotDTOMapper