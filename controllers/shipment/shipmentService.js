import sequelize from "../../config/config.js";
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from "sequelize";
import shipmentDAO from "./shipmentDAO.js";
import apiError, { APIError } from "../../utils/api-error.js";
// import { CONFLICT } from "http-status";
import { shipmentMessage } from "../../utils/Messages.js";
import httpStatus from "http-status";

const getNewShipmentCount = async (value) => {
  return await shipmentDAO.getNewShipmentCount(value);
};

const viewShipment = async (value) => {
    let data ;
   let invoices1 = await shipmentDAO.getShipmentDetailsInvoice();
    // await shipmentDAO.dropTemp()
   let invoices2 =  await shipmentDAO.getShipmentDetailsReceivedInvoice(value);
    const getShipmentDetailsInvoiceAndReceived =  await shipmentDAO.getShipmentDetailsInvoiceAndReceived() 
    // TODO: combine invoices1.receivedInvoiceNumber as ','
    value.shipmentId = getShipmentDetailsInvoiceAndReceived[0].shipment_id
  const OrderIdObj = await shipmentDAO.getShipmentOrderIDShip(value);
  value.orderId = OrderIdObj[0].order_id
  const checkShipmentExist = await shipmentDAO.getShipmentCheckExist(value);
  if (value.orderId != "" && checkShipmentExist[0].count > 0) {
    console.log("main if: ")
    const CheckExistsOrderIdShipTemp = await shipmentDAO.getShipmentCheckExistTemp({orderId:value.orderId});
    if (CheckExistsOrderIdShipTemp > 0) {
        console.log("if: ")
        data = await shipmentDAO.getShipmentIf(value);
      console.log("getShipmentIf: ",value)
    } else {
        console.log("else: ")
        data = await shipmentDAO.getShipmentElseif(value);
    console.log("CheckExistsOrderIdShipTemp",data);
    }
  } else {
    console.log("main else: ")
    data = await shipmentDAO.getShipmentElse(value);
  }
  console.log("data: ",getShipmentDetailsInvoiceAndReceived)
  console.log(data)
 return {shipment:getShipmentDetailsInvoiceAndReceived,product:data}
};

const shipmentRead = async (value) => {
    return await shipmentDAO.shipmentRead(value);
  };
  
  const deleteShipment = async (value) => {
     await shipmentDAO.deleteShipment(value);
     await shipmentDAO.deleteShipmentProducts(value);
     await shipmentDAO.deleteShipmentLots(value);
  };
  const unlinkShipment = async (value) => {
      await shipmentDAO.deleteFromOrderShipment(value);
      await shipmentDAO.deleteFromShipment(value);
      await shipmentDAO.deleteFromShipmentProduct(value);
    const shipmentProductId =  await shipmentDAO.getShipmentProductId(value);
     value.shipmentProductId = shipmentProductId[0].shipment_product_id
      return await shipmentDAO.deleteFromShipmentProductLots(value);
  };

  const linkShipment = async (value) =>{
    const checkExist = await shipmentDAO.CheckExistOrderShipment(value)
    if(checkExist[0].count>0){
        const orderShipmentID = await shipmentDAO.OrderShipmentId(value)  //restoreOrderShipments
        value.orderShipmentId = orderShipmentID[0].order_shipment_id
        await shipmentDAO.restoreOrderShipments(value)
    }
    else{
       const maxValue =  await shipmentDAO.selectMaxValue(value)
       const incrementedVal = maxValue[0].max+1
       value.incrementedOrderShipmentID = incrementedVal
       await shipmentDAO.insertIntoOrderShipments(value)
    }
    if(value.orderShipmentId>0){
        const assetId = await shipmentDAO.selectAssetID(value)
        value.assetId=assetId[0].asset_id
        await shipmentDAO.linkedShipment(value)
        await createShipmentProductLinkedOrder(value)   
        }
  };
  const createShipmentProductLinkedOrder = async(value) =>{
   const checkExist = await shipmentDAO.CheckExistShipmentProduct(value)
   if(checkExist[0].count>0){
    await shipmentDAO.insertIntoShipmentProduct(value)
   }
   return checkExist
  };
  const getShipmentProductLotsByShipmentId = async(value) =>{
    const shipmentProduct = await shipmentDAO.getShipmentProductLotsByShipmentId(value)
    return shipmentProduct
   };
   const getExternalShipmentDetails = async(value) =>{
    const externalShipmentDetails = await shipmentDAO.getExternalShipmentDetails(value)
    return externalShipmentDetails
   };
   const addShipmentProduct = async(value) =>{
    const addShipmentProduct = await shipmentDAO.getShipmentProductIdByProduct(value)
    if(addShipmentProduct[0].shipment_product_id>0){
     throw new APIError(httpStatus.CONFLICT,shipmentMessage.error.productExist);
    }
    else{
        await shipmentDAO.insertIntoShipmentProductShipment(value)
    }
    return addShipmentProduct
   };
   const deleteShipmentProduct = async(value) =>{
    // const ShipmentId = await shipmentDAO.selectShipmentId(value)
    // value.shipmentId = ShipmentId[0].shipment_id selectProductId
    const isReceived = await shipmentDAO.selectIsReceived(value)
    value.isReceived = isReceived[0].is_received
    value.isShipped = isReceived[0].is_shipped
    if(value.isReceived==0 && value.isShipped==0) {
       await shipmentDAO.deleteShipmentProductLots(value)
       const selectProductId = await shipmentDAO.selectProductId(value)
       value.productId=selectProductId[0].product_id
      const orderId =  await shipmentDAO.selectOrderId(value)
       value.orderId=orderId[0].order_id
       await shipmentDAO.insertIntoTempRec(value)
    }
   };
const createExtShipment = async (value) =>{
    const createdDate = await shipmentDAO.selectOrderId(value);
    value.createdDate=createdDate[0].created_date;
    value.modifiedDate=createdDate[0].created_date;
    await shipmentDAO.insertIntoExtShipment(value)
};
const viewExtShipment = async (value)=>{
    return await shipmentDAO.viewExtShipment(value)
};
const createShipment = async (value)=>{
    const isDuplicate = await shipmentDAO.checkDuplicateInvoiceShipment(value)
    console.log("isDuplicate",isDuplicate)
    if(isDuplicate[0].count>0){
        console.log("isDuplicate",isDuplicate[0].count>0)
        throw new APIError(httpStatus.CONFLICT,shipmentMessage.error.invoiceExist);
    }
    else{
       const checkExist =  await shipmentDAO.checkExistCompanyRolesMapping(value)
       if(checkExist[0].count==0){
        value.forestCompanyKeyId = null;
       }
       if(value.forestCompanyKeyId == 0){
        value.forestCompanyKeyId = null;
       }
       if(value.buyerCompanyBuId == 0){
        value.buyerCompanyBuId = null;
       }
       if(value.sellerCompanyBuId == 0){
        value.sellerCompanyBuId = null;
       }
      
       return await shipmentDAO.insertIntoShipment(value)
    }
};
// const viewTxnCertificate = async (value) =>{
//   const createdDate = await shipmentDAO.selectCreatedDate(value);
//    value.createdDate=createdDate[0].created_date;
//   console.log("createdDate",value)
// return  await shipmentDAO.getShipmentsProductByOrderId(value)
// };
export default { getNewShipmentCount,viewShipment,shipmentRead,deleteShipment,unlinkShipment,linkShipment,createShipmentProductLinkedOrder,getShipmentProductLotsByShipmentId
,getExternalShipmentDetails,addShipmentProduct,deleteShipmentProduct,createExtShipment,viewExtShipment,createShipment//,viewTxnCertificate
};