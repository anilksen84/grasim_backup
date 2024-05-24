import IDTOMapper from "./IDTOMapper.js";
import ExternalVendorShipmentProductDTO from "../../controllers/shipment/ExternalVendorShipmentDTO.js";
class ExternalVendorShipmentProductDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }
    map(data) {
        const externalVendorShipmentProduct = new ExternalVendorShipmentProductDTO()
        externalVendorShipmentProduct.productId=data.product_id
        externalVendorShipmentProduct.extVendorShipmentProductId=data.ext_vendor_shipment_product_id
        externalVendorShipmentProduct.extVendorShipmentId = data.ext_vendor_shipment_id
        externalVendorShipmentProduct.shipmentId = data.shipment_id 
        externalVendorShipmentProduct.productName = data.product_name // we are doing this inner join on product and getting name
        externalVendorShipmentProduct.productDescription = data.product_description
        externalVendorShipmentProduct.productUom = data.product_uom
        externalVendorShipmentProduct.productQty = data.product_qty
        externalVendorShipmentProduct.blendPercentage = data.blend_percentage
        externalVendorShipmentProduct.isDeleted = data.is_deleted
        externalVendorShipmentProduct.createdDate = data.created_date
        externalVendorShipmentProduct.createdBy = data.created_by
        externalVendorShipmentProduct.modifiedDate = data.modified_date
        externalVendorShipmentProduct.modifiedBy = data.modified_by
        return externalVendorShipmentProduct
    }
}
export default ExternalVendorShipmentProductDTOMapper
// extVendorShipmentId
// shipmentId
// productId
// productDescription
// productUom
// productQty
// blendPercentage
// isDeleted
// createdDate
// createdBy
// modifiedDate
// modifiedBy
   


// ext_vendor_shipment_id	
// shipment_id	
// product_id	
// product_description	
// product_uom	
// product_qty	
// blend_percentage	
// is_deleted	
// created_date	
// created_by	
// modified_date	
// modified_by	