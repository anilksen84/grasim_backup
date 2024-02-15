import businessUnitService from "./businessUnitService.js"
import businessUnitValidator from "./businessUnitValidator.js"
import { fileURLToPath } from "url";
import { LoggerMessages } from "../../utils/Messages.js";
import { logger } from "../../config/logger.js";
import { BUSINESS_UNIT } from "../../helpers/commonStrings.js";
import BusinessUnitDTOMapper from "../../utils/dtoMapper/BusinessUnitDTOMapper.js";
import BusinessUnitEntityMapper from "../../utils/entityMapper/BusinessUnitEntityMapper.js";
const filePath = fileURLToPath(import.meta.url);

const getBusinessUnitById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBusinessUnitById`, { filepath: filePath })
    const results = await businessUnitValidator.businessUnitIdValidator.validateAsync({ businessUnitId: req.params.businessUnitId })
    const data = await businessUnitService.getBusinessUnitById(results)
    const businessUnits = data.map((bu) => new BusinessUnitDTOMapper().map(bu))
    res.send({
        success: true,
        msg: BUSINESS_UNIT.FETCHED_SUCCESS_MESSAGE,
        data: businessUnits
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
        data: result.businessUnitId
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteBusinessUnit`, { filepath: filePath })
}

const getBusinessUnit = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBusinessUnit`, { filepath: filePath })
    let companyId = req.user.companyId
    if (req.query.companyId != undefined) {
        companyId = req.query.companyId
    }
    const result = await businessUnitValidator.companyIdValidator.validateAsync({
        companyId: companyId
    })

    const data = await businessUnitService.getBusinessUnitByCompanyId(result)
    const businessUnits = data.map((bu) => new BusinessUnitDTOMapper().map(bu))
    res.send({
        success: true,
        msg: BUSINESS_UNIT.FETCHED_SUCCESS_MESSAGE,
        data: businessUnits
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBusinessUnit`, { filepath: filePath })
}

const createCompanyBusinessUnit = async (req, res) => {
    const result = await businessUnitValidator.createCompanyBusinessUnitValidator.validateAsync(req.body);
    const businessUnit = new BusinessUnitEntityMapper().map(result, req.user.userId)
    const data = await businessUnitService.createCompanyBusinessUnitService(businessUnit);
    res.send({
        error: 0,
        msg: BUSINESS_UNIT.INSERTED_SUCCESS_MESSAGE,
        data: {
            id: data
        }
    });
};




export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnit,
    createCompanyBusinessUnit,
}