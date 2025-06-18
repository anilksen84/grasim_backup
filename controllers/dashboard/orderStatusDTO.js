import totalOrderDTO from "../dashboard/totalOrderDTO.js"

class OrderStatusDTO {
  constructor(orderStatus, totalOrders, uniqueSupplierCount, totalKnits, productClassification, knitsVolume, wovenVolume) {
    this.orderStatus = orderStatus;
    this.totalOrders = totalOrders;
    this.uniqueSupplierCount = uniqueSupplierCount;
    this.totalKnits = totalKnits;
    this.productClassification = productClassification;
    this.knitsVolume = knitsVolume;
    this.wovenVolume = wovenVolume;
     
  } 
}



export default OrderStatusDTO