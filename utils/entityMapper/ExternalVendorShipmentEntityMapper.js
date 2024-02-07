import ExternalVendorShipmentEntity from "../../controllers/shipment/ExternalVendorShipmentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class ExternalVendorShipmentEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const externalVendorShipmentEntity = new ExternalVendorShipmentEntity()
        externalVendorShipmentEntity.external_vendor_shipment_id = data.externalVendorShipmentId
        externalVendorShipmentEntity.shipment_id = data.shipmentId
        externalVendorShipmentEntity.invoice_number = data.invoiceNumber
        externalVendorShipmentEntity.invoice_date = data.invoiceDate
        externalVendorShipmentEntity.order_number = data.orderNumber
        externalVendorShipmentEntity.shipment_transport_mode = data.shipmentTransportMode
        externalVendorShipmentEntity.shipment_description = data.shipmentDescription
        externalVendorShipmentEntity.seller_company_key_id = data.sellerCompanyKeyId
        externalVendorShipmentEntity.buyer_company_key_id = data.buyerCompanyKeyId
        externalVendorShipmentEntity.seller_company_type_name = data.sellerCompanyTypeName
        externalVendorShipmentEntity.shipment_date = data.shipmentDate
        externalVendorShipmentEntity.is_deleted = data.isDeleted
        externalVendorShipmentEntity.created_date = data.createdDate
        externalVendorShipmentEntity.created_by = data.createdBy
        externalVendorShipmentEntity.modified_date = data.modifiedDate
        externalVendorShipmentEntity.modified_by = data.modifiedBy
        return externalVendorShipmentEntity
    }
}
export default ExternalVendorShipmentEntityMapper
// shipmentId
// invoiceNumber
// invoiceDate
// orderNumber
// shipmentTransportMode
// shipmentDescription
// //seller_company_type_name this is present in companyDTO should i mention here?
// shipmentDate
// isDeleted
// createdDate
// createdBy
// modifiedDate
// modifiedBy
// sellerCompany = new CompanyDTO()
// buyerCompany = new CompanyDTO()
// // shipmentProduct = new ShipmentProductDTO()
// shipmentProducts = []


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