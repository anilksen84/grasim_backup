import ShipmentProductDTO from "../../controllers/shipment/ShipmentProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class ShipmentProductDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const shipmentProduct = new ShipmentProductDTO()
        shipmentProduct.shipmentProductId = data.shipment_product_id
        shipmentProduct.shipmentId = data.shipment_id
        shipmentProduct.shipmentProductLotNo = data.shipment_product_lot_no
        shipmentProduct.productId = data.product_id
        shipmentProduct.productName = data.product_name
        shipmentProduct.productTypeName = data.product_type_name
        shipmentProduct.productDescription
        shipmentProduct.productQty
        shipmentProduct.productUOM
        shipmentProduct.blendPercentage
        shipmentProduct.productQtReceived
        shipmentProduct.productReceivedDescription
        shipmentProduct.isDeleted
        shipmentProduct.createdDate
        shipmentProduct.createdBy
        shipmentProduct.modifiedDate
        shipmentProduct.modifiedBy
        shipmentProduct.orderId
        return shipmentProduct
    }
}

export default ShipmentProductDTOMapper