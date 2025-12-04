import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import forestValidator from './forestValidator.js';
import forestService from './forestService.js';
import { COMMON } from '../../helpers/commonStrings.js';

const filePath = fileURLToPath(import.meta.url);

const getForests = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getForests`, { filepath: filePath })
    const { action, search, status, pageSize, pageNumber } = req.query;
    const validationData = await forestValidator.getForests.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await forestService.getForests(action, validationData?.search, status, pageSize, pageNumber);
    res.send({
        success: true,
        msg: "sucess",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getForests`, { filepath: filePath })
}

const createForest = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createForest`, { filepath: filePath })
    const validationData = await forestValidator.createForest.validateAsync(req.body)
    await forestService.createForest(validationData);
    res.send({
        success: true,
        msg: "sucess",
    })
    logger.info(`${LoggerMessages.infoMessages.exited} createForest`, { filepath: filePath })
}

const updateForestStatus = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateForestStatus`, { filepath: filePath })
    const results = await forestValidator.updateForestStatus.validateAsync({ forestId: req.params.forestId, isDeleted: req.body.isDeleted });
    await forestService.updateForestStatus(results)
    res.send({
        success: true,
        msg: 'deleted',
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} updateForestStatus`, { filepath: filePath })
}

const getForestPulpMappings = async (req, res) => {
    const { action, search, pageSize, pageNumber, status } = req.query;
    const validationData = await forestValidator.getForests.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await forestService.getForestPulpMappings(action, validationData?.search, status, pageSize, pageNumber);
    res.send({
        success: true,
        msg: "success",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getForestPulpMappings`, { filepath: filePath })
}

const createForestPulpMapping = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createForestPulpMapping`, { filepath: filePath })
    const { forestId, pulpId } = req.params;
    const { startDate } = req.body;
    const validationData = await forestValidator.createForestPulpMapping.validateAsync({ forestId, pulpId, startDate })
    await forestService.createForestPulpMapping(validationData);
    res.send({
        success: true,
        msg: COMMON.MAPPING_UPDATED,
    })
    logger.info(`${LoggerMessages.infoMessages.exited} createForestPulpMapping`, { filepath: filePath })
}

const deleteForestPulpMapping = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteForestPulpMapping`, { filepath: filePath })
    const validationData = await forestValidator.deleteForestPulpMapping.validateAsync(req.params)
    await forestService.deleteForestPulpMapping(validationData);
    res.send({
        success: true,
        msg: "success",
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteForestPulpMapping`, { filepath: filePath })
}

export default {
    getForests,
    createForest,
    updateForestStatus,
    getForestPulpMappings,
    createForestPulpMapping,
    deleteForestPulpMapping,
}