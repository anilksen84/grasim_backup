import sequelize from "../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import shipmentDAO from './shipmentDAO.js'
import { getStatus } from "../../helpers/commonFunctions.js";
import { logger } from "../../config/logger.js";

const getNewShipmentCount = async (value) => {
    return await shipmentDAO.getNewShipmentCount(value);
}

const downloadIncomingShipments = async (id, search_text, shipment_status) => {
    if (search_text == '') {
        search_text = null
    }
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(id)
    const _ids = [];
    _ids.push(id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.downloadIncomingShipments(_ids[i], search_text)
        res.push(...temp)
    }
    console.log(res.length)
    return res.filter((shipment) => getStatus(shipment.status, shipment_status))
}

const getIncomingShipments = async (id, search_text, from_date, to_date, page_size, page_number, shipment_status) => {
    if (search_text == '') {
        search_text = null
    }
    if (from_date == '') {
        from_date = null
    }
    if (to_date == '') {
        to_date = null
    }
    const recordEndCount = page_number * page_size;
    const recordStartCount = recordEndCount - page_size;
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(id)
    const _ids = [];
    _ids.push(id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.getIncomingShipments(_ids[i], search_text, from_date, to_date, page_size, recordStartCount)
        res.push(...temp)
    }
    return res.slice(page_number - 1, page_size).filter(shipment => getStatus(shipment.status, shipment_status))
}

const getOutgoingShipments = async (id, search_text, from_date, to_date, page_size, page_number, shipment_status) => {
    if (search_text == '') {
        search_text = null
    }
    if (from_date == '') {
        from_date = null
    }
    if (to_date == '') {
        to_date = null
    }
    const recordEndCount = page_number * page_size;
    const recordStartCount = recordEndCount - page_size;
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(id)
    const _ids = [];
    _ids.push(id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.getOutgoingShipments(_ids[i], search_text, from_date, to_date, page_size, recordStartCount)
        res.push(...temp)
    }
    return res.slice(page_number - 1, page_size).filter(shipment => getStatus(shipment.status, shipment_status))
}

const downloadOutgoingShipments = async (id, search_text, shipment_status) => {
    if (search_text == '') {
        search_text = null
    }
    const parentCompanyId = await shipmentDAO.getParentCompanyIdFromChildCompanyId(id)
    const _ids = [];
    _ids.push(id)
    const res = []
    if (parentCompanyId.length != 0) {
        for (var i = 0; i < parentCompanyId.length; i++) {
            _ids.push(parentCompanyId[i].company_key_id)
        }
    }
    for (var i = 0; i < _ids.length; i++) {
        const temp = await shipmentDAO.downloadOutgoingShipments(_ids[i], search_text)
        res.push(...temp)
    }
    console.log(res.length)
    return res.filter((shipment) => getStatus(shipment.status, shipment_status))
}



export default { getNewShipmentCount, getIncomingShipments, getOutgoingShipments, downloadIncomingShipments, downloadOutgoingShipments }