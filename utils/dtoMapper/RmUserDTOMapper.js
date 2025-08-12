import IDTOMapper from "./IDTOMapper.js";
import UserRmDTO1 from "../../controllers/rmUser/rmDTO.js";

class RmUserDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        {
            const rm = new UserRmDTO1()
            rm.SNo = data.sno
            rm.rmId = data.rm_id
            rm.rmName = data.rm_name
            rm.rmPrefix = data.rm_prefix
            rm.rmIsd = data.rm_isd
            rm.rmPhoneNumber = data.rm_phone_number
            rm.rmEmail = data.rm_email
            rm.rmNotifyEmail = data.rm_notify_mail
            rm.isDeleted = data.is_deleted
            rm.createdDate = data.created_date
            rm.modifiedDate = data.modified_date
            rm.isActive = data.is_active
            return rm
        }

    }
}

export default RmUserDTOMapper