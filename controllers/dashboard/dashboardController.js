import dashboardValidator from "./dashboardValidator.js";
import dashboardService from './dashboardService.js';
import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url"; 
import { PRODUCTS } from "../../helpers/commonStrings.js";
import BirlaFibreDTOMapper from '../../utils/dtoMapper/BirlaFibreDTOMapper.js';
import dashboardShipmentService from "./dashboardShipmentService.js";
import companyService from "../company/companyService.js";
import CompanyDTOMapper from '../../utils/dtoMapper/CompanyDTOMapper.js';
import dashboardInventoryService from "./dashboardInventoryService.js";

//import NodeCache from 'node-cache';   // default import
//const cache = new NodeCache({ stdTTL: 300 }); // cache entries live for 300 seconds (5 min)

//import CompanyDTOMapper from "../../utils/dtoMapper/CompanyDTOMapper.js";
const filePath = fileURLToPath(import.meta.url);

var errorContext = fileURLToPath(import.meta.url);
const getSentOrdersRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getSentOrdersRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    const companyTypeId = req.user.companyTypeId
    req.query.companyId = companyId
    req.query.companyTypeId = companyTypeId
    
    const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.sendOrdersValidator.validateAsync(req.query)

    //const key = "dashboardSentOrderData";
    //let result = cache.get(key);
     //   if (!result) {
            // Fetch fresh data from DB
            const result = await dashboardService.getSentOrdersRecords(validator);
           // cache.set(key, result);
        //}
    //const result = await dashboardService.getSentOrdersRecords(validator);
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
    const companyTypeId = req.user.companyTypeId
    req.query.companyId = companyId
    req.query.companyTypeId = companyTypeId
    const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.receviedOrdersValidator.validateAsync(req.query)
    //const key = "dashboardReceivedOrderData";
   // let result = cache.get(key);
     //   if (!result) {
            // Fetch fresh data from DB
           const result = await dashboardService.getReceivedOrdersRecords(validator);
       //     cache.set(key, result);
      //  }
   
    //const product = await dashboardService.getReceivedOrdersRecords(validator);
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedOrdersRecords`, { filepath: filePath })
}

const getBirlaFibreNames = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBirlaFibreNames`, { filepath: filePath })
    const companyId = req.user.companyId
   // const result = await productValidator.productIdValidator.validateAsync(req.params)
    const birlaNamesResp = await dashboardService.getBirlaFibreNames();
    const birlaNamesDTO = Object.values(birlaNamesResp).map(birla => new BirlaFibreDTOMapper().map(birla));
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: birlaNamesDTO,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getReceivedOrdersRecords`, { filepath: filePath })
}


const getDispatchedShipmentsRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getDispatchedShipmentsRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    const companyTypeId = req.user.companyTypeId
    req.query.companyId = companyId
    req.query.companyTypeId = companyTypeId
    const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)

   // const key = "dashboardShipmentData";
   // let result = cache.get(key);
    //    if (!result) {
            // Fetch fresh data from DB
           const result = await dashboardShipmentService.getDispatchedShipmentsRecords(validator);
      //      cache.set(key, result);
      //  }
    //const result = await dashboardShipmentService.getDispatchedShipmentsRecords(validator);
   
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getDispatchedShipmentsRecords`, { filepath: filePath })
}
const getReceivedShipmentsRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getReceivedShipmentsRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    const companyTypeId = req.user.companyTypeId
    req.query.companyId = companyId
    req.query.companyTypeId = companyTypeId
    const { fromDate, toDate } = req.query;
    const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)

    //const key = "dashboardReceivedShipmentData";
   // let result = cache.get(key);
     //   if (!result) {
            // Fetch fresh data from DB
         const result = await dashboardShipmentService.getReceivedShipmentsRecords(validator);
      //      cache.set(key, result);
       // }
   // const result = await dashboardShipmentService.getReceivedShipmentsRecords(validator);
    //console.log('res',result)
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

const getstocksLotforCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getstocksLotforCompany`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const { fromDate, toDate } = req.query;
    const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)
    const result = await dashboardService.getstocksLotforCompany(validator);
    //console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getstocksLotforCompany`, { filepath: filePath })
}

