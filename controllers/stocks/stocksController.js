import httpStatus from "http-status";
import stocksValidator from "./stocksValidator.js";
import stocksService from "./stocksService.js";
// import { USERS } from "../../helpers/commonStrings.js";
import { LoggerMessages, getAllstocksLotsforCompanymessages, getStocklotByidMessages, getStocklotsMessages } from '../../utils/Messages.js';
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import stockLotsDTOMapper from "../../utils/dtoMapper/StockLotsDTOMapper.js";
const filePath = fileURLToPath(import.meta.url);


const getAllstocksLotsforCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getAllstocksLotsforCompany`, { filepath: filePath });

    const companyId = req.user.companyId
    const results = await stocksValidator.getAllstocksLotsforCompanyvalidator.validateAsync({ companyKeyid: companyId })
    const data = await stocksService.getAllstocksLotsforCompany(results);
    const stocks = data.map((stock) => new stockLotsDTOMapper().map(stock))
    //setting success message
    var successMessage = getAllstocksLotsforCompanymessages.success.fetchData;
    //send response
    res.send({
        error: 0,
        msg: successMessage,
        data: stocks
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAllstocksLotsforCompany`, { filepath: filePath });
}

const getStocklotByid = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getStocklotByid`, { filepath: filePath });
    const results = await stocksValidator.getStocklotByidValidator.validateAsync(req.params);
    const data = await stocksService.getStocklotByid(results);
    const stocks = data.map((stock) => new stockLotsDTOMapper().map(stock))


    //setting success message
    var successMessage = getStocklotByidMessages.success.fetchData;
    //send response
    res.send({
        error: 0,
        msg: successMessage,
        data: stocks
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getStocklotByid`, { filepath: filePath });
}

const getStocklots = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getStocklots`, { filepath: filePath });
    const companyId = req.user.companyId
    const action = req.query;

    const results = await stocksValidator.getStocklotsValidator.validateAsync({ companyKeyid: companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber,birlaProduct:action.birlaProduct,productType:action.productType,blendPercent:action.blendPercent })

    const data = await stocksService.getStocklots(results);
    console.log("data data data data", data)

    const totalCount = await stocksService.getStocklotsCount(results);

    const stocks = data.map((stock) => new stockLotsDTOMapper().map(stock))

    // stocks.push({totalRecords:totalCount}) 

    //setting success message
    var successMessage = getStocklotsMessages.success.fetchData;
    //send response
    res.send({
        error: 0,
        msg: successMessage,
        data: stocks,
        totalRecords: totalCount
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getStocklots`, { filepath: filePath });

}

// TO GET ALL THE PERMISSIBLE STOCKS BASIS SHIPPED PRODUCT COUNT VALUE, BLEND PERCENTAGE AND PROCESS SELECTED.
const getStockLotsByShipmentProductId = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getStockLotsByShipmentProductId`, { filepath: filePath });
    const { companyId, companyTypeId } = req.user
    const action = req.query;
    const shipmentProductId = req.params.shipmentProductId;
    let data, totalCount;

    const results = await stocksValidator.getStockLotsByShipmentProductId.validateAsync({ companyKeyid: companyId, shipmentProductId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, blendPercentage: action.blendPercentage, attachedStockUom: action.attachedStockUom })

    // IF BLOCK WILL BE EXECUTED WHEN THE SELLER IS TRADER OR BH. IN THIS CASE NEED TO FETCH THE STOCK OF SAME PRODUCT TYPE AS OF SHIPPED PRODUCT.
    if (companyTypeId === 7 || companyTypeId === 8) {
        data = await stocksService.getStockLotsForTradersAndBuyingHouse(results);
        totalCount = await stocksService.getStockLotsForTradersAndBuyingHouseCount(results);
    } else {
        [data, totalCount] = await stocksService.getStockLotsByShipmentProductId(results);
        // totalCount = await stocksService.getStockLotsByShipmentProductIdCount(results);
    }

    const stocks = data.map((stock) => new stockLotsDTOMapper().map(stock))
    console.log("STOCK DATA IS ", data)
    var successMessage = getStocklotsMessages.success.fetchData;
    //send response
    res.send({
        error: 0,
        msg: successMessage,
        data: stocks,
        totalRecords: totalCount
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getStocklots`, { filepath: filePath });

}

export default {
    getStocklotByid,
    getAllstocksLotsforCompany,
    getStocklots,
    getStockLotsByShipmentProductId
}