

class OrderStatusDTO {
  constructor(orderStatus, totalOrders, uniqueSupplierCount, totalKnits, knitsVolume,totalWoven, wovenVolume,totalNa,naVolume,naKgVolume,naPicsVolume,naMtrVolume,naNullVolume,totalKgSpg,totalMtrSpg,totalPcsSpg,kgVolumeSpg,mtrVolumeSpg, pcsVolumeSpg, description) {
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
    this.totalKgSpg = totalKgSpg;
    this.totalMtrSpg = totalMtrSpg;
    this.totalPcsSpg = totalPcsSpg;
    this.kgVolumeSpg = kgVolumeSpg;
    this.mtrVolumeSpg = mtrVolumeSpg;
    this.pcsVolumeSpg = pcsVolumeSpg;
    this.description = description;
     
  } 
}



export default OrderStatusDTO