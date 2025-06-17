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
       const orderDto1 = new totalOrderDTO()
        console.log('wwww',orderData)
        const mappedObject = {};
      //  if(orderData.order_status == 'total_orders'){
        mappedObject[orderData.order_status] = new OrderStatusDTO(
                        orderData.order_status,
                        orderData.total_orders,
                        orderData.unique_supplier_count,
                        orderData.total_knits,
                        orderData.knits_volume,
                        orderData.total_woven,
                        orderData.woven_volume
            )
       // }
     // orderDto.Fulfilled = new OrderStatusDTO(...Object.values(orderData.Fulfilled));
    //  orderDto.PartiallyFulfilled = new OrderStatusDTO(...Object.values(orderData["Partially Fulfilled"]));
     // orderDto.Placed = new OrderStatusDTO(...Object.values(orderData.Placed));
     // orderDto.Pending = new OrderStatusDTO(...Object.values(orderData.Pending));

       
       // const totalOrder = {...orderDto};
        return mappedObject;
    }
    
}

export default OrderStatusDTOMapper ;