import ShipmentStatusDTO from "../../controllers/dashboard/shipmentStatusDTO.js";
import IDTOMapper from "./IDTOMapper.js";


class  ShipmentStatusDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData){
     
       const orderDto = new ShipmentStatusDTO()     
       
        const mappedObject = {};     
        
        if(orderData.status == 'totalshipments'){ orderData.status = 'totalshipments'}
        if(orderData.status == 'AcceptedShipments'){ orderData.status = 'Accepted'}
        if(orderData.status == 'ShippedShipments'){ orderData.status = 'Shipped'}
        if(orderData.status == 'Cancelled'){ orderData.status = 'Cancelled'}
        if(orderData.status == 'Rejected'){ orderData.status = 'Rejected'}
        if(orderData.status == 'TotalDispatchedShipments'){ orderData.status = 'Total Dispatched'}
        if(orderData.status == 'TotalIncomingShipments'){ orderData.status = 'Total Incoming'}
        if(orderData.status == 'ReceivedShipments'){ orderData.status = 'Received'}
        if(orderData.status == 'TobeReceivedShipments'){ orderData.status = 'To Be Received'}
        
        


          
                mappedObject[orderData.status] = new ShipmentStatusDTO(
                                orderData.status ? orderData.status : null,
                                orderData.totalshipments  ? orderData.totalshipments : 0,
                                orderData.unique_seller_count  ? orderData.unique_seller_count : 0,
                                orderData.total_knits  ? orderData.total_knits : 0,
                                orderData.knits_volume  ? orderData.knits_volume : 0,
                                orderData.total_woven  ? orderData.total_woven : 0,
                                orderData.woven_volume  ? orderData.woven_volume : 0,
                                orderData.total_na  ? orderData.total_na : 0,
                                orderData.volume_na  ? orderData.volume_na : 0,
                                orderData.volume_na_kg  ? orderData.volume_na_kg : 0,
                                orderData.volume_na_meter  ? orderData.volume_na_meter : 0,
                                orderData.volume_na_pieces  ? orderData.volume_na_pieces : 0,
                                orderData.volume_na_null  ? orderData.volume_na_null : 0,
                                orderData.kg_volume  ? orderData.kg_volume : 0,
                                orderData.mtr_volume  ? orderData.mtr_volume : 0,
                                orderData.pcs_volume  ? orderData.pcs_volume : 0,
                                orderData.description  ? orderData.description : 'Need to add'
                )
                    
    
      return mappedObject;
        
    }
    
}

export default ShipmentStatusDTOMapper ;