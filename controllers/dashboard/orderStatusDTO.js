import totalOrderDTO from "../dashboard/totalOrderDTO.js"

class OrderStatusDTO {
  orderStatus;	
  totalOrders;	
  uniqueSupplierCount;	
  totalKnits;
  productClassification;
  knitsVolume;
  wovenVolume; 
     
  
}

// class OrdersDTO {
//   constructor(data) {
//       this.total_orders = new OrderStatusDTO(...Object.values(data.total_orders));
//       this.Fulfilled = new OrderStatusDTO(...Object.values(data.Fulfilled));
//       this.PartiallyFulfilled = new OrderStatusDTO(...Object.values(data["Partially Fulfilled"]));
//       this.Placed = new OrderStatusDTO(...Object.values(data.Placed));
//       this.Pending = new OrderStatusDTO(...Object.values(data.Pending));
//   }
// }

export default OrderStatusDTO