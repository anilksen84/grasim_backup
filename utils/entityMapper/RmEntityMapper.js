import RMEntity from "../../controllers/rmUser/rmEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class RmEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const rmEntity = new RMEntity()

        rmEntity.rm_id = data.rmId
        rmEntity.rm_name = data.rmName;
        rmEntity.rm_prefix = data.rmPrefix
        rmEntity.rm_phone_number = data.rmPhoneNumber
        rmEntity.rm_email = data.rmEmail
        rmEntity.rm_notify_mail = data.rmNotifyEmail
        rmEntity.rm_isd = data.rmIsd
        rmEntity.is_active = data.isActive
        return rmEntity
    }
}

export default RmEntityMapper

