import AuditTrailDAO from "./AuditTrailDAO.js";
// import { APIError } from "../../utils/api-error.js";
// import httpStatus from 'http-status';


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
     
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;

      const companyId = await AuditTrailDAO.getCompanyId(results);
    
      results.recordStartCount=recordStartCount;
      results.companyId= companyId;
      
      const getTotalrecordCount = await AuditTrailDAO.getTotalrecordCount(results);
      console.log(getTotalrecordCount);
      const result = await AuditTrailDAO.getAuditListing(results); 
      return [getTotalrecordCount,result];
    
}

export default {
    getAuditDisplay,
    getAuditListing
    
}
