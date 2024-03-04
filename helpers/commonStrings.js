const ORDERS = {
    INCOMING: "incoming",
    OUTGOING: "outgoing",
    DOWNLOAD: "download",
    COUNT: 'count',
    AUTO: 'auto-generate',
    UNLINK: 'unlink',
    LINK: 'link',
    PLACE: 'place',
    READ: 'read',
    CANCEL: 'cancel'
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
    YARN_DYEING: 13,
    FLATKNITTER: 12,
    BIRLA_CELLULOSE: 1,
    SPINNER: 2,
    FOREST: 11,
    FINISH_FABRIC_MANUFACTURER: 4,
    GARMENT_FABRIC_MANUFACTURER: 3,
    BRAND: 6,
    GARMENT_MANUFACTURER: 5,
    INTEGRATED_PLAYER: 9,
    TRADER: 7,
    PULP: 10,
    BUYING_HOUSE: 8,
    FETCHED_SUCCESS_MESSAGE: "FETCHED SUCCESSFULLY",
    PENDING_COMPANIES: "pending",
    UPDATED_SUCCESS_MESSAGE: "UPDATED SUCCESSFULLY",
    DELETED_SUCCESS_MESSAGE: "DELETED SUCCESSFULLY",
    LINK_PARENT: "link",
    UPDATE_TO_NORMAL: "update-to-normal",
    BUYER_COMPANIES: "buyer",
    PARTNER_ROLES: "partner",
    NAME_NOT_FOUND: "COMPANY NAME NOT FOUND",
    TYPE_NOT_FOUND: "COMPANY TYPE NOT FOUND"
}




const BUSINESS_UNIT = {

}

const BANNERS = {

}

const AUDIT = {

    FETCHED_SUCCESS_MESSAGE: "FETCHED SUCCESSFULLY",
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
    PRODUCT_LOTS: "product-lots",
    EXTERNAL_SHIPMENT: "external-shipment",
    COUNT: "count",
    SHIPMENT_CREATED: "Shipment created successfully",
    SHIPMENT_DELETED: "Shipment deleted successfully",
    EXTERNAL_SHIPMENT_CREATED: "External vendor shipment successfully",
    SHIPMENT_VIEW: "Shipment details fetched successfully",
    SHIPMENT_PRODUCT_DELETED: "Deleted the shipment product",
    SHIPMENT_LINK: "Shipment linked successfully",
    SHIPMENT_UNLINK: "Unlinked Shipment successfully",
    PATCH_SHIPMENT: "Shipment status marked read",
    SHIPMENT_PRODUCT_DELETED: "Deleted shipment product and lot successfully",
    ADDED_SHIPMENT_PRODUCT: "Added shipment product successfully",
    EXTERNAL_SHIPMENT_DETAILS: "External shipment details successfully",
    SHIPMENT_PRODUCTS: "Fetched shipment product details successfully",
    NEW_SHIPMENT_COUNT: "New Shipment count extracted successfully",
    DELETE_DOC: "deleteDoc",
    DELETE_LINK_DOC: 'deleteLink',
    APPROVE: "approve",
    CERTIFICATE: "certificate",
    DOCUMENT: "document",
    EMAIL: "email",
    SHIPMENT_TRACE: "shipmentTrace",
    CERTIFICATE_TRACE: "certificateTrace",
    GEO_TRACE: "geoTrace",
    CHECK_SHIPMENT_LOTS: "checkShipmentLots",
    GET_PRODUCTS: "getProducts",
    VALIDATE_STOCK: "validateStock",
    CANCEL_SHIPMENT: "cancelShipment",
    REJECT_SHIPMENT: "rejectShipment",
    PLACE_SHIPMENT: "placeShipment",
    REVERSAL: "reversal",
    DOWNLOAD: "download",
    INCOMING: "incoming",
    OUTGOING: "outgoing",
    UPDATED_SUCCESS_MESSAGE: "Updated Successfully",
    UOM_LIST: "extracted UOM list",
    GET_BUYER: "Buyer companies list extracted successfully",
    GET_COMPANY_BU: "Company BU list extracted successfully",
    TRUE:"true"
    // SHIPMENT_CREATED: "Shipment created successfully",
    // SHIPMENT_DELETED: "Shipment deleted successfully",
    // EXTERNAL_SHIPMENT_CREATED: "External vendor shipment successfully",
    // SHIPMENT_VIEW: "Shipment details fetched successfully",
    // SHIPMENT_PRODUCT_DELETED: "Deleted the shipment product",
    // SHIPMENT_LINK: "Shipment linked successfully",
    // SHIPMENT_UNLINK: "Unlinked Shipment successfully",
    // PATCH_SHIPMENT: "Shipment status marked read",
    // SHIPMENT_PRODUCT_DELETED: "Shipment product successfully",
    // ADDED_SHIPMENT_PRODUCT: "Added shipment product successfully",
    // EXTERNAL_SHIPMENT_DETAILS: "External shipment details successfully",
    // SHIPMENT_PRODUCTS: "Fetched shipment product details successfully",
    // NEW_SHIPMENT_COUNT: "New Shipment count extracted successfully",
    // UOM_LIST:"extracted UOM list"
}

export { ORDERS, USERS, PROCESS_LOSS, PRODUCTS, SHIPMENTS, COMPANIES, AUDIT}
