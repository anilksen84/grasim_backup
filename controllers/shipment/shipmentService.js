import sequelize from "../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import shipmentDAO from './shipmentDAO.js';
import {SHIPMENT} from "../../helpers/commonStrings.js"


const getNewShipmentCount = async (value) => {

   return await shipmentDAO.getNewShipmentCount(value);
   
}

const rejectShipmentDocumentServices = async (shipmentDocumentId, rejectRemarks, userId) => {
    
    return await shipmentDAO.updateShipmentDocument({shipmentDocumentId, rejectRemarks, userId});
    
 }
 
 const updateShipmentProductServices = async (shipmentId, shipmentProductId, productId, productLotNumber, productDescription, productQty, productUom, blendPercentage, userId) => {

    // Avoid duplicate data entry by validating, if same product is already added for same shipment 

    const checkExist = await shipmentDAO.checkShipmentProductDublicate({shipmentId, shipmentProductId, productId})
    
    if(checkExist > 0) {
        // this means that this product id is already mapped and added with shipment id 
        // so we need to return duplicate indicator 
        return  0;

    }else{

        // otherwise update product details in shipment product table

         await shipmentDAO.updateShipmentProduct({productLotNumber, productId, productDescription, productQty, productUom, blendPercentage, userId, shipmentProductId});

       return  1;

    }  

 }

