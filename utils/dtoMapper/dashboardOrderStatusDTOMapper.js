import OrderStatusDTO from "../../controllers/dashboard/orderStatusDTO.js";
import totalOrderDTO from "../../controllers/dashboard/totalOrderDTO.js"
import OrderProductDTOMapper from "./OrderProductDTOMapper.js"
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class  OrderStatusDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData){
     
       const orderDto = new OrderStatusDTO()     
       
        const mappedObject = {};     
        
        if(orderData.order_status == 'total_orders'){ orderData.order_status = 'totalOrder'}
      //  if(orderData.order_status == 'Partially Fulfilled'){ orderData.order_status = 'partiallyFulfilled'}
        if(orderData.order_status == 'Cancelled'){ orderData.order_status = 'cancelled'}
        if(orderData.order_status == 'TotalFulfilled'){ orderData.order_status = 'fulfilled & Partially Fulfilled11'}
        if(orderData.order_status == 'Open'){ orderData.order_status = 'open'}
        if(orderData.order_status == 'Pending'){ orderData.order_status = 'pending'}
        //if(orderData.order_status == 'TotalPlaced'){ orderData.order_status = 'placed21'}
        if(orderData.order_status == 'TotalPlaced'){ orderData.order_status = 'placed'}

        if(orderData.order_status == 'TotalReceived'){ orderData.order_status = 'received'}
        


          
                mappedObject[orderData.order_status] = new OrderStatusDTO(
                                orderData.order_status ? orderData.order_status : null,
                                orderData.total_orders  ? orderData.total_orders : 0,
                                orderData.unique_supplier_count  ? orderData.unique_supplier_count : 0,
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
                                orderData.total_kg_spg  ? orderData.total_kg_spg : 0,
                                orderData.total_mtr_spg  ? orderData.total_mtr_spg : 0,
                                orderData.total_pcs_spg  ? orderData.total_pcs_spg : 0,
                                orderData.total_kg_volume_spg  ? orderData.total_kg_volume_spg : 0,
                                orderData.total_mtr_volume_spg  ? orderData.total_mtr_volume_spg : 0,
                                orderData.total_pcs_volume_spg  ? orderData.total_pcs_volume_spg : 0,
                                orderData.description  ? orderData.description : 'Need to add'
                )
                    
    
      return mappedObject;
        
    }
    
}

export default OrderStatusDTOMapper ;