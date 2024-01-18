import shipmentDAO from './shipmentDAO.js'
import { getNextIdToInsert, getStatus } from "../../helpers/commonFunctions.js";
import { APIError } from '../../utils/api-error.js';
import httpStatus from 'http-status'
import { v4 } from "uuid"
import sequelize from '../../config/config.js';

const getNewShipmentCount = async (value) => {
    return await shipmentDAO.getNewShipmentCount(value);
}

const downloadIncomingShipments = async (result) => {
    if (result.searchText == '') {
        result.searchText = null
    }
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(result.id)
    const _ids = [];
    _ids.push(result.id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.downloadIncomingShipments(_ids[i], result.searchText)
        res.push(...temp)
    }
    return res.filter((shipment) => getStatus(shipment.status, result.shipmentStatus))
}

const getIncomingShipments = async (result) => {
    if (result.searchText == '') {
        result.searchText = null
    }
    if (result.fromDate == '') {
        result.fromDate = null
    }
    if (result.toDate == '') {
        result.toDate = null
    }
    const recordEndCount = result.pageNumber * result.pageSize;
    const recordStartCount = recordEndCount - result.pageSize;
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(result.id)
    const _ids = [];
    _ids.push(result.id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.getIncomingShipments(_ids[i], result.searchText, result.fromDate, result.toDate, result.pageSize, recordStartCount)
        res.push(...temp)
    }
    return res.slice(result.pageNumber - 1, result.pageSize).filter(shipment => getStatus(shipment.status, result.shipmentStatus))
}

const getOutgoingShipments = async (result) => {
    if (result.searchText == '') {
        result.searchText = null
    }
    if (result.fromDate == '') {
        result.fromDate = null
    }
    if (result.toDate == '') {
        result.toDate = null
    }
    const recordEndCount = result.pageNumber * result.pageSize;
    const recordStartCount = recordEndCount - result.pageSize;
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(result.id)
    const _ids = [];
    _ids.push(result.id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.getOutgoingShipments(_ids[i], result.searchText, result.fromDate, result.toDate, result.pageSize, recordStartCount)
        res.push(...temp)
    }
    return res.slice(result.pageNumber - 1, result.pageNumber).filter(shipment => getStatus(shipment.status, result.shipmentStatus))
}

const downloadOutgoingShipments = async (result) => {
    if (result.searchText == '') {
        result.searchText = null
    }
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(result.id)
    const _ids = [];
    _ids.push(result.id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.downloadOutgoingShipments(_ids[i], result.searchText)
        res.push(...temp)
    }
    return res.filter((shipment) => getStatus(shipment.status, result.shipmentStatus))
}

const deleteShipmentProductLots = async (results) => {
    const _shipmentProductId = await shipmentDAO.getShipmentProductIdFromShipmentProductLotId(results.productLotId)
    let shipmentProductId
    let isShipped, isReceived
    if (_shipmentProductId.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCT LOT FOUND WITH THE GIVEN ID")
    }
    shipmentProductId = _shipmentProductId[0].shipment_product_id
    const _status_data = await shipmentDAO.getReceivedStatusAndShippedStatusFromShipmentId(results.id)
    if (_status_data.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "NO SHIPMENT FOUND WITH THE GIVEN ID")
    }
    isShipped = _status_data[0].is_shipped
    isReceived = _status_data[0].is_received
    if (isShipped == 0 && isReceived == 0) {
        await shipmentDAO.deleteShipmentProductLots(results)
    } else {
        throw new APIError(httpStatus.CONFLICT, "NOT ABLE TO DELETE PRODUCT LOT")
    }
    return
}

const generateForestShipment = async (results) => {
    var _prevDate
    const prevDate = await shipmentDAO.getPreviousModifiedDateFromShipmentId(results.id)
    if (prevDate.length > 0) {
        _prevDate = prevDate[0].modified_date
    } else {
        prevDate = Date.now()
    }

}

const generateShipmentAutoOrder = async (results) => {
    var orderDescription;
    var orderStatus;
    var orderCompanyKeyId
    var supplierCompanyKeyId
    var companyTypeId
    var assetId

    const checkIfShipmentExists = await shipmentDAO.checkIfShipmentOrderExists(results.id)
    if (checkIfShipmentExists[0].count == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID")
    }
    orderDescription = 'AUTO-GENERATED Order by system';
    orderStatus = 'Placed';
    const _ids = await shipmentDAO.getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId(results.id)
    if (_ids.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID")
    }
    orderCompanyKeyId = _ids[0].buyer_company_key_id
    supplierCompanyKeyId = _ids[0].seller_company_key_id

    // TODO : getCompanyTypeIdFromCompanyId PRESENT IN COMPANY DAO WHICH IS TO BE USED HERE
    companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(orderCompanyKeyId)
    if (companyTypeId.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
    }
    if (companyTypeId[0].company_type_id == 6) {
        assetId = v4()
    }
    // TODO : INSERT ORDER IN THE ORDER TABLE
    // await orderDAO.addOrder(new OrderEntity)

    // TODO : INSERT ORDER_PRODUCT INFO IN THE ORDER_PRODUCT TABLE
    // await orderDAO.addOrderProduct(new OrderEntity)

    // TODO : ORDER_SHIPMENT IN THE ORDER_SHIPMENT TABLE
    // await orderDAO.addOrderShipment(new OrderEntity)


    await shipmentDAO.updateShipmentLinkedStatus(results.id, 1)

    return

}

const receiveShipment = async (results) => {
    let orderId
    let orderProductQuantity
    let shippedProductQuantity
    const result = await sequelize.transaction(async (t) => {
        await shipmentDAO.updateShipmentReceivedStatus(result.id, result.userId)

        // TODO CALL THE BELOW SP/API
        // CALL usp_get_shipment_certificate SP TO FETCH THE CERTIFICATE DETAILS
        // 1)shipmentDAO.getShipmentCertificate(result.id, certificateNumber)

        await shipmentDAO.updateOrderStatusToPartiallyFulfilledFromShipmentId(results.id, results.userId)

        const _orderId = await shipmentDAO.getOrderIdFromShipmentId(results.id)

        if (orderId.length == 0) {
            throw new APIError(httpStatus.NOT_FOUND, "NO ORDER ID FOUND WITH THE GIVEN SHIPMENT ID")
        }

        orderId = _orderId[0].order_id

        await shipmentDAO.updateShipmentProductOrderIdFromShipmentId(results.id, orderId)

        await shipmentDAO.insertStockLotDataFromShipmentProductTableByShipmentId(results.id, results.userId)

        //     --after doing shipment, we need to update order fulfilled status if its delivered completely....


        // ----In case of partial acceptance where some shipment - products items are going to return back to supplier
        // ----then we need to make a call to below procedure to add back raw material to supplier raw - stock so that
        // ----they can consume this returned stock to make another new shipment....

        // TODO CALL THE BELOW SP/API 
        //  usp_update_return_shipment_stock(shipmentid, userid);
        // updateShipmentStock(results.id, results.userId)

        const _orderProductQuantity = await shipmentDAO.getSumOfProductQuantityFromOrderProductByOrderId(orderId)
        if (_orderProductQuantity.length == 0) {
            throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCTS FOR THE GIVEN ORDER ID")
        }
        orderProductQuantity = _orderProductQuantity[0].sum
        const _shippedProductQuantity = await shipmentDAO.getSumOfProductQuantityFromShipmentProductByOrderId(orderId)
        if (_shippedProductQuantity.length == 0) {
            throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCTS FOR THE GIVEN ORDER ID")
        }
        shippedProductQuantity = _shippedProductQuantity[0].sum

        if (Math.round(shippedProductQuantity) >= Math.round(orderProductQuantity)) {
            await shipmentDAO.updateOrderStatusToFulfilledFromOrderId(orderId)
        } else {
            // TODO : IMPLEMENT ELSE CONDITION
        }
        // TODO : UNDERSTAND THE FUNCTIONALITY AND NAME THE FUNCTION
        await shipmentDAO.nameThisFunction(orderId)

        return;
    });

}

// TODO : IMPLEMENT THIS SERVICE IN PRODUCTS MODULE BY PASSING COMPANY ID
const getShipmentProducts = async (results) => {
    // TODO : getCompanyTypeIdFromCompanyId PRESENT IN COMPANY DAO WHICH IS TO BE USED HERE
    var companyTypeId
    var companyShortName
    const _companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(results.id)
    if (_companyTypeId.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
    }
    companyTypeId = _companyTypeId[0].company_type_id
    const _companyShortName = await shipmentDAO.getCompanyTypeShortNameFromCompanyId(results.id)
    if (_companyShortName.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
    }
    companyShortName = _companyShortName[0].company_type_shortname

    return await shipmentDAO.getShipmentProducts(results.id, companyTypeId)

}

const getExternalVendorShipmentFromShipmentId = async (result) => {
    return await shipmentDAO.getExternalVendorShipmentFromShipmentId(result.id)
}

const addExternalShipmentProduct = async (result) => {
    const id = await getNextIdToInsert("ext_vendor_shipment_product_id", "ext_vendor_shipment_product")
    result.ext_vendor_shipment_product_id = id
    await shipmentDAO.addExternalShipmentProduct(result)
    return id
}


export default { getNewShipmentCount, getShipmentProducts, addExternalShipmentProduct, getExternalVendorShipmentFromShipmentId, getIncomingShipments, getOutgoingShipments, downloadIncomingShipments, downloadOutgoingShipments, deleteShipmentProductLots, generateForestShipment }