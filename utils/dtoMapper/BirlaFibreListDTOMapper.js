import birlaFibreListDTO from "../../controllers/tracerTest/birlaFibreListDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class BirlaFibreListDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const birlaFibreDTO = new birlaFibreListDTO()
        birlaFibreDTO.id = data.birla_fibre_id
        birlaFibreDTO.fibreName = data.fibre_name
        birlaFibreDTO.isActive = data.is_active
        return birlaFibreDTO
    }
}

export default BirlaFibreListDTOMapper