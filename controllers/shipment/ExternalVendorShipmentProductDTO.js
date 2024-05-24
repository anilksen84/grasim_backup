import CompanyDTO from "../company/CompanyDTO";


class ExternalVendorShipmentProductDTO {
    extVendorShipmentProductId
    extVendorShipmentId
    shipmentId
    productId
    productDescription
    productUom
    productQty
    blendPercentage
    isDeleted
    createdDate
    createdBy
    modifiedDate
    modifiedBy

}
export default ExternalVendorShipmentProductDTO


// ext_vendor_shipment_id	int(11)
// shipment_id	int(11)
// product_id	int(11)
// product_description	varchar(300)
// product_uom	varchar(100)
// product_qty	decimal(18,3)
// blend_percentage	int(11)
// is_deleted	tinyint(4)
// created_date	datetime
// created_by	int(11)
// modified_date	datetime
// modified_by	