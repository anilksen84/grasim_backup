import plantNameListDTO from '../../controllers/tracerTest/plantNameListDTO.js'

import IDTOMapper from "./IDTOMapper.js";



class PlantNameListDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }
    map(data) {
       const plantNameDTO = new plantNameListDTO()
        plantNameDTO.plantId = data.plant_id
        plantNameDTO.plantName = data.plant_name
        plantNameDTO.isActive = data.is_active
        plantNameDTO.isDeleted = data.is_deleted
        plantNameDTO.createdDate = data.created_date
        return plantNameDTO
    }
}
export default PlantNameListDTOMapper
