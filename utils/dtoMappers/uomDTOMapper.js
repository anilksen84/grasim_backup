import { UomDTO } from "../DTO/uomDTO.js";

class UomDTOMapper {
    // method to return the result after conversion from snick case to camel case mapResponseToDTO
    static getUomDetails(data) {
        return data.map((uomData) => new UomDTO(uomData).getUomAndId()); //ResponseDTO
    }

}

export { 
    UomDTOMapper };