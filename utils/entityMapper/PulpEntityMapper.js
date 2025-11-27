import PulpEntity from "../../controllers/pulp/pulpEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class PulpEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const pulpEntity = new PulpEntity()
        pulpEntity.pulp_id = data.pulpId
        pulpEntity.pulp_name = data.pulpName
        pulpEntity.country = data.country
        pulpEntity.state = data.state
        pulpEntity.city = data.city
        pulpEntity.latitude = data.latitude
        pulpEntity.longitude = data.longitude
        pulpEntity.is_deleted = data.isDeleted
        pulpEntity.entity_type = data.entityType
        return pulpEntity
    }
}

export default PulpEntityMapper