const updateShipmentServices = async (shipmentId, invoiceNumber, invoiceDate, shipmentTransportMode, shipmentDescription, buyerCompanykeyId, sellerCompanykeyId, buyerCompanybuId, sellerCompanybuId,forestKeyId, userId) => {

        //find that company is having Pulp role or NOT 
    
        const checkExist = await shipmentDAO.checkCompanyPulp({sellerCompanykeyId})
        console.log('test',checkExist);
        if(checkExist === 0) {
            // forest company id is realted to ONLY Pulp and for the companies with role other than Pulp 
            // forest company id would be NULL 
            forestKeyId = NULL;
    
        }
        if(forestKeyId == ''){
             forestKeyId = null;
        }

        if(buyerCompanybuId == ''){
            buyerCompanybuId = null;
        }
        if(sellerCompanybuId == ''){
            sellerCompanybuId = null;
        }

    
            // otherwise update shipment details in shipment table
    
             await shipmentDAO.updateShipment({invoiceNumber, invoiceDate, shipmentTransportMode, shipmentDescription, sellerCompanykeyId, buyerCompanykeyId,sellerCompanybuId,buyerCompanybuId, forestKeyId, userId, shipmentId});
    
           return  1;        
     
       
    }

    const cancelShipmentServices = async (shipmentId, cancelReason, userId) => {

       // delete shipment from shipment table

        const checkExist = await shipmentDAO.cancelShipment({cancelReason,userId, shipmentId})
        
        if(checkExist == 1) {
            // if shipment is shipped and cancelled then we need to add back stock to supplier raw stock
            // for making further shipment

           const isShipmentPlaced = await shipmentDAO.getShipmentPlacedVal({shipmentId})

           const shipmentOrderId = await shipmentDAO.getShipmentOrderId({shipmentId})

                if(isShipmentPlaced == 1){

                    await shipmentDAO.dropTempTableStockCheck()
                    
                    await shipmentDAO.createTempTableforUpdateStock({shipmentId})

                    const data = await shipmentDAO.checkStockLotsCount()

                        if(data.length > 1){

                            const isUpdated = await shipmentDAO.updateStockFirst({shipmentId})

                            if(isUpdated == 1) {
                                await shipmentDAO.updateOrderStatus({userId,shipmentOrderId})
                            }

                        }else{

                            const consumeProductQty = await shipmentDAO.getConsumeProductQty({shipmentId})
                            
                            const isUpdated = await shipmentDAO.updateStockSecond({consumeProductQty,shipmentId})

                                if(isUpdated == 1) {
                                    await shipmentDAO.updateOrderStatus({userId,shipmentOrderId})
                                }
                                
                            
                        }                    
                }

     }
         
           return  1;    
            
    }

    const rejectShipmentServices = async (shipmentId, cancelReason, userId) => {

        // delete shipment from shipment table
 
         const checkExist = await shipmentDAO.rejectShipment({cancelReason,userId, shipmentId})
         
         if(checkExist == 1) {
             // if shipment is shipped and cancelled then we need to add back stock to supplier raw stock
             // for making further shipment
 
            const isShipmentPlaced = await shipmentDAO.getShipmentPlacedVal({shipmentId})
 
            const shipmentOrderId = await shipmentDAO.getShipmentOrderId({shipmentId})
 
                 if(isShipmentPlaced == 1){
 
                    // await shipmentDAO.dropTempTableStockCheck()
                     
                   //  await shipmentDAO.createTempTableforUpdateStock({shipmentId})
 
                     const checkExist2 = await shipmentDAO.checkStockLotsCount({shipmentId})
 
                         if(checkExist2 > 1){ 
 
                             const isUpdated = await shipmentDAO.updateStockFirst({shipmentId})
 
                             if(isUpdated == 1) {
                                 await shipmentDAO.updateOrderStatus({userId,shipmentOrderId})
                             }
 
                         }else{
 
                             const consumeProductQty = await shipmentDAO.getConsumeProductQty({shipmentId})
                             
                             const isUpdated = await shipmentDAO.updateStockSecond({consumeProductQty,shipmentId})
 
                                 if(isUpdated == 1) {
                                     await shipmentDAO.updateOrderStatus({userId,shipmentOrderId})
                                 }
                                 
                             
                         }                    
                 }
 
      }

      return 1;
    } 

    const placeShipmentServices = async (shipmentId, userId) => {

        var b_result = 0;
    
        const checkExist = await shipmentDAO.extVendorShipmentCount({shipmentId})
        
        if(checkExist > 0) {
            
            const checkExist2 = await shipmentDAO.extVendorShipmentProductCount({shipmentId})

                if(checkExist2 < 1) {

                    var b_result = 2;
                }
    
        }

        if(b_result == 0) {
    
            // update shipment flag ans shipment date against shipment id
    
            const updateStatus = await shipmentDAO.updateShipmentStatus({userId, shipmentId});
    
                if(updateStatus == 1){

                    await shipmentDAO.dropTempTableStockCheck()
                
                    await shipmentDAO.createTempTableforUpdateStock({shipmentId})

                        const checkExist2 = await shipmentDAO.getCountFromStockTemp()

                            if(checkExist2 > 1){

                                const result = await shipmentDAO.updateAddStockPlace({shipmentId})

                                    if(result == 1){
                                        return 1;
                                    }

                            }else{

                                const consumeProductQty = await shipmentDAO.getConsumeProductQty({shipmentId})
                            
                               const result = await shipmentDAO.updateAddStockPlaceSecond({consumeProductQty,shipmentId})

                                    if(result == 1) {
                                            return 1;
                                    }
                            }

                }
                           
        }  
    
     }

    const addShipmentProductLotsServices = async (shipmentProductId, companyKeyId, stockLotId, consumeProductQty, userId) => {
    
        //get stock product id from stock lot id
        const stockLotProductId = await shipmentDAO.getStockLotProductId({stockLotId})

        //check if same product lot is already added for shipment product id

        const checkExist = await shipmentDAO.getCountStockLotProduct({shipmentProductId,stockLotId,stockLotProductId})
        
        if(checkExist > 0) {
            //if its already exist then just update consume product qty

            const shipmentProductLotId = await shipmentDAO.getshipmentProductLotId({shipmentProductId,stockLotId,stockLotProductId})

                if(shipmentProductLotId > 0) {
                    const isUpdated = await shipmentDAO.updateConsumeProductQty({consumeProductQty,shipmentProductLotId})

                        if(isUpdated == 1) {
                            return shipmentProductLotId;
                        }
                }                    
    
        }else{
    
            // else create a new record in shipment product lot table
    
             await shipmentDAO.insertShipmentProductLots({shipmentProductId,stockLotId,consumeProductQty,userId});
    
           return  1;
    
        }  
    
     }
    
    const deleteExtVendorShipmentServices = async (value) => {
    
        //delete Ext vandor shipment from Ext shipment table
        const isDeleted = await shipmentDAO.deleteExtVendorShipment(value)
        console.log(isDeleted);
        if(isDeleted == 1) {
            //delete shipment products from shipment product tabley

            const isDeletedProduct = await shipmentDAO.deleteExtVendorShipment(value)

                if(isDeletedProduct == 1) {                    
                        
                            return 1;
                }else{
                    return 0;

                }
        }                    
    
       
     }

    const deleteExtVendorShipmentProductServices = async (value) => {
    
        //delete Ext vandor shipment from Ext shipment table
        const isDeleted = await shipmentDAO.deleteExtVendorShipmentProductFromExt(value)
        console.log(isDeleted);
        if(isDeleted == 1) {
                              
            return 1;

        }else{
            return 0;

        }

    }    
    
    const validateStockServices = async (value) => {
    console.log(value)
        await shipmentDAO.dropTempTableShipmentConsumeStockQty()

        await shipmentDAO.createTempTableShipmentConsumeStockQty(value)

        const checkExist = await shipmentDAO.getCountShipmentConsumeStock()
        
        if(checkExist > 0) {
                              
            return 1;

        }else{
            return 0;

        }

    }  
    
    const getShipmentProductIdServices = async (value) => {
                        
            const checkExist = await shipmentDAO.getShipmentProductId(value)
            
            return checkExist;
    }  
   
    const getShipmentProductIdCsvServices = async (value) => {
                        
        const checkExist = await shipmentDAO.getShipmentProductCsvId(value)
        
        return checkExist;
    }

    const shipmentLotsServices = async (value) => {
                       
       const data = await shipmentDAO.getShipmentLots(value)
    
       return data;
    }

    const checkShipmentLotsServices = async (value) => {
                     
        const data = await shipmentDAO.checkShipmentLotsBlank(value)
     
        return data;
     }

    const shipmentTraceByOrderIdServices = async (value) => {
        console.log(value)
        
       const assetsId = await shipmentDAO.getAssetsId(value)

       if(assetsId != ''){
        
       const shipmentId = await shipmentDAO.getShipmentTraceByOrderId({assetsId})

       return shipmentId;

       }
       
       return 0;
       
    }

    const shipmentTraceByShipmentIdServices = async (value) => {
        console.log(value)
        // will work later
       const assetsId = await shipmentDAO.getAssetsId(value)

       if(assetsId != ''){
        
       const shipmentId = await shipmentDAO.getShipmentTraceByOrderId({assetsId})

       return shipmentId;

       }
       
       return 0;
       
    }

    const getShipmentIdByInvoiceNumberServices = async (value) => {

       const shipmentId = await shipmentDAO.getShipmentIdByInvoiceNumber(value)

       return shipmentId;
       
    }

    const getShipmentIdByInvoiceNumberCsvServices = async (value) => {

        const shipmentId = await shipmentDAO.getShipmentIdByInvoiceNumberCsv(value)
               
        return shipmentId;
        
    }

    const getShipmentTraceService = async (value) => {

        const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

            if(assetsId != '') {

              const resultShip =  await shipmentDAO.getViewShipmentsIds({assetsId:assetsId})          

                var shpIds = new Array();
                var oldVal = new Array();

              if(resultShip.length > 0){
                    for(var k=0; k < resultShip.length; k++){
                        var shpIds = resultShip[k].shipment_id
                    }

              }

                let bRunLoop = 1;

                while (bRunLoop === 1) {
                    
                    var inVal = shpIds.toString();
                    
                    const data1 =  await shipmentDAO.getCountConsusmeShipmentIds({inVal:inVal})
                    
                    if(data1.length>0){        
        
                        var oldVal = oldVal.concat(shpIds)
                   
                        var shpIds = new Array();
                    
                            for(var i=0;i<data1.length;i++){
                                console.log(data1[0].consume_shipment_id)
                                if(data1[i].consume_shipment_id != null){
                                    
                                    shpIds = data1[i].consume_shipment_id
                                    
                                }
                    
                            }
                
                        if(Array.isArray(shpIds)){
                            if(shpIds.length == 0){
                                bRunLoop = 0;
                            }
                        }
                               
            
                    }else{
                        bRunLoop = 0;
                    }

            }
            
                    //var shipmentIdVals = oldVal.toString();
                    var shipmentIdVals = oldVal.map(d => `'${d}'`).join();

                    const result = await shipmentDAO.getTracerResult({shipmentIdVals:shipmentIdVals})

                    return result;


        }
           
    }

    const getShipmentGeoTraceService = async (value) => {

        const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

            if(assetsId != '') {

              const resultShip =  await shipmentDAO.getViewShipmentsIds({assetsId:assetsId})          

                var shpIds = new Array();
                var oldVal = new Array();

              if(resultShip.length > 0){
                    for(var k=0; k < resultShip.length; k++){
                        var shpIds = resultShip[k].shipment_id
                    }

              }

                let bRunLoop = 1;

                while (bRunLoop === 1) {

                    var inVal = shpIds.toString();

                    const data1 =  await shipmentDAO.getCountConsusmeShipmentIds({inVal:inVal})

                    if(data1.length>0){        
        
                        var oldVal = oldVal.concat(shpIds)
                   
                        var shpIds = new Array();
                    
                            for(var i=0;i<data1.length;i++){
                                console.log(data1[0].consume_shipment_id)
                                if(data1[i].consume_shipment_id != null){
                                    
                                    shpIds = data1[i].consume_shipment_id
                                    
                                }
                    
                            }
                
                        if(Array.isArray(shpIds)){
                            if(shpIds.length == 0){
                                bRunLoop = 0;
                            }
                        }
                               
            
                    }else{
                        bRunLoop = 0;
                    }

            }
            
                    //var shipmentIdVals = oldVal.toString();
                    var shipmentIdVals = oldVal.map(d => `'${d}'`).join();

                    const result = await shipmentDAO.getTracerGeoResult({shipmentIdVals:shipmentIdVals})

                    return result;


        }
           
    }


