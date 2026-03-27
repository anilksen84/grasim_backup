import ForestEntity from "../../controllers/forest/forestEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class ForestEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const forestEntity = new ForestEntity()
        forestEntity.forest_id = data.forestId
        forestEntity.forest_name = data.forestName
        forestEntity.country = data.country
        forestEntity.state = data.state
        forestEntity.city = data.city
        forestEntity.latitude = data.latitude
        forestEntity.longitude = data.longitude
        forestEntity.is_deleted = data.isDeleted
        return forestEntity
    }
}

export default ForestEntityMapper