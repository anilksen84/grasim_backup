import fibrePlantMappingListDTO from "../../controllers/tracerTest/fibrePlantListDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class fibrePlantMappingListDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const birlaFibreDTO = new fibrePlantMappingListDTO()
        birlaFibreDTO.fibrePlantId = data.fibre_plant_id
        birlaFibreDTO.id = data.birla_fibre_id
        birlaFibreDTO.plantId = data.plant_id
        birlaFibreDTO.fibreName = data.fibre_name
        birlaFibreDTO.plantName = data.plant_name
        birlaFibreDTO.startDate = data.start_date
        birlaFibreDTO.visibleTo = data.visible_to
        birlaFibreDTO.endDate = data.end_date
        birlaFibreDTO.isActive = data.is_active
        return birlaFibreDTO
    }
}

export default fibrePlantMappingListDTOMapper