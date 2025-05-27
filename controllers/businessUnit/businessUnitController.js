import businessUnitService from "./businessUnitService.js"
import businessUnitValidator from "./businessUnitValidator.js"
import { fileURLToPath } from "url";
import { LoggerMessages, businessUnitMessage, commonMessage } from "../../utils/Messages.js";
import { logger } from "../../config/logger.js";
import { BUSINESS_UNIT } from "../../helpers/commonStrings.js";
import BusinessUnitDTOMapper from "../../utils/dtoMapper/BusinessUnitDTOMapper.js";
import BusinessUnitEntityMapper from "../../utils/entityMapper/BusinessUnitEntityMapper.js";
const filePath = fileURLToPath(import.meta.url);

var errorContext = fileURLToPath(import.meta.url);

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
    const result = await businessUnitValidator.deleteBusinessUnitByIdValidator.validateAsync({ businessUnitId: req.params.businessUnitId, userId: req.user.userId })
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
        },
        success:true
    });
};

const updateCompanyBusinessUnit = async (req, res) => {
  const result = await businessUnitValidator.updateCompanyBusinessUnitValidator.validateAsync(req.body);
  const businessUnit = new BusinessUnitEntityMapper().map(result, req.user.userId)
  const data = await businessUnitService.updateCompanyBusinessUnitService(businessUnit);
  res.send({
      error: 0,
      msg: BUSINESS_UNIT.UPDATED_SUCCESS_MESSAGE,
      success:true
  });
};

const getAllBusniessUnits = async (req, res, next) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getAllBusniessUnits`, {
      errorContext: errorContext,
    });
    //variable decleration
    var data = "";
    var validatorResult = "";
    var successMessgae = "";
  
    validatorResult =
      await businessUnitValidator.validateForBusinessUnitList.validateAsync(
        req.query
      );
    data = await businessUnitService.getAllBusniessUnitsList(validatorResult); 
    const dataCount = await businessUnitService.getAllBusniessUnitsListCount(validatorResult); 
    const businessUnits = data.map((bu) => new BusinessUnitDTOMapper().map(bu))
    successMessgae = businessUnitMessage.success.businessUnitSuccess;
  
    if (data.length > 0) {
      res.send({
        error: 0,
        message: successMessgae,
        data: businessUnits,
        totalRecords: dataCount,
      });
    } else {
      res.send({
        error: 0,
        message: commonMessage.noRecords,
        data: data,
        totalRecords: dataCount,
      });
    }
    logger.info(`${LoggerMessages.infoMessages.exited}getAllBusniessUnits`, {
      errorContext: errorContext,
    });
  };
  const getBusniessUnitDetailsbyID = async (req, res, next) => {
    logger.info(
      `${LoggerMessages.infoMessages.entered}getBusniessUnitDetailsbyID`,
      {
        errorContext: errorContext,
      }
    );
    //variable decleration
    var data = "";
    var validatorResult = "";
    var successMessgae = "";
  
    validatorResult =
      await businessUnitValidator.validateForBusinessUnitDetails.validateAsync(
        {companyBuId: req.params.id}
      );
    data = await businessUnitService.getBusniessUnitDetailsbyID(validatorResult);
    successMessgae = businessUnitMessage.success.fetchedBusinessUnitDetails;
    
  
    if (data.length > 0) {
      res.send({
        error: 0,
        message: successMessgae,
        data: data,
        totalRecords: data.length,
      });
    } else {
      res.send({
        error: 0,
        message: commonMessage.noRecords,
        data: data,
        totalRecords: data.length,
      });
    }
    logger.info(
      `${LoggerMessages.infoMessages.exited}getBusniessUnitDetailsbyID`,
      {
        errorContext: errorContext,
      }
    );
  };


export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnit,
    createCompanyBusinessUnit,
    getBusniessUnitDetailsbyID,
    getAllBusniessUnits,
    updateCompanyBusinessUnit
}