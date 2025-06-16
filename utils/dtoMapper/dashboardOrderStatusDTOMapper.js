import OrderStatusDTO from "../../controllers/dashboard/totalOrderDTO.js";
import OrderProductDTOMapper from "./OrderProductDTOMapper.js"
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class  OrderStatusDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(orderData){
       console.log('check',orderData)
        const orderDto = new OrderStatusDTO()
        
        orderDto.orderStatus = orderData.order_status;
        orderDto.totalOrders = orderData.total_orders;
        orderDto.uniqueSupplierCount = orderData.unique_supplier_count;
        orderDto.totalKnits = orderData.total_knits;
        orderDto.productClassification = orderData.product_classification;
        orderDto.knitsVolume = orderData.knits_volume;
        orderDto.totalWoven = orderData.total_woven;
        orderDto.wovenVolume = orderData.woven_volume;

       
       // const totalOrder = {...orderDto};
        return orderDto;
    }
    
}

export default OrderStatusDTOMapper ;