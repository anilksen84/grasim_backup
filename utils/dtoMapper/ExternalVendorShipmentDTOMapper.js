import IDTOMapper from "./IDTOMapper.js";
import ExternalVendorShipmentDTO from "../../controllers/shipment/ExternalVendorShipmentDTO.js";
class ExternalVendorShipmentDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }
    map(data) {
        console.log("DATA MApper", data)
        const externalVendorShipment = new ExternalVendorShipmentDTO()
        externalVendorShipment.extVendorShipmentId = data.ext_vendor_shipment_id
        externalVendorShipment.shipmentId = data.shipment_id
        externalVendorShipment.invoiceNumber = data.invoice_number 
        externalVendorShipment.invoiceDate = data.invoice_date
        externalVendorShipment.orderNumber = data.order_number
        externalVendorShipment.shipmentTransportMode = data.shipment_transport_mode
        externalVendorShipment.shipmentDescription = data.shipment_description
        externalVendorShipment.buyerCompany.companyName = data.buyer_company_name
        externalVendorShipment.buyerCompany.companyId = data.buyer_company_key_id // doubt in this  
        externalVendorShipment.sellerCompany.companyName = data.seller_company_name
        externalVendorShipment.sellerCompany.companyId = data.seller_company_key_id
        externalVendorShipment.sellerCompany.companyTypeName = data.seller_company_type_name
        externalVendorShipment.shipmentDate = data.shipment_date
        externalVendorShipment.createdDate = data.created_date
        externalVendorShipment.createdBy = data.created_by
        externalVendorShipment.modifiedDate = data.modified_date
        externalVendorShipment.modifiedBy = data.modified_by
        return externalVendorShipment 
    }
    
}
export default ExternalVendorShipmentDTOMapper
// shipment_id	int(11)
// Invoice_number	varchar(100)
// invoice_date	datetime
// order_number	varchar(100)
// shipment_transport_mode	varchar(200)
// shipment_description	varchar(300)
// buyer_company_key_id	int(11)
// seller_company_key_id	int(11)
// seller_company_type_name	varchar(100)
// shipment_date	datetime
// is_deleted	tinyint(4)
// created_date	datetime
// created_by	int(11)
// modified_date	datetime
// modified_by	