const checkProductLotsDuplicateServices = async (value) => {
                     
        const data = await shipmentDAO.checkProductLotsDuplicate(value)
     
            if(data > 0) {
                return 1;
            }else{
                return 0;
            }
}

const updateShipmentDocumentServices = async (value) => {

    const action = value.action;
    console.log('here',action)

    if(action == SHIPMENT.DELETE_DOC){

        const isUpdated = await shipmentDAO.deleteShipmentDocument(value)

        return 1;
    }

    if(action == SHIPMENT.DELETE_LINK_DOC){

        const isUpdated = await shipmentDAO.deleteLinkedDocument(value)

        return 1;
    }

    if(action == SHIPMENT.APPROVE){

        const isUpdated = await shipmentDAO.approveShipmentDoc(value)

        return 1;
    }
                     
}

const validateProductByProductname = async (value) => {
    const vCompanyType = await shipmentDAO.getVCompanyType(value)

    const productTypeId = await shipmentDAO.getProductTypeId(value)
    
    const vProductTypeId = await shipmentDAO.getVproductTypeId({companyKeyId:value.companyKeyId,productTypeId:productTypeId})

    if(vProductTypeId > 0) {

        if(vCompanyType != 'BR'){
            companyKeyId = null;
        }

    const checkExist = await shipmentDAO.getProductCountByProductName({vProductTypeId:vProductTypeId,companyKeyId:value.companyKeyId,productName:value.productName})

            if(checkExist > 0){

                const productId = await shipmentDAO.getProductIdByProductName({vProductTypeId:vProductTypeId,companyKeyId:value.companyKeyId,productName:value.productName})

                return productId;

            }else{

                return 0;
            }

    }else{
        return 0;
    }


}

    
const uploadShipmentServices = async (value) => {
console.log(value);
    //await sequelize.query(`delete from csv_errors where user_id = $userId`);
    
    const userId = value.userId;
    console.log('eeeeee',userId)

    const data1 = await shipmentDAO.fetchShipmentUploadData({userId:userId})

    const checkExists = data1.length;

    console.log('data-',checkExists);

    //const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
    //const error_id = data2[0][0].floor;

    //const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);


   //console.log('rand',err_message);

    if(checkExists > 0){

        for(var i=0; i < checkExists; i++){            

            const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
            const error_id = data2[0][0].floor;

            const rowcount = i+1;
            const order_status = 0;
           
            const buyerCompanyId = await shipmentDAO.getBuyerCompanyId({buyerName:data1[i].buyer_name})
            

            //const data4 = await sequelize.query(`select count(*) as checkexist13  from  vw_companies WHERE company_name='${supplier_companyname}'`);
            
            if(buyerCompanyId < 1) {  
                const err_message = 'Row no # '+rowcount+' Company does not exists for invoice order # '+ data1[i].invoice_number;
                console.log('buyer1 ',err_message)
                await errorInsertService(err_message,error_id,userId);
			
            }

            if(data1[i].product_unit == null || data1[i].product_unit == '') {
                const err_message = 'Row no # '+rowcount+' Product unit is mandatory field.Not exists for invoice order # '+ data1[i].invoice_number;

                await errorInsertService(err_message,error_id,user_id);
			
            }

            const data6 = await sequelize.query(`select fn_is_selected_buyer_company_valid('${value.companyKeyId}', '${buyerCompanyId}') as result`);
            
            const b_result = data6[0][0].result;
            
            if(b_result == 0){ 

               const err_message = 'Row no # '+rowcount+' '+ data1[i].buyer_name+ ' does not exists in Buyer list for invoice Number # '+ data1[i].invoice_number;

               await errorInsertService(err_message,error_id,userId);
                
            }
            
            const data7 = await sequelize.query(`select validate_date('${data1[i].invoice_date}') as result`);

                const orderdate = data7[0][0].result;
                
                if(orderdate == 0){
                   
                    const err_message = 'Row no # '+rowcount+' Incorrect Date Format other than DD-MM-YYYY for purchase order '+ data1[i].invoice_number;

                    await errorInsertService(err_message,error_id,userId);
                
                }
                
                const companyType = await shipmentDAO.getCompanyType({companyKeyId:value.companyKeyId})

                if(companyType == 10) {

                    const linkedForestId = await shipmentDAO.getLinkForestId({linkedForest:data1[i].linked_forest})

                        if(linkedForestId == null || linkedForestId == 0){

                            const err_message = 'Row no # '+rowcount+' Forest does not exists for invoice order # '+ data1[i].invoice_number;

                            await errorInsertService(err_message,error_id,userId);

                        }

                }else{

                    const linkedForestId = 0;
                }

                const checkExist3 = await shipmentDAO.getShipmentCountIsAdded({invoiceNumber:data1[i].invoice_number,userId:value.userId})

                if(checkExist3 > 0){

                        const err_message = 'Row no # '+rowcount+' Invoice number alreday exists # '+ data1[i].invoice_number;

                        await errorInsertService(err_message,error_id,userId);

                        var isAdd = 1;
                }

                //tlll tested here

                //const buyerCompanybuId = shipmentDAO.getBuyerCompanyId(data1[i].buyer_unit)

              //  const sellerCompanybuId = shipmentDAO.getSellerCompanyBuId(data1[i].seller_unit)


                
                const shipmentId = '39194'//await getShipmentIdByInvoiceNumberCsvServices({invoiceNumber:data1[i].invoice_number,companyKeyId:value.companyKeyId})


                if(shipmentId == 0){
                    
                    // create_shipment service call
                }

                if(shipmentId > 0){

                    const productId = await validateProductByProductname({companyKeyId:value.companyKeyId,productName:data1[i].product})

                    console.log('ship',productId)

                    if(productId > 0){

                        if(data1[i].blend_percentage == ''){
                            const blendPercentage = 100;
                        }

                       // call usp_get_shipment_product_id_csv 

                       const shipmentProductId = 0

                            if(shipmentProductId == 0){

                               // CALL `usp_add_shipment_product`
                            }

                            if(shipmentProductId > 0){

                                const checkExist4 = await shipmentDAO.getShipmentUploadDataCount(data1[i].invoice_number)

                                if(checkExist4 > 0) {

                                    if(data1[i].buyer_order_number != null || data1[i].buyer_order_number != '') {

                                    const checkExist5 = await shipmentDAO.getShipmentUploadDataCountSecond(data1[i].buyer_order_number)

                                        if(checkExist4 != checkExist5){

                                            const err_message = 'Row no # '+rowcount+' Duplicate invoice number # '+ data1[i].invoice_number;

                                            const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                        }

                                    }

                                }

                                const checkExist6 = await shipmentDAO.getShipmentUploadDataCountThird(data1[i].invoice_number)

                                if(checkExist6 > 0) {

                                    if(data1[i].buyer_order_number != null || data1[i].buyer_order_number != '') {

                                    const checkExist7 = await shipmentDAO.getShipmentUploadDataCountFour(data1[i].buyer_order_number)

                                        if(checkExist6 != checkExist7){

                                            const err_message = 'Row no # '+rowcount+' Duplicate invoice number # '+ data1[i].invoice_number;

                                            const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                        }

                                    }

                                }

                            
                                if(data1[i].supplier_name != null || data1[i].supplier_name != '') {

                                    const supplierComapnyId = await shipmentDAO.getSupplierCompanyId(data1[i].supplier_name)

                                    if(supplierComapnyId != null || supplierComapnyId != ''){

                                        const err_message = 'Row no # '+rowcount+' Supplier_name does not exists for received invoice order # '+ data1[i].received_invoice_number;

                                        const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                    }

                                }

                                if(data1[i].received_invoice_number != null || data1[i].received_invoice_number != '') {

                                    const receivedShipmentId = await shipmentDAO.getReceivedShipmentId(supplierComapnyId,data1[i].received_invoice_number)

                                    if(receivedShipmentId > 0){

                                        //CALL `usp_validate_product_by_productname`(suppliercompanyid, consumedproduct, consume_productid );

                                        const consumeProductId = 0

                                        if(consumeProductId > 0){

                                            const stockLotId = await shipmentDAO.getStockLotId(receivedShipmentId,consumeProductId, companykey_id)

                                            if(stockLotId > 0){

                                              //  CALL usp_add_shipment_product_lots_csv(shipment_product_id, companykey_id, stock_lotid, consumedquantity, user_id, is_add,shipment_productlot_id);

                                              const shipmentProductlotId = 0

                                                if(shipmentProductlotId == 0){

                                                const err_message = 'Row no # '+rowcount+' Found issue in addition of consume product # '+ data1[i].consumed_product;
        
                                                const errorInsert = await errorInsertService(err_message,error_id,user_id);
        
                                                }
        

                                            }


                                        }else{

                                            if(data1[i].consumed_product != null || data1[i].consumed_product != '') {

                                                const err_message = 'Row no # '+rowcount+' Found issue in validation of consume product # '+ data1[i].consumed_product;
        
                                                const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                            }else{

                                                const err_message = 'Row no # '+rowcount+' Consume product cannot be blank';
        
                                                const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                            }


                                    } 

                                }else{

                                    const err_message = 'Row no # '+rowcount+' received_invoice_number'+ data1[i].received_invoice_number +' does not belongs to supplier_name # ' + data1[i].supplier_name;
        
                                    const errorInsert = await errorInsertService(err_message,error_id,user_id);

                                }

                            }

                    if(data1[i].buyer_order_number != null || data1[i].buyer_order_number != '') {

                        const linkOrderId = await shipmentDAO.getLinkOrderId(data1[i].buyer_order_number, companykey_id)

                        if(linkOrderId > 0) {

                           // CALL `usp_link_shipment` (shipmentid ,linkedorder_id , user_id, b_result );
                        }else{

                            
                            const err_message = 'Row no # '+rowcount+' Buyer Order Number #'+ data1[i].buyer_order_number;
        
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);

                        }


                    }else{

                        //CALL `usp_generate_shipment_auto_order` (shipmentid, '', user_id, b_result,  auto_order_number);
                        const autoOrderNumber = 0;

                        if(autoOrderNumber == 0){

                            const err_message = 'Row no # '+rowcount+' Error occured in generating auto-order for shipment linking';
        
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);


                        }

                    }

                }else{

                    const err_message = 'Row no # '+rowcount+' Found issue in product addition';
        
                    const errorInsert = await errorInsertService(err_message,error_id,user_id);


                }

            }else{
                const err_message = 'Row no # '+rowcount+' Found issue in product Validation';
        
                const errorInsert = await errorInsertService(err_message,error_id,user_id);
            }

        }else{

            const err_message = 'Row no # '+rowcount+' Found issue in creating Shipment';
        
            const errorInsert = await errorInsertService(err_message,error_id,user_id);

        }

    }

                
           
    }
}

