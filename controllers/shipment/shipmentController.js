import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js"; 
import { fileURLToPath } from "url";
import shipmentServices from './shipmentService.js'
import {SHIPMENTS} from '../../helpers/commonStrings.js'
import shipmentValidator from "./shipmentValidator.js";
var filePath = fileURLToPath(import.meta.url);

const getShipments = async (req, res) => {
  const action = req.query;
    logger.info(`${LoggerMessages.infoMessages.entered} getShipments`,{filepath: filePath})
    if(action.type==SHIPMENTS.COUNT){
      const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.query);
      const result = await shipmentServices.getNewShipmentCount(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "New Shipment extracted successfully",
        data: result,
      });
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getShipments`,{filepath: filePath})
  };

  const viewShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} viewShipment`,{filepath: filePath})
    // const shipmentId = req.params.id;
    // const action = req.query; // TODO in query
    // const type = req.query;   // TODO: in query 
    if (req.body.type==SHIPMENTS.PRODUCTLOTS) // TODO in query
    {
        const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId:req.params.id});
         const result = await shipmentServices.getShipmentProductLotsByShipmentId(validationData);
         res.status(httpStatus.OK).send({
           error: 0,
           msg: "Shipment details successfully",
           data: result,
         });
    }
    // else if()
    else if (req.body.type==SHIPMENTS.EXTERNALSHIPMENT){
        const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId:req.params.id});
         const result = await shipmentServices.getExternalShipmentDetails(validationData);
         res.status(httpStatus.OK).send({
           error: 0,
           msg: "External Shipment successfully",
           data: result,
         });
    }
    else {
        const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId:req.params.id});
        const result = await shipmentServices.viewShipment(validationData);
        console.log("results",result)
        res.status(httpStatus.OK).send({
          error: 0,
          msg: "Shipment details extracted successfully",
          data: result,
        });
    }
     
    logger.info(`${LoggerMessages.infoMessages.exited} viewShipment`,{filepath: filePath})
  };

  const shipmentRead = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentRead`,{filepath: filePath})
    if (req.body.action==SHIPMENTS.LINK)
    {
        const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync(req.body);
         const result = await shipmentServices.linkShipment(validationData);
         res.status(httpStatus.OK).send({
           error: 0,
           msg: "Shipment linked successfully",
           data: result,
         });
    }
    else if(req.body.action==SHIPMENTS.UNLINK){
        const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync(req.body);
         const result = await shipmentServices.unlinkShipment(validationData);
         res.status(httpStatus.OK).send({
           error: 0,
           msg: "Shipment unlinked successfully",
           data: result,
         });
    }
    else
    {
        const validationData = await shipmentValidator.shipmentRead.validateAsync(req.body);
         const result = await shipmentServices.shipmentRead(validationData);
         res.status(httpStatus.OK).send({
           error: 0,
           msg: "Shipment status marked read",
           data: result,
         });
    }
    
    logger.info(`${LoggerMessages.infoMessages.exited} shipmentRead`,{filepath: filePath})
  };

  const deleteShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteShipment`,{filepath: filePath})
    // const shipmentId = req.params.id;
     const validationData = await shipmentValidator.deleteShipment.validateAsync(req.body);
      const result = await shipmentServices.deleteShipment(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment deleted successfully",
        data: result,
      });
    logger.info(`${LoggerMessages.infoMessages.exited} deleteShipment`,{filepath: filePath})
  };
  const addShipmentProduct = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProduct`,{filepath: filePath})
    const shipmentId = req.params.id
    const {productLotNumber,productId,productDescription,productQty,productUom,blendPercentage,userId}= req.body
     const validationData = await shipmentValidator.addShipmentProduct.validateAsync({shipmentId,productLotNumber,productId,productDescription,productQty,productUom,blendPercentage,userId});
      const result = await shipmentServices.addShipmentProduct(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment product added successfully",
        data: result,
      });
    logger.info(`${LoggerMessages.infoMessages.exited} addShipmentProduct`,{filepath: filePath})
  };
  const deleteShipmentProduct = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentProduct`,{filepath: filePath})
    const shipmentId = req.params.id;
    const shipmentProductId = req.params.productid
    console.log("req.params",req.params)
    const {userId}= req.body
    console.log("shipmentProductId",shipmentId)
    console.log("userId",userId)
     const validationData = await shipmentValidator.deleteShipmentProduct.validateAsync({shipmentId,shipmentProductId,userId});
      const result = await shipmentServices.deleteShipmentProduct(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Product deleted successfully",
        data: result,
      });
    logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentProduct`,{filepath: filePath})
  };
const createExtShipment = async (req,res) =>{
    logger.info(`${LoggerMessages.infoMessages.entered} createExtShipment`,{filePath:filePath})
    const {shipmentId,invoiceNumber,invoiceDate,orderNumber,shipmentTransportMode,shipmentDescription,buyerCompanyKeyId,sellerCompanyKeyId,sellerCompanyTypeName,shipmentDate,userId} = req.body;
    const validationData = await shipmentValidator.createExtShipment.validateAsync({shipmentId,invoiceNumber,invoiceDate,orderNumber,shipmentTransportMode,shipmentDescription,buyerCompanyKeyId,sellerCompanyKeyId,sellerCompanyTypeName,shipmentDate,userId
    });
    const result = await shipmentServices.createExtShipment(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: "External Shipment created successfully",
        data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} createExtShipment`,{filePath:filePath})
};
const viewExtShipment = async (req,res) =>{
    logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, {filePath:filePath})
    const shipmentProductId = req.params.productId;
    console.log("shipmentProductId",shipmentProductId)
    const validationData = await shipmentValidator.viewExtShipment.validateAsync({shipmentProductId});
    const result = await shipmentServices.viewExtShipment(validationData)
    res.status(httpStatus.OK).send({
        error:0,
        msg:"successfully the details for external shipment",
        data:result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, {filePath:filePath})
}
const createShipment = async (req,res) =>{
    logger.info(`${LoggerMessages.infoMessages.entered} createShipment`, {filePath:filePath})
   // const shipmentProductId = req.params.productId;
   console.log("shipmentProductId",req.body)
    const {invoiceNumber,invoiceDate,shipmentTransportMode,shipmentDescription,buyerCompanyKeyId
        ,sellerCompanyKeyId,sellerCompanyTypeName,buyerCompanyBuId,sellerCompanyBuId,forestCompanyKeyId,userId} = req.body
    const validationData = await shipmentValidator.createShipment.validateAsync({invoiceNumber,invoiceDate,shipmentTransportMode,shipmentDescription,buyerCompanyKeyId
    ,sellerCompanyKeyId,sellerCompanyTypeName,buyerCompanyBuId,sellerCompanyBuId,forestCompanyKeyId,userId});
    const result = await shipmentServices.createShipment(validationData)
    res.status(httpStatus.OK).send({
        error:0,
        msg:"Shipment created successfully",
        data:result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} createShipment`, {filePath:filePath})
}
// const viewTxnCertificate = async (req,res) =>{
//   logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, {filePath:filePath})
//   const shipmentId = req.params.id;
//   console.log("shipmentId",shipmentId)
//   const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId});
//   const result = await shipmentServices.viewTxnCertificate(validationData)
//   res.status(httpStatus.OK).send({
//       error:0,
//       msg:"successfully the details for external shipment",
//       data:result,
//   });
//   logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, {filePath:filePath})
// }
export default {getShipments,viewShipment,shipmentRead,deleteShipment,addShipmentProduct,deleteShipmentProduct,createExtShipment,
    viewExtShipment,createShipment//,viewTxnCertificate
  };