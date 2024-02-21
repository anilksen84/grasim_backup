import ShipmentProductLotDTO from "../../controllers/shipment/ShipmentProductLotDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class ShipmentProductLotDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const shipmentProductLot = new ShipmentProductLotDTO()
        shipmentProductLot.shipmentProductLotId = data.shipment_product_lot_id
        shipmentProductLot.shipmentProductId = data.shipment_product_id
        shipmentProductLot.consumeStockLotId = data.consume_stock_lot_id
        shipmentProductLot.consumeLotNumber = data.consume_lot_number
        shipmentProductLot.consumeProductId = data.consume_product_id
        shipmentProductLot.consumeProductQty = data.consume_product_qty
        shipmentProductLot.isDeleted = data.is_deleted
        shipmentProductLot.createdDate = data.created_date
        shipmentProductLot.createdBy = data.userId
        shipmentProductLot.modifiedDate = data.modified_date
        shipmentProductLot.modifiedBy = data.modified_by
        shipmentProductLot.stock.productUOM = data.product_uom != undefined ? data.product_uom : null
        shipmentProductLot.stock.blendPercentage = data.blend_percentage != undefined ? data.blend_percentage : null
        shipmentProductLot.stock.productQty = data.product_qty != undefined ? data.product_qty : null
        shipmentProductLot.product.productId = data.product_id != undefined ? data.product_id : null
        shipmentProductLot.product.productName = data.product_name != undefined ? data.product_name : null
        
        return shipmentProductLot
    }
}

export default ShipmentProductLotDTOMapper