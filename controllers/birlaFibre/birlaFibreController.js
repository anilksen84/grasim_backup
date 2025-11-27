import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import birlaFibreValidator from './birlaFibreValidator.js';
import birlaFibreService from './birlaFibreService.js';

const filePath = fileURLToPath(import.meta.url);

const getBirlaFibres = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBirlaFibres`, { filepath: filePath })
    const { action, search, pageSize, pageNumber, status } = req.query;
    await birlaFibreValidator.getBirlaFibres.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await birlaFibreService.getBirlaFibres(action, search, status, pageSize, pageNumber);
    res.send({
        success: true,
        msg: "sucess",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBirlaFibres`, { filepath: filePath })
}

const createBirlaFibre = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createBirlaFibre`, { filepath: filePath })
    const validationData = await birlaFibreValidator.createBirlaFibre.validateAsync(req.body)
    await birlaFibreService.createBirlaFibre(validationData);
    res.send({
        success: true,
        msg: "sucess",
    })
    logger.info(`${LoggerMessages.infoMessages.exited} createBirlaFibre`, { filepath: filePath })
}

const updateBirlaFibreStatus = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateBirlaFibreStatus`, { filepath: filePath })
    const results = await birlaFibreValidator.updateBirlaFibreStatus.validateAsync({ id: req.params.id, isDeleted: req.body.isDeleted });
    await birlaFibreService.updateBirlaFibreStatus(results)
    res.send({
        success: true,
        msg: 'Status Updated Sucessfully',
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} updateBirlaFibreStatus`, { filepath: filePath })
}

// TO GET FIBRE PULP MAPPING LIST IN ADMIN.
const getFibrePulpMappings = async (req, res) => {
    const { action, search, pageSize, pageNumber, status } = req.query;
    await birlaFibreValidator.getBirlaFibres.validateAsync({ search, pageSize, pageNumber });
    const [data, totalRecords] = await birlaFibreService.getFibrePulpMappings(action, search, status, pageSize, pageNumber);
    res.send({
        success: true,
        msg: "sucess",
        data: data,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getFibrePulpMappings`, { filepath: filePath })
}

export default {
    getBirlaFibres,
    createBirlaFibre,
    updateBirlaFibreStatus,
    getFibrePulpMappings,
}