const errorInsertService = async (err_message,error_id,user_id) => {

    await sequelize.query(`INSERT INTO csv_errors (error_name,error_id,user_id) VALUES ('${err_message}',${error_id},${user_id})`);
}

const updateReturnShipmentStockServices = async (value) => {

    // Created this procedure for partial acceptance where some shipment-products items are going to return back to supplier
    // then we need to add back raw material to supplier raw-stock so that
    // they can consume this returned stock to make another new shipment....
    
                     
    const isShipmentReceived = await shipmentDAO.checkIsShipmentReceived(value)

    const shipmentOrderId = await shipmentDAO.getShipmentOrderId(value)

    // if shipment is received then we need to add consume stock back to supplier raw stock...
    if(isShipmentReceived == 1){
		// add back consume stock back to supplier raw stock...
        const isUpdated =  await shipmentDAO.updateStockReturn(value)

        if(isUpdated == 1) {
            const isUpdatedOrder =  await shipmentDAO.updateOrderStatusReturn({shipmentOrderId:shipmentOrderId, userId:value.userId})

            return isUpdatedOrder;
        }      
       

    }else{
        return 1;
    }

   
}

const updateShipmentProductLotServices = async (value) => {

    const isUpdated = await shipmentDAO.updateShipmentProductLot(value)
    
    return isUpdated;
   
}

