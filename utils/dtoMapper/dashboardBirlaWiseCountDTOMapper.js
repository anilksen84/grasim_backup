import BirlaWiseCountDTO from "../../controllers/dashboard/BirlaWiseCountDTO.js";
import IDTOMapper from "./IDTOMapper.js";


class  BirlaWiseCountDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData){
     
       const orderDto = new BirlaWiseCountDTO()     
       
        const mappedObject = {};     
        
                 
                mappedObject[orderData.birla_fibre_name] = new BirlaWiseCountDTO(
                                orderData.total_fibre_count ? orderData.total_fibre_count : 0.0001,
                                orderData.birla_fibre_name  ? orderData.birla_fibre_name : null,
                                orderData.woven_fibre_count  ? orderData.woven_fibre_count : 0.0001,
                                orderData.knit_fibre_count  ? orderData.knit_fibre_count : 0.0001,
                                
                              
                )
                    
    
      return mappedObject;
        
    }
    
}

export default BirlaWiseCountDTOMapper ;