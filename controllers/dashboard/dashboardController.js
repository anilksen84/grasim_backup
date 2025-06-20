import dashboardValidator from "./dashboardValidator.js";
import dashboardService from './dashboardService.js';
import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url"; import { PRODUCTS } from "../../helpers/commonStrings.js";
;
const filePath = fileURLToPath(import.meta.url);


const getSentOrdersRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getSentOrdersRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.sendOrdersValidator.validateAsync(req.query)
    const result = await dashboardService.getSentOrdersRecords(validator);
   // console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getSentOrdersRecords`, { filepath: filePath })
}

const getReceivedOrdersRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getReceivedOrdersRecords`, { filepath: filePath })
    const companyId = req.user.companyId
   // const result = await productValidator.productIdValidator.validateAsync(req.params)
    const product = await dashboardService.getReceivedOrdersRecords({companyId: companyId});
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: product,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedOrdersRecords`, { filepath: filePath })
}

const getBirlaFibreNames = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBirlaFibreNames`, { filepath: filePath })
    const companyId = req.user.companyId
   // const result = await productValidator.productIdValidator.validateAsync(req.params)
    const product = await dashboardService.getBirlaFibreNames();
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: product,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedOrdersRecords`, { filepath: filePath })
}


const getDispatchedShipmentsRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getDispatchedShipmentsRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const { fromDate, toDate } = req.query;
    const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)
    const result = await dashboardService.getDispatchedShipmentsRecords(validator);
    console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedShipmentsRecords`, { filepath: filePath })
}
const getReceivedShipmentsRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getReceivedShipmentsRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const { fromDate, toDate } = req.query;
    const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)
    const result = await dashboardService.getReceivedShipmentsRecords(validator);
    console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedShipmentsRecords`, { filepath: filePath })
}

export default {
    getSentOrdersRecords,
    getReceivedOrdersRecords,
    getBirlaFibreNames,
    getDispatchedShipmentsRecords,
    getReceivedShipmentsRecords
}