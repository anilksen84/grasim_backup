import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import apiError from "../../utils/api-error.js";
import httpStatus from "http-status";
import adminReportService from "./adminReportService.js"
import {
  LoggerMessages,
  commonMessage,
  tracerTestMessage,
} from "../../utils/Messages.js";
import { query } from "express";
const filePath = fileURLToPath(import.meta.url);




const getAdminReport = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAdminReport`, { filepath: filePath }); 
    //const companyId = 0
  
    const data = await adminReportService.getAdminReport();   
     //send response
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAdminReport`, { filepath: filePath });
}

const getAdminUserData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAdminUserData`, { filepath: filePath }); 
    //const companyId = 0
  
    const data = await adminReportService.getAdminUserData();   
     //send response
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAdminUserData`, { filepath: filePath });
}

const getAdminProductData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAdminProductData`, { filepath: filePath }); 
    //const companyId = 0
  
    const data = await adminReportService.getAdminProductData();   
     //send response
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAdminProductData`, { filepath: filePath });
}

const getAllStockProductData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getAllStockProductData`, { filepath: filePath }); 
    //const companyId = 0
  
    const data = await adminReportService.getAllStockProductData();   
     //send response
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getAllStockProductData`, { filepath: filePath });
}


const getOrderShipmentData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getOrderShipmentData`, { filepath: filePath }); 
    //const companyId = 0
  
    const data = await adminReportService.getOrderShipmentData();   
     //send response
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getOrderShipmentData`, { filepath: filePath });
}

// Controller to get the order data in the Admin Reports
const getOrderData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getOrderData`, { filepath: filePath }); 
  
    const data = await adminReportService.getOrderData();   
    console.log('Data from orders is', data)
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getOrderData`, { filepath: filePath });
}

// Controller to get the Product master data in the Admin Reports
const getProductMasterData = async(req,res)=>{
    logger.info(`${LoggerMessages.infoMessages.entered} getProductMasterData`, { filepath: filePath }); 
  
    const data = await adminReportService.getProductMasterData();   
    console.log('Data from orders is', data)
     res.send({
        error: 0,
        msg: 'Reports Fetched',
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getProductMasterData`, { filepath: filePath });
}


export default {
    getAdminReport,
    getAdminUserData,
    getAdminProductData,
    getAllStockProductData,
    getOrderShipmentData,
    getOrderData,
    getProductMasterData
    
}