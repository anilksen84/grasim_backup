export class UomDTO {
    uom;
    uomId;
    uomDescription;
    constructor(uomData) {
        this.uom = uomData.uom;
        this.uomId = uomData.uom_id;
        this.uomDescription = uomData.uom_description;
      }

      getUomAndId(){
        return {
            // uom: this.uom,
            // uomId: this.uomId
            uom: this.uom,
            uomId: this.uomId
        }
      }
}