const getGeoDashboardData = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getGeoDashboardData`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const { fromDate, toDate, productClassification, blendPercentage, companyType,productType,birlaFibreName } = req.query;
    const validator = await dashboardValidator.geoValidator.validateAsync(req.query)
   // req.query.companyId = companyId
    //const { fromDate, toDate } = req.query;
   // const validator = await dashboardValidator.dispatchedShipmentsValidator.validateAsync(req.query)
    const result = await dashboardService.getCompaniesForGeo(validator);
   // console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getGeoDashboardData`, { filepath: filePath })
}

const getSentOrdersNewRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getSentOrdersRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.sendOrdersValidator.validateAsync(req.query)
    const result = await dashboardService.getSentOrdersNewRecords(validator);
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

const getTracerTestRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTracerTestRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyType = req.user.companyTypeId
    req.query.companyType = companyType
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.tracerTestValidator.validateAsync(req.query)
    const result = await dashboardService.getTracerTestRecords(validator);
   // console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getTracerTestRecords`, { filepath: filePath })
}

const getCompanyTypes = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getCompanyTypes`, {
      errorContext: errorContext,
    });
    const data = await dashboardService.getAllCompanyTypes()
   //  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
    res.send({
      success: true,
      data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited}getCompanyTypes`, {
      errorContext: errorContext,
    });
  }

  const getChildCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getChildCompany`, {
      errorContext: errorContext,
    });
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyChildData = await companyService.getChildCompany({companyId:companyId})
    var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null
   //  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
    res.send({
      success: true,
      data: childCompanyData
    })
    logger.info(`${LoggerMessages.infoMessages.exited}getChildCompany`, {
      errorContext: errorContext,
    });
  }

  const getInventroyRecordsageingWise = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getInventroyRecordsageingWise`, {
      errorContext: errorContext,
    });
      const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyType = req.user.companyTypeId
    req.query.companyType = companyType
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.inventoryValidator.validateAsync(req.query)
   // const companyChildData = await dashboardInventoryService.getInventroyRecordsageingWise(validator)
    const companyChildData = await dashboardInventoryService.getInventroyRecordsageingWise(validator)
    //var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null
   //  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
    res.send({
      success: true,
      data: companyChildData
    })
    logger.info(`${LoggerMessages.infoMessages.exited}getInventroyRecordsageingWise`, {
      errorContext: errorContext,
    });
  }

  const getInventroyRecords= async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getInventroyRecords`, {
      errorContext: errorContext,
    });
      const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyType = req.user.companyTypeId
    req.query.companyType = companyType
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.inventoryValidator.validateAsync(req.query)
    const companyChildData = await dashboardInventoryService.getInventroyRecords(validator)
    
    //var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null
   //  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
    res.send({
      success: true,
      data: companyChildData
    })
    logger.info(`${LoggerMessages.infoMessages.exited}getInventroyRecords`, {
      errorContext: errorContext,
    });
  }

  const getProductType= async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getProductType`, {
      errorContext: errorContext,
    });
     const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyType = req.user.companyTypeId
    req.query.companyType = companyType
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.productTypeValidator.validateAsync(req.query)
    const companyChildData = await dashboardService.getProductType(validator)
    
    //var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null
   //  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
    res.send({
      success: true,
      data: companyChildData
    })
    logger.info(`${LoggerMessages.infoMessages.exited}getProductType`, {
      errorContext: errorContext,
    });
  }



  const getTracerTestLabMarketingRecords = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTracerTestRecords`, { filepath: filePath })
    const companyId = req.user.companyId
    req.query.companyId = companyId
    const companyType = req.user.companyTypeId
    req.query.companyType = companyType

    const userId = req.user.userId
    req.query.userId = userId
    // const { fromDate, toDate, productClassification, blendPercentage, supplierType,supplierName,birlaFibreName } = req.query;
    const validator = await dashboardValidator.tracerTestLabMarketingValidator.validateAsync(req.query)
    const result = await dashboardService.getTracerTestLabMarketingRecords(validator);
   // console.log('res',result)
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: result,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getTracerTestRecords`, { filepath: filePath })
}




export default {
    getSentOrdersRecords,
    getReceivedOrdersRecords,
    getBirlaFibreNames,
    getDispatchedShipmentsRecords,
    getReceivedShipmentsRecords,
    getstocksLotforCompany,
    getGeoDashboardData,
    getSentOrdersNewRecords,
    getTracerTestRecords,
    getCompanyTypes,
    getChildCompany,
    getInventroyRecordsageingWise,
    getInventroyRecords,
    getProductType,
    getTracerTestLabMarketingRecords
}