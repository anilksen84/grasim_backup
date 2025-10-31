

class OrderStatusDTO {
  constructor(orderStatus, totalOrders, uniqueSupplierCount, totalKnits, knitsVolume,totalWoven, wovenVolume,totalNa,naVolume) {
    this.orderStatus = orderStatus;
    this.totalOrders = totalOrders;
    this.uniqueSupplierCount = uniqueSupplierCount;
    this.totalKnits = totalKnits;
    //this.productClassification = productClassification;
    this.knitsVolume = knitsVolume;
    this.totalWoven  = totalWoven;
    this.wovenVolume = wovenVolume;
    this.totalNa = totalNa;
    this.naVolume = naVolume;
     
  } 
}



export default OrderStatusDTO