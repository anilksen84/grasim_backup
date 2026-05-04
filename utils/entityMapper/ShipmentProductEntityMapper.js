import ShipmentProductEntity from "../../controllers/shipment/ShipmentProductEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class ShipmentProductEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const shipmentProductEntity = new ShipmentProductEntity()
        shipmentProductEntity.shipment_product_id = data.shipmentProductId
        shipmentProductEntity.shipment_id = data.shipmentId
        shipmentProductEntity.shipment_product_lot_no = data.shipmentProductLotNo
        shipmentProductEntity.product_id = data.productId
        shipmentProductEntity.product_description = data.productDescription
        shipmentProductEntity.product_qty = data.productQty
        shipmentProductEntity.product_uom = data.productUom
        shipmentProductEntity.blend_percentage = data.blendPercentage
        shipmentProductEntity.product_qty_received = data.productQtReceived
        shipmentProductEntity.product_received_description = data.productReceivedDescription
        shipmentProductEntity.is_deleted = data.isDeleted
        shipmentProductEntity.created_date = data.createdDate
        shipmentProductEntity.created_by = data.userId
        shipmentProductEntity.modified_date = data.modifiedDate
        shipmentProductEntity.modified_by = data.modifiedBy   
        shipmentProductEntity.order_id = data.orderId      
        shipmentProductEntity.mpg = data.mpg      
        shipmentProductEntity.glm = data.glm      
        shipmentProductEntity.fabric_gsm = data.fabricGsm      
        shipmentProductEntity.fabric_width = data.fabricWidth      
        shipmentProductEntity.epi = data.epi      
        shipmentProductEntity.ppi = data.ppi      
        shipmentProductEntity.gpg = data.gpg      
        shipmentProductEntity.gauge = data.gauge      
        shipmentProductEntity.yarn_count = data.yarnCount      
        shipmentProductEntity.diameter = data.diameter      
        shipmentProductEntity.stitch_length = data.stitchLength      
        shipmentProductEntity.course_length = data.courseLength      
        shipmentProductEntity.selected_process = data.selectedProcess      
        shipmentProductEntity.process_loss_garmenter = data.processLossGarmenter      
        shipmentProductEntity.process_loss_ffm = data.processLossFfm      
        shipmentProductEntity.process_loss_gfm = data.processLossGfm      
        shipmentProductEntity.process_loss_spinner = data.processLossSpinner      
        shipmentProductEntity.process_loss_flatknitting = data.processLossFlatknitting    
        return shipmentProductEntity
    }
}
export default ShipmentProductEntityMapper

// shipmentProductId
// shipmentId
// shipmentProductLotNo
// productId
// // productName y this 2 we are adding
// // productTypeName
// productDescription
// productQty
// productUOM
// blendPercentage
// productQtReceived
// productReceivedDescription
// isDeleted
// createdDate
// createdBy
// modifiedDate
// modifiedBy
// orderId

// shipment_product_id
// shipment_id	
// shipment_product_lot_no	
// product_id	
// product_description	
// product_qty	
// product_uom	
// blend_percentage	
// product_qty_received	
// product_received_description	
// is_deleted	
// created_date	
// created_by	
// modified_date	
// modified_by	
// order_id	