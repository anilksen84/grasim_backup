import ShipmentStatusDTO from "../../controllers/dashboard/shipmentStatusDTO.js";
import IDTOMapper from "./IDTOMapper.js";


class  ShipmentStatusDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData){
     
       const orderDto = new ShipmentStatusDTO()     
       
        const mappedObject = {};     
        
        if(orderData.status == 'total_orders'){ orderData.status = 'totalOrder'}
        if(orderData.status == 'ShipmentReceived'){ orderData.status = 'shipmentReceived'}
        if(orderData.status == 'Cancelled'){ orderData.status = 'cancelled'}
        if(orderData.status == 'Rejected'){ orderData.status = 'rejected'}
        
        


          
                mappedObject[orderData.status] = new ShipmentStatusDTO(
                                orderData.status ? orderData.status : null,
                                orderData.total  ? orderData.total : 0,
                                orderData.unique_seller_count  ? orderData.unique_seller_count : 0,
                                orderData.total_knits  ? orderData.total_knits : 0,
                                orderData.knits_volume  ? orderData.knits_volume : 0,
                                orderData.total_woven  ? orderData.total_woven : 0,
                                orderData.woven_volume  ? orderData.woven_volume : 0
                )
                    
    
      return mappedObject;
        
    }
    
}

export default ShipmentStatusDTOMapper ;