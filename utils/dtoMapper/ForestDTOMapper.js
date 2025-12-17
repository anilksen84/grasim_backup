import ForestDTO from "../../controllers/forest/forestDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class ForestDTOMapper extends IDTOMapper {

    constructor() {
        super()
    }

    map(data) {
        const forestDTO = new ForestDTO()
        forestDTO.forestId = data.forest_id
        forestDTO.forestName = data.forest_name
        forestDTO.country = data.country
        forestDTO.state = data.state
        forestDTO.city = data.city
        forestDTO.latitude = data.latitude
        forestDTO.longitude = data.longitude
        forestDTO.status = data.is_deleted === 0 ? 'Active' : 'Inactive'
        forestDTO.isDeleted = data.is_deleted
        return forestDTO
    }

}

export default ForestDTOMapper