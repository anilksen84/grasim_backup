
 class ShipmentStatusDTO {
  constructor(shipmentStatus, totalshipments, uniqueSupplierCount, totalKnits, knitsVolume,totalWoven, wovenVolume) {
    this.shipmentStatus = shipmentStatus;
    this.totalshipments = totalshipments;
    this.uniqueSupplierCount = uniqueSupplierCount;
    this.totalKnits = totalKnits;
    //this.productClassification = productClassification;
    this.knitsVolume = knitsVolume;
    this.totalWoven  = totalWoven;
    this.wovenVolume = wovenVolume;
     
  } 
}



export default ShipmentStatusDTO


