import businessUnitService from "./businessUnitService.js"
import businessUnitValidator from "./businessUnitValidator.js"
import { fileURLToPath } from "url";
import { LoggerMessages } from "../../utils/Messages.js";
import { logger } from "../../config/logger.js";
import { BUSINESS_UNIT } from "../../helpers/commonStrings.js";
const filePath = fileURLToPath(import.meta.url);

const getBusinessUnitById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBusinessUnitById`, { filepath: filePath })
    const results = await businessUnitValidator.businessUnitIdValidator.validateAsync({ businessUnitId: req.params.businessUnitId })
    const data = await businessUnitService.getBusinessUnitById(results)
    res.send({
        success: true,
        msg: BUSINESS_UNIT.FETCHED_SUCCESS_MESSAGE,
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBusinessUnitById`, { filepath: filePath })
}

const deleteBusinessUnit = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteBusinessUnit`, { filepath: filePath })
    const result = await businessUnitValidator.deleteBusinessUnitByIdValidator.validateAsync({ businessUnitId: req.params.businessUnitId, userId: req.body.userId })
    await businessUnitService.deleteBusinessUnit(result)
    res.send({
        success: true,
        msg: BUSINESS_UNIT.DELETED_SUCCESS_MESSAGE,
        data: BUSINESS_UNIT.DELETED_SUCCESS_CODE
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteBusinessUnit`, { filepath: filePath })
}



export default {
    getBusinessUnitById,
    deleteBusinessUnit
}