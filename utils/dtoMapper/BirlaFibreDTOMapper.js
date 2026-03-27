import BirlaFibreDTO from "../../controllers/birlaFibre/BirlaFibreDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class BirlaFibreDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const birlaFibreDTO = new BirlaFibreDTO()
        birlaFibreDTO.id = data.id
        birlaFibreDTO.birlaFibreName = data.birla_fibre_name
        birlaFibreDTO.isDeleted = data.is_deleted
        birlaFibreDTO.status = data.is_deleted === 0 ? 'Active' : 'Inactive'
        return birlaFibreDTO
    }
}

export default BirlaFibreDTOMapper