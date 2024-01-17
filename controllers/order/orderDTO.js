export class GetUomDTO {
    uom;
    uomId;
    constructor(uomData) {
        this.uom = uomData.uom;
        this.uomId = uomData.uom_id;
      }
}