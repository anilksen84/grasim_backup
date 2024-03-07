import httpStatus from "http-status";
import auditTrailValidator from "./AuditTrailValidator.js";
 import { LoggerMessages } from '../../utils/Messages.js';
 import { AUDIT } from "../../helpers/commonStrings.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import AuditTrailService from "./AuditTrailService.js";
import auditDisplayDTOMapper from "../../utils/dtoMapper/AuditDisplayDTOMapper.js";
import orderDTOMapper from "../../utils/dtoMapper/orderDTOMapper.js"
const filePath = fileURLToPath(import.meta.url);




const getAuditDisplay = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAuditDisplay`, { filepath: filePath }); 
    const companyId = req.user.companyId
    const results = await auditTrailValidator.auditDisplay.validateAsync({companyKeyid:companyId});

    const data = await AuditTrailService.getAuditDisplay(results);

    const respData = data.map((result)=> new auditDisplayDTOMapper().map(result))
     //send response
     res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAuditDisplay`, { filepath: filePath });
}

const getAuditListing = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAuditListing`, { filepath: filePath }); 
    const companyId = req.user.companyId
    const action = req.query;
    
    const results = await auditTrailValidator.auditListing.validateAsync({companyKeyid:companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber})
    
    const [data,totalRecords] = await AuditTrailService.getAuditListing(results);
    const respData = data.map((result)=> new orderDTOMapper().map(result))
     //send response
     res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData,
        totalRecords:totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAuditListing`, { filepath: filePath });

}

export default {
    getAuditDisplay,
    getAuditListing
}