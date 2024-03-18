// ORDERS
// SHIPMENTS PRODUCTS

import CompanyDTO from "../company/CompanyDTO.js"
//import ShipmentProductDTO from "./ShipmentProductDTO.js"


class ExternalVendorShipmentDTO {
    extVendorShipmentId
    productId
    extVendorShipmentProductId
    shipmentId
    invoiceNumber
    invoiceDate
    orderNumber
    shipmentTransportMode
    shipmentDescription
    //seller_company_type_name this is present in companyDTO should i mention here?
    shipmentDate
    isDeleted
    createdDate
    createdBy
    modifiedDate
    modifiedBy
    sellerCompany = new CompanyDTO()
    buyerCompany = new CompanyDTO()
   // shipmentProduct = new ShipmentProductDTO()
   // shipmentProducts = []
}

export default ExternalVendorShipmentDTO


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