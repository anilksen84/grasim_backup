
 class ShipmentStatusDTO {
  constructor(shipmentStatus, totalshipments, uniqueSupplierCount, totalKnits, knitsVolume,totalWoven, wovenVolume,totalNa,naVolume,naKgVolume,naPicsVolume,naMtrVolume,naNullVolume,kgVolumeSpg,mtrVolumeSpg, pcsVolumeSpg,description) {
    this.shipmentStatus = shipmentStatus;
    this.totalshipments = totalshipments;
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
    this.kgVolumeSpg = kgVolumeSpg;
    this.mtrVolumeSpg = mtrVolumeSpg;
    this.pcsVolumeSpg = pcsVolumeSpg;
    this.description = description;
     
  } 
}



export default ShipmentStatusDTO


