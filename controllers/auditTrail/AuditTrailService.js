import AuditTrailDAO from "./AuditTrailDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from 'http-status';


const getAuditDisplay = async(results)=>{
    
    const result=  await AuditTrailDAO.getAuditDisplay(results)           
    return result;
}

const getAuditListing = async(results)=>{
    if (results.searchText == '') {
        results.searchText = null
    }
      if (results.fromDate == '') {
          results.fromDate = null
    }
      if (results.toDate == '') {
          results.toDate = null
    }
    if (results.auditStatus == '') {
      results.auditStatus = null
}
     
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await AuditTrailDAO.getCompanyId(results);
    
      results.recordStartCount=recordStartCount;
      results.companyId= companyId; 
      
      const getTotalrecordCount = await AuditTrailDAO.getTotalrecordCount(results);
      
      const result = await AuditTrailDAO.getAuditListing(results); 
      return [result,getTotalrecordCount.length];
    
}

const updateAuditListing = async(results)=>{ 
     

      const companyId = await AuditTrailDAO.getAuditDisplayCount(results);
    
      if(companyId > 0){
        await AuditTrailDAO.updateAuditTrail(results);
      }else{
        await AuditTrailDAO.insertAuditTrail(results);
        
      }
      
      return true;
    
}

const getCompanyIdByAssetsId = async(results)=>{
  
  console.log('we here',results)

  var companyId = await AuditTrailDAO.getCompanyIdByAssetsId(results);
if(results.companyKeyid == 562 ) {
  var companyId = 562
}
if(results.companyKeyid == 1) {
  var companyId = 1
}

console.log('companyId',companyId)
  if(companyId > 0){
    return companyId
  }else{
    throw new APIError(httpStatus.NOT_FOUND, "COMPANY NOT FOUND");
    
  }
  

}

// Service to ge the audit trail data from blockchain
const getAuditDataFromBlockchain = async(assetId)=>{
    
    // const result = await AuditTrailDAO.getAuditDataFromBlockchain(); 
    const result = await AuditTrailDAO.getAllAuditTrailDataFromBlockchain(assetId); 
    return result;
  
}

export default {
    getAuditDisplay,
    getAuditListing,
    updateAuditListing,
    getCompanyIdByAssetsId,
    getAuditDataFromBlockchain
    
}