const getShipmentCertificateServices = async (value) => {

    const checkExist = await shipmentDAO.getCountShipmentCertificateByShipmentId(value)
    
    if(checkExist > 0){

        const certificateNumber = await shipmentDAO.getCertificateNumber(value)

        return certificateNumber;
    }else{

        var min = Math.ceil(99999);
        var max = Math.floor(899999);
        const certificateNumber = Math.floor(Math.random() * (max - min + 1)) + min;
        var shipmentId = value.shipmentId 

        const isInsert = await shipmentDAO.insertCertificateNumber({shipmentId:shipmentId,certificateNumber:certificateNumber})

        if(isInsert == 1) {
            return certificateNumber;
        }


    }
   
}

const extVendorUpdateServices = async (value) => {

    const updatedDate = await shipmentDAO.getShipmentCreateDate({shipmentId:value.shipmentId})

    var date = new Date(updatedDate);
    var modifiedDate = new Date(date.getTime() - 60*1000); // interval -1 MINUTE

    value.modifiedDate = modifiedDate;
    const isUpdated = await shipmentDAO.extVendorUpdate(value)
    
    return isUpdated;
   
}

const extVendorProductUpdateServices = async (value) => {

    const isUpdated = await shipmentDAO.extVendorProductUpdate(value)
    
    return isUpdated;
   
}

