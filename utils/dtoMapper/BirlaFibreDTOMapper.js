import BirlaFibreDTO from "../../controllers/product/BirlaFibreDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class BirlaFibreDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const birlaFibreDTO = new BirlaFibreDTO()
        birlaFibreDTO.id = data.id
        birlaFibreDTO.birlaFibreName = data.birla_fibre_name
        return birlaFibreDTO
    }
}

export default BirlaFibreDTOMapper