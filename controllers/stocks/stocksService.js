import stocksDAO from "./stocksDAO.js";
import { checkEqualSet, checkSubset } from "../../helpers/commonFunctions.js";
// import { APIError } from "../../utils/api-error.js";
// import httpStatus from 'http-status';


const getAllstocksLotsforCompany = async(results)=>{
    const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
    const result=  await stocksDAO.getAllstocksLotsforCompany({companyId:companyId,companyKeyid:results.id})          
return result;
}

const getStocklotByid = async(results)=>{
    const  stockLotid = await stocksDAO.getStocklotByid(results);
    return stockLotid;
}

const getStocklots = async(results)=>{

    
      if (results.searchText == '') {
        results.searchText = null
      }
      if (results.birlaProduct == '') {
        results.birlaProduct = null
      }
      if (results.productType == '') {
        results.productType = null
      }
      if (results.blendPercent == '') {
        results.blendPercent = 0
      }
    if(results.pageSize != 0) {
       
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
      
      results.recordStartCount=recordStartCount;
      results.companyId= companyId;
     
      const result = await stocksDAO.getStocklots(results); 
      return result;
    }else{ 
        const companyId = await stocksDAO.getCompanyidOfstocksLot(results);     
      
        results.companyId= companyId

        const result = await stocksDAO.getStocklotsDownload(results); 
        return result;
    }
    
}

const getStocklotsCount = async(results)=>{
    if (results.searchText == '') {
        results.searchText = null
      }
      if (results.birlaProduct == '') {
        results.birlaProduct = null
      }
      if (results.productType == '') {
        results.productType = null
      }
      if (results.blendPercent == '') {
        results.blendPercent = 0
      }
     
     
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
    
      results.recordStartCount=recordStartCount;
      results.companyId= companyId;
      
      const getTotalrecordCount = await stocksDAO.getTotalrecordCount(results);
      
      return getTotalrecordCount;
    
}

const getStockLotsByShipmentProductId = async(results)=>{
  
  if (results.searchText == '') {
    results.searchText = null
  }

  const recordEndCount = results.pageNumber * results.pageSize;
  const recordStartCount = recordEndCount - results.pageSize;

  const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
  
  results.recordStartCount=recordStartCount;
  results.companyId= companyId;

  const shipmentProduct = await stocksDAO.getShipmentProductById(results.shipmentProductId)
  // console.log("shipmentProduct", shipmentProduct);
  results.minBlend = shipmentProduct?.blend_percentage === 100 ? 100 : shipmentProduct?.blend_percentage - 2;
  results.maxBlend = shipmentProduct?.blend_percentage === 100 ? 100 : shipmentProduct?.blend_percentage + 2;
  results.countValue = shipmentProduct?.count_value;
  results.productClassification = shipmentProduct?.product_classification;
  results.shipmentProductTypeId = shipmentProduct?.product_type_id;
  results.birlaFibreName = shipmentProduct?.birla_fibre_name;
  results.shipmentProductUom = shipmentProduct?.product_uom;
 
  if(shipmentProduct?.selected_process.endsWith('GM')){
    results.productTypeId = 4
  } else if(shipmentProduct?.selected_process.endsWith('FFM')){
    results.productTypeId = 3
  } else if(shipmentProduct?.selected_process.endsWith('GFM') || shipmentProduct?.selected_process.endsWith('FK')){
    results.productTypeId = 2
    // If consumed product is Yarn, permitting all the stock lots with blend ranging from -2% of blend % of the selected product to 100%.
    if(results.blendPercentage){
      results.minBlend = shipmentProduct?.blend_percentage === 100 ? 100 : ((shipmentProduct?.blend_percentage - 2) === results.blendPercentage ? shipmentProduct?.blend_percentage - 2 : results.blendPercentage - 2);
      results.maxBlend = results.blendPercentage + 2;
    } else{
      results.maxBlend = 100;
    }
  } else if(shipmentProduct?.selected_process.endsWith('SPG')){
      results.productTypeId = 1
      results.minBlend = 100;
      results.maxBlend = 100;
  } else {
    results.productTypeId = shipmentProduct.product_type_id === 2 || shipmentProduct.product_type_id === 3 || shipmentProduct.product_type_id === 4 || shipmentProduct.product_type_id === 5 ? shipmentProduct.product_type_id - 1 : 0 ;
  }
  let data = await stocksDAO.getStockLotsByShipmentProductId(results); 
  // BIRLA FIBRE NAME - Filtration based on birla Fibre name applicable when the shipped product is either Garment or Finished Fabric, and the consumed product is either Finished or Greige Fabric.
  //  CRITERIA - Only those stock lots should be visible that contains all the Birla Fibre names present in the shipped product.
  if((shipmentProduct.product_type_id === 5 || shipmentProduct.product_type_id === 4) && (results.productTypeId === 4 || results.productTypeId === 3)){
    data = data.filter(item => 
    checkEqualSet(item.birla_fibre_name, results.birlaFibreName, '&')
  );
  } else {
  // BIRLA FIBRE NAME - Filtration based on birla Fibre name applicable on all tiers except fibres.
  //  CRITERIA - All those stock lots should be visible whose Birla Fibre name is the subset of Shipped product Birla Fibre Name.
  if(shipmentProduct.product_type_id != 1){
  data = data.filter(item => 
    checkSubset(item.birla_fibre_name, results.birlaFibreName, '&')
  );
}
  }
  // Apply pagination after filtering
  const paginatedData = data.slice(recordStartCount, recordEndCount);
  // const totalCount = await getStockLotsByShipmentProductIdCount(results);
  return [paginatedData, data?.length]
}

const getStockLotsByShipmentProductIdCount = async(results)=>{
  if (results.searchText == '') {
      results.searchText = null
    }
   
   
    const recordEndCount = results.pageNumber * results.pageSize;
    const recordStartCount = recordEndCount - results.pageSize;

    const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
  
    results.recordStartCount=recordStartCount;
    results.companyId= companyId;
    
    const getTotalrecordCount = await stocksDAO.getStockLotsByShipmentProductIdCount(results);
    
    return getTotalrecordCount;
  
}

const getStockLotsForTradersAndBuyingHouse = async(results)=>{
  
  if (results.searchText == '') {
    results.searchText = null
  }

  const recordEndCount = results.pageNumber * results.pageSize;
  const recordStartCount = recordEndCount - results.pageSize;

  const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
  
  results.recordStartCount=recordStartCount;
  results.companyId= companyId;

  const shipmentProduct = await stocksDAO.getShipmentProductById(results.shipmentProductId)
  results.blendPercentage = shipmentProduct?.blend_percentage;
  results.productId = shipmentProduct?.product_id;
  console.log("results results results results", results)
 
  const result = await stocksDAO.getStockLotsByShipmentProductIdAndBlendPercentage(results); 
  return result;
}

const getStockLotsForTradersAndBuyingHouseCount = async(results)=>{
  if (results.searchText == '') {
      results.searchText = null
    }
    
    const recordEndCount = results.pageNumber * results.pageSize;
    const recordStartCount = recordEndCount - results.pageSize;
    const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
  
    results.recordStartCount=recordStartCount;
    results.companyId= companyId;
    
    const getTotalrecordCount = await stocksDAO.getStockLotsForTradersAndBuyingHouseCount(results);  
    return getTotalrecordCount; 
}

export default {
    getAllstocksLotsforCompany,
    getStocklotByid,
    getStocklots,
    getStocklotsCount,
    getStockLotsByShipmentProductId,
    getStockLotsByShipmentProductIdCount,
    getStockLotsForTradersAndBuyingHouse,
    getStockLotsForTradersAndBuyingHouseCount
}