const getExportDocumentShipmentIdServices = async (value) => {

    const isUpdated = await shipmentDAO.getExportDocumentShipmentId(value)
    
    return isUpdated;
   
}

const getShipmentDocumentServices = async (value) => {

    const result = await shipmentDAO.getShipmentDocument(value)
    
    return result;
   
}


const updateReversalReceRejShipmentServices = async (value) => {

    const stockLotId = await shipmentDAO.getStockLotIdByShipmentId(value)

    if(stockLotId != ''){

        const isUpdated = await shipmentDAO.updateShipmentRece(value)

        if(isUpdated == 1) {

           const isUpdatedStock = await shipmentDAO.updateStockLot({stockLotId:stockLotId,shipmentId:value.shipmentId})

            if(isUpdatedStock == 1){

                const isUpdatedReturnShipment = await updateReturnShipmentStockServices(value)
                console.log('here2')
                if(isUpdatedReturnShipment == 1) {
                    console.log('here3')
                    const isUpdatedReturnShipment = await rejectShipmentServices(value.shipmentId, value.rejectedReason, value.userId)

                    if(isUpdatedReturnShipment == 1) {
                         
                        return 1;
                    }
                }
            }

        
        }
    }
    
   
}


const getShipmentEmailUsersServices = async (value) => {

    const result = await shipmentDAO.getShipmentEmailUsers(value)
    
    return result;
   
}

