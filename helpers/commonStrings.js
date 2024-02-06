const ORDERS = {
    INCOMING: "incoming",
    OUTGOING: "outgoing",
    DOWNLOAD: "download"
}

const USERS = {
    SUCCESS_MSG: "USERS FETCHED SUCCESSFULLY",
    SUCCESS: 'true',
    CREATED: "USER SUCCESSFULLY CREATED",
    CREATED_CODE: 1,
    DELETED: "USER SUCCESSFULLY DELETED"
}

const PRODUCTS = {
    PRODUCT_TYPE_ID: "productTypeId",
    COMPANY: "company",
    COMPANY_ROLE: "companyRole",
    FETCHED_SUCCESS_MESSAGE: "FETCHED SUCCESSFULLY",
    CREATED_SUCCESS_MESSAGE: "ADDED SUCCESSFULLY",
    UPDATED_SUCCESS_MESSAGE: "UPDATED SUCCESSFULLY",
    DELETED_SUCCESS_MSG: "DELETED SUCCESSFULLY",
    CREATED_SUCCESS_CODE: 1,
    DELETED_SUCCESS_CODE: 1,
    UPDATED_SUCCESS_CODE: 1
}

const PROCESS_LOSS = {
    TYPE: 'type',
    ACTUAL: 'actual',
    DEFINED: 'defined'
}

const COMPANIES = {
    TYPE: 'type',
    PENDING: 'pending',
    BUSINESS_UNIT_ID: 'business_unit_id',
    COMPANY_TYPE_ID: "type_id",
    FETCHED_SUCCESS_MESSAGE: "FETCHED SUCCESSFULLY",
    PENDING_COMPANIES: "pending",
    UPDATED_SUCCESS_MESSAGE: "UPDATED SUCCESSFULLY",
    DELETED_SUCCESS_MESSAGE: "DELETED SUCCESSFULLY"
}




const BUSINESS_UNIT = {

}


const BANNERS = {

}



const SHIPMENTS = {
    DOWNLOAD: "download",
    INCOMING: "incoming",
    OUTGOING: "outgoing",
    FOREST: 'forest',
    DELETED_SUCCESS_MESSAGE: "DELETED SUCCESSFULLY",
    ADDED_SUCCESS_MESSAGE: "ADDED SUCCESSFULLY",
    FETCHED_SUCCESS_MESSAGE: "FETCHED SUCCESSFULLY",
    RECEIVED_SUCCESS_MESSAGE: "RECEIVED SUCCESSFULLY",
    BULK: "bulk",
    LINK: "link",
    UNLINK: "unlink",
    PRODUCTLOTS: "product-lots",
    EXTERNALSHIPMENT: "external-shipment",
    COUNT: "count",
    SHIPMENTCREATED: "Shipment created successfully",
    SHIPMENTDELETED: "Shipment deleted successfully",
    EXTERNALSHIPMENTCREATED: "External vendor shipment successfully",
    SHIPMENTVIEW: "Shipment details fetched successfully",
    SHIPMENTPRODUCTDELETED: "Deleted the shipment product",
    SHIPMENTLINK: "Shipment linked successfully",
    SHIPMENTUNLINK: "Unlinked Shipment successfully",
    PATCHSHIPMENT: "Shipment status marked read",
    SHIPMENTPRODUCTDELETED: "Shipment product successfully",
    ADDEDSHIPMENTPRODUCT: "Added shipment product successfully",
    EXTERNALSHIPMENTDETAILS: "External shipment details successfully",
    SHIPMENTPRODUCTS: "Fetched shipment product details successfully",
    NEWSHIPMENTCOUNT: "New Shipment count extracted successfully",
    UOM_LIST:"extracted UOM list",
    GET_BUYER:"Buyer companies list extracted successfully",
    GET_COMPANY_BU:"Company BU list extracted successfully"
}

export { ORDERS, USERS, PROCESS_LOSS, PRODUCTS, SHIPMENTS, COMPANIES }