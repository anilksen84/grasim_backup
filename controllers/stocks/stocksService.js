import stocksDAO from "./stocksDAO.js";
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
      if (results.fromDate == '') {
          results.fromDate = null
      }
      if (results.toDate == '') {
          results.toDate = null
      }
     
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
      
      results.recordStartCount=recordStartCount;
      results.companyId= companyId;
      
      const result = await stocksDAO.getStocklots(results); 
      return result;
    
}

const getStocklotsCount = async(results)=>{
    if (results.searchText == '') {
        results.searchText = null
      }
      if (results.fromDate == '') {
          results.fromDate = null
      }
      if (results.toDate == '') {
          results.toDate = null
      }
     
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await stocksDAO.getCompanyidOfstocksLot(results);
    
      results.recordStartCount=recordStartCount;
      results.companyId= companyId;
      
      const getTotalrecordCount = await stocksDAO.getTotalrecordCount(results);
      
      return getTotalrecordCount;
    
}

export default {
    getAllstocksLotsforCompany,
    getStocklotByid,
    getStocklots,
    getStocklotsCount
}