const updateShipmentProductReceQtyServices = async (value) => {

    const result = await shipmentDAO.updateShipmentProductReceQty(value)
    
    return result;
   
}

const validateShipmentLotExistenceServices = async (value) => {

    const checkExist = await shipmentDAO.countShipmentProductLots(value)

    const countProductsLots = await shipmentDAO.countProductsLots(value)

    const countShipmentProducts = await shipmentDAO.countShipmentProducts(value)
    
    if(checkExist > 0) {

        if(countProductsLots >= countShipmentProducts){
            return 1;
        }else{

            return -1;
        }

    }else{

        return 0;
    }
   
}

const getShipmentIdByAssetsIdServices = async (value) => {

    const result = await shipmentDAO.getShipmentIdByAssetsId(value)
    
    return result;
   
}

const getShipmentProductsByOrderIdServices = async (value) => {

    const createdDate = await shipmentDAO.getShipmentCreatedDate(value)
    
    const result = await shipmentDAO.getShipmentOrderProduct({orderId:value.orderId,createdDate:createdDate})

    return result;
    
}

const getShipmentProductByShipmentIdServices = async (value) => {

    const shipmentOrderId = await shipmentDAO.getShipmentOrderId(value)
    
    const checkExist = await shipmentDAO.getCountShipmentProduct({shipmentId:value.shipmentId,shipmentOrderId:shipmentOrderId})
    
    if(shipmentOrderId != '' && checkExist > 0){
        const checkExist2 = await shipmentDAO.getCountRecShipment({shipmentOrderId:shipmentOrderId})
        console.log('id',checkExist2)

        if(checkExist2 > 0){

            const result = await shipmentDAO.getProductDetailsRecShipment({shipmentId:value.shipmentId,shipmentOrderId:shipmentOrderId})

            return result;

        }else{

            const result = await shipmentDAO.getProductDetailsWithoutRecShipment({shipmentId:value.shipmentId,shipmentOrderId:shipmentOrderId})

            return result;


        }
    }else{

        const result = await shipmentDAO.getProductDetailsWithShipmentId({shipmentId:value.shipmentId,shipmentOrderId:shipmentOrderId})

        return result;
    }
    
    
}


 
export default {
getNewShipmentCount, rejectShipmentDocumentServices, updateShipmentProductServices, updateShipmentServices
,cancelShipmentServices,placeShipmentServices, addShipmentProductLotsServices, deleteExtVendorShipmentServices,deleteExtVendorShipmentProductServices,validateStockServices, getShipmentProductIdServices,getShipmentProductIdCsvServices, shipmentLotsServices,shipmentTraceByOrderIdServices,shipmentTraceByShipmentIdServices,
getShipmentIdByInvoiceNumberServices,getShipmentIdByInvoiceNumberCsvServices, getShipmentTraceService,checkShipmentLotsServices,checkProductLotsDuplicateServices,rejectShipmentServices,uploadShipmentServices,updateShipmentDocumentServices,updateReturnShipmentStockServices, updateShipmentProductLotServices, getShipmentCertificateServices,extVendorUpdateServices,extVendorProductUpdateServices,getExportDocumentShipmentIdServices,getShipmentDocumentServices,updateReversalReceRejShipmentServices,getShipmentEmailUsersServices,updateShipmentProductReceQtyServices,validateShipmentLotExistenceServices,getShipmentIdByAssetsIdServices,getShipmentProductsByOrderIdServices,getShipmentGeoTraceService,getShipmentProductByShipmentIdServices
}