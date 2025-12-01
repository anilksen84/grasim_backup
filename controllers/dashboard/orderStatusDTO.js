

class OrderStatusDTO {
  constructor(orderStatus, totalOrders, uniqueSupplierCount, totalKnits, knitsVolume,totalWoven, wovenVolume,totalNa,naVolume,naKgVolume,naPicsVolume,naMtrVolume,naNullVolume) {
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
    this.naKgVolume = naKgVolume;
    this.naMtrVolume = naMtrVolume;
    this.naPicsVolume = naPicsVolume;
    this.naNullVolume = naNullVolume;
     
  } 
}



export default OrderStatusDTO