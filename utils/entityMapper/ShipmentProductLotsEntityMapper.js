import ShipmentProductLotsEntity from "../../controllers/shipment/ShipmentProductLotsEntity.js"
import IEntityMapper from "./IEntityMapper.js";

class ShipmentProductLotsEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const shipmentProductEntity = new ShipmentProductLotsEntity()
        shipmentProductEntity.shipment_product_lot_id = data.shipmentProductLotId
        shipmentProductEntity.shipment_product_id = data.shipmentProductId
        shipmentProductEntity.consume_stock_lot_id = data.consumeStockLotId
        shipmentProductEntity.consume_lot_number = data.consumeLotNumber
        shipmentProductEntity.consume_product_id = data.consumeProductId
        shipmentProductEntity.consume_product_qty = data.consumeProductQty
        shipmentProductEntity.is_deleted = data.isDeleted
        shipmentProductEntity.created_date = data.createdDate
        shipmentProductEntity.created_by = data.createdBy
        shipmentProductEntity.modified_date = data.modifiedDate
        shipmentProductEntity.modified_by = data.modifiedBy   
        shipmentProductEntity.order_id = data.orderId      
        return shipmentProductEntity
    }
}
export default ShipmentProductLotsEntityMapper
shipment_product_lot_id
shipment_product_id	
consume_stock_lot_id	
consume_lot_number	
consume_product_id
consume_product_qty	
is_deleted	
created_date	
created_by	
modified_date	
modified_by	
deleted_date	
deleted_by	