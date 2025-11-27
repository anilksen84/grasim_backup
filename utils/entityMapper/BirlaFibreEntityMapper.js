import BirlaFibreEntity from "../../controllers/birlaFibre/BirlaFibreEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class BirlaFibreEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const birlaFibreEntity = new BirlaFibreEntity()
        birlaFibreEntity.id = data.id
        birlaFibreEntity.birla_fibre_name = data.birlaFibreName
        birlaFibreEntity.is_deleted = data.isDeleted
        return birlaFibreEntity
    }
}

export default BirlaFibreEntityMapper