import httpStatus from "http-status";
import auditTrailValidator from "./AuditTrailValidator.js";
import { LoggerMessages } from '../../utils/Messages.js';
import { AUDIT } from "../../helpers/commonStrings.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import AuditTrailService from "./AuditTrailService.js";
import auditDisplayDTOMapper from "../../utils/dtoMapper/AuditDisplayDTOMapper.js";
import orderDTOMapper from "../../utils/dtoMapper/orderDTOMapper.js"
import { query } from "express";
import ShipmentDTOMapper from "../../utils/dtoMapper/ShipmentDTOMapper.js";
const filePath = fileURLToPath(import.meta.url);




const getAuditDisplay = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getAuditDisplay`, { filepath: filePath });
    //const companyId = 0
    if (req?.user?.companyId) {
        if (req.query.assetId) {

            var companyId = await AuditTrailService.getCompanyIdByAssetsId({ assetId: req.query.assetId, companyKeyid: req.user.companyId });

        } else {

            var companyId = req.user.companyId

        }
    } else {
        var companyId = await AuditTrailService.getCompanyIdByAssetsId({ assetId: req.query.assetId, companyKeyid: 0 });
    }
    const results = await auditTrailValidator.auditDisplay.validateAsync({ companyKeyid: companyId });

    const data = await AuditTrailService.getAuditDisplay(results);

    const respData = data.map((result) => new auditDisplayDTOMapper().map(result))
    //send response
    res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAuditDisplay`, { filepath: filePath });
}

const getAuditListing = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getAuditListing`, { filepath: filePath });
    let companyId
    let isAll
    const action = req.query;
    if (action?.companyId) {
        companyId = action.companyId
        if(companyId == 0) {
                isAll = 'Yes'
        }
        
    }
    else {
        companyId = req.user.companyId
        isAll = 'No'
    }
    const results = await auditTrailValidator.auditListing.validateAsync({ companyKeyid: companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber,auditStatus: action.auditStatus, isAll:isAll })

    const [data, totalRecords] = await AuditTrailService.getAuditListing(results);
    const respData = data.map((result) => new orderDTOMapper().map(result))
    //send response
    res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAuditListing`, { filepath: filePath });

}

const updateAuditListing = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateAuditListing`, { filepath: filePath });
    req.body.companyId = req.user.companyId
    req.body.userId = req.user.userId

    const results = await auditTrailValidator.updateAuditListing.validateAsync(req.body)

    const result = await AuditTrailService.updateAuditListing(results);

    //send response
    res.send({
        error: 0,
        msg: AUDIT.UPDATED_SUCCESS_MESSAGE,
        data: true,

    })
    logger.info(`${LoggerMessages.infoMessages.exited} updateAuditListing`, { filepath: filePath });

}

// Controller to get the audit trail data from the blockchain
const getAuditDataFromBlockchain = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getAuditDataFromBlockchain`, { filepath: filePath });
    const { assetId } = req.params;
    const data = await AuditTrailService.getAuditDataFromBlockchain(assetId);
    const respData = data.value.shipment.map((result) => new ShipmentDTOMapper().map(result, result.product))
    //send response
    res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData,
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAuditDataFromBlockchain`, { filepath: filePath });

}


export default {
    getAuditDisplay,
    getAuditListing,
    updateAuditListing,
    getAuditDataFromBlockchain
}