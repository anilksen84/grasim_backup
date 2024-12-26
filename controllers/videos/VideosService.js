import VideosDAO from "./VideosDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from 'http-status';


const getVideosByCompany = async(results)=>{
        
      const recordEndCount = results.pageNumber * results.pageSize;
      const recordStartCount = recordEndCount - results.pageSize;    
    
      results.recordStartCount=recordStartCount;
           
      const getTotalrecordCount = await VideosDAO.getTotalrecordCount(results);
      
      const result = await VideosDAO.getVideosByCompany(results); 
      console.log(result, 'getTotalrecordCount', getTotalrecordCount)
      return [result,getTotalrecordCount];
    
}



export default {
  getVideosByCompany,
 
    
}
