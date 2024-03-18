import ExternalVendorShipmentProductEntity from "../../controllers/shipment/ExternalVendorShipmentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class ExternalVendorShipmentProductEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const externalVendorShipmentProductEntity = new ExternalVendorShipmentProductEntity()
        externalVendorShipmentProductEntity.product_id=data.productId
        externalVendorShipmentProductEntity.ext_vendor_shipment_product_id=data.extVendorShipmentProductId
        externalVendorShipmentProductEntity.ext_vendor_shipment_id = data.extVendorShipmentId
        externalVendorShipmentProductEntity.shipment_id = data.shipmentId
        externalVendorShipmentProductEntity.product_id = data.productId
        externalVendorShipmentProductEntity.product_description = data.productDescription
        externalVendorShipmentProductEntity.product_uom = data.productUom
        externalVendorShipmentProductEntity.product_qty = data.productQty
        externalVendorShipmentProductEntity.blend_percentage = data.blendPercentage
        externalVendorShipmentProductEntity.is_deleted = data.isDeleted
        externalVendorShipmentProductEntity.created_date = data.createdDate
        externalVendorShipmentProductEntity.created_by = data.userId
        externalVendorShipmentProductEntity.modified_date = data.modifiedDate
        externalVendorShipmentProductEntity.modified_by = data.userId  
        return externalVendorShipmentProductEntity
    }
}
export default ExternalVendorShipmentProductEntityMapper
// ExternalVendorShipment.extVendorShipmentId = data.ext_vendor_shipment_id
// ExternalVendorShipment.shipmentId = data.shipment_id 
// ExternalVendorShipment.productId = data.product_id // we are doing this inner join on product and getting name
// ExternalVendorShipment.productDescription = data.product_description
// ExternalVendorShipment.productUom = data.product_uom
// ExternalVendorShipment.productQty = data.product_qty
// ExternalVendorShipment.blendPercentage = data.blend_percentage
// ExternalVendorShipment.isDeleted = data.is_deleted
// ExternalVendorShipment.createdDate = data.created_date
// ExternalVendorShipment.createdBy = data.created_by
// ExternalVendorShipment.modifiedDate = data.modified_date
// ExternalVendorShipment.modifiedBy = data.modified_by
// return ExternalVendorShipment