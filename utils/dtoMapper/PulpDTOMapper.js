import PulpDTO from "../../controllers/pulp/pulpDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class PulpDTOMapper extends IDTOMapper {

    constructor() {
        super()
    }

    map(data) {
        const pulpDTO = new PulpDTO()
        pulpDTO.pulpId = data.pulp_id
        pulpDTO.pulpName = data.pulp_name
        pulpDTO.country = data.country
        pulpDTO.state = data.state
        pulpDTO.city = data.city
        pulpDTO.latitude = data.latitude
        pulpDTO.longitude = data.longitude
        pulpDTO.isDeleted = data.is_deleted 
        pulpDTO.status = data.is_deleted === 0 ? 'Active' : 'Inactive'
        pulpDTO.entityType = data.entity_type 
        return pulpDTO
    }

}

export default PulpDTOMapper