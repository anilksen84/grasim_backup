import shipmentDAO from './shipmentDAO.js'
import { getStatus } from "../../helpers/commonFunctions.js";
import { APIError } from '../../utils/api-error.js';
import httpStatus from 'http-status'
import uuid from "uuid"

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

    companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(orderCompanyKeyId)
    if (companyTypeId[0].company_type_id == 6) {
        assetId = uuid.v4()
    }
    // TODO :
    // 1)INSERT ORDER IN THE ORDER TABLE
    // await orderDAO.addOrder(new OrderEntity)

    // 1)INSERT ORDER_PRODUCT INFO IN THE ORDER_PRODUCT TABLE
    // await orderDAO.addOrderProduct(new OrderEntity)

    // 1)INSERT ORDER_SHIPMENT IN THE ORDER_SHIPMENT TABLE
    // await orderDAO.addOrderShipment(new OrderEntity)

    await shipmentDAO.updateLinkedStatusOfShipment(results.id, 1)

    return

}



export default { getNewShipmentCount, getIncomingShipments, getOutgoingShipments, downloadIncomingShipments, downloadOutgoingShipments, deleteShipmentProductLots, generateForestShipment }