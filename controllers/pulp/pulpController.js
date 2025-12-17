import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import pulpValidator from './pulpValidator.js';
import pulpService from './pulpService.js';
import { COMMON } from '../../helpers/commonStrings.js';

const filePath = fileURLToPath(import.meta.url);

const getPulps = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getPulps`, { filepath: filePath })
    const { action, search, status, pageSize, pageNumber, entityType } = req.query;
    const validationData = await pulpValidator.getPulps.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await pulpService.getPulps(action, validationData?.search, status, pageSize, pageNumber, entityType);
    res.send({
        success: true,
        msg: "sucess",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getPulps`, { filepath: filePath })
}

const createPulp = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createPulp`, { filepath: filePath })
    const validationData = await pulpValidator.createPulp.validateAsync(req.body)
    await pulpService.createPulp(validationData);
    res.send({
        success: true,
        msg: "sucess",
    })
    logger.info(`${LoggerMessages.infoMessages.exited} createPulp`, { filepath: filePath })
}

const updatePulpStatus = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updatePulpStatus`, { filepath: filePath })
    const results = await pulpValidator.updatePulpStatus.validateAsync({ pulpId: req.params.pulpId, isDeleted: req.body.isDeleted });
    await pulpService.updatePulpStatus(results)
    res.send({
        success: true,
        msg: 'Status Updated Sucessfully',
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} updatePulpStatus`, { filepath: filePath })
}

// TO GET PULP FOREST MAPPING LIST IN ADMIN.
const getPulpFibreMappings = async (req, res) => {
    const { action, search, pageSize, pageNumber, status } = req.query;
    const validationData = await pulpValidator.getPulps.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await pulpService.getPulpFibreMappings(action, validationData?.search, status, pageSize, pageNumber);
    res.send({
        success: true,
        msg: "sucess",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getPulpFibreMappings`, { filepath: filePath })
}

const createPulpFibreMapping = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createPulpFibreMapping`, { filepath: filePath })
    const { pulpId, fibreId } = req.params;
    const { startDate } = req.body;
    const validationData = await pulpValidator.createPulpFibreMapping.validateAsync({ pulpId, fibreId, startDate })
    await pulpService.createPulpFibreMapping(validationData);
    res.send({
        success: true,
        msg: COMMON.MAPPING_UPDATED,
    })
    logger.info(`${LoggerMessages.infoMessages.exited} createPulpFibreMapping`, { filepath: filePath })
}

const deletePulpFibreMapping = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deletePulpFibreMapping`, { filepath: filePath })
    const validationData = await pulpValidator.deletePulpFibreMapping.validateAsync(req.params)
    await pulpService.deletePulpFibreMapping(validationData);
    res.send({
        success: true,
        msg: "sucess",
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deletePulpFibreMapping`, { filepath: filePath })
}

export default {
    getPulps,
    createPulp,
    updatePulpStatus,
    getPulpFibreMappings,
    createPulpFibreMapping,
    deletePulpFibreMapping,
}