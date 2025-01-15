import UserEntity from "../../controllers/user/UserEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class UserEntityMapper extends IEntityMapper {
    constructor() {
        super()
    }


    map(data) {
        const userEntity = new UserEntity()
        userEntity.user_id = data.userId
        userEntity.prefix = data.prefix
        userEntity.additional_phone = data.additionalPhone
        userEntity.first_name = data.firstName;
        userEntity.last_name = data.lastName
        userEntity.email = data.email
        userEntity.emailAddress = data.emailAddress
        userEntity.password = data.hash
        userEntity.company_key_id = data.companyKeyId
        userEntity.company_id = data.companyId
        userEntity.isd_code = data.isdCode
        userEntity.phone_number = data.phoneNumber
        userEntity.notify_users_email = data.notifyUsersEmail
        userEntity.user_type = data.userType
        userEntity.view_access = data.viewAccess
        userEntity.edit_access = data.editAccess
        userEntity.is_active = data.isActive
        userEntity.is_deleted = data.isDeleted
        userEntity.is_super_user = data.isSuperUser
        userEntity.is_accounts = data.isAccounts
        userEntity.is_marketing_tracer = data.isMarketingTracer
        userEntity.created_date = data.createdDate
        userEntity.modified_date = data.modifiedDate
        userEntity.is_tagging_team = data.isTaggingTeam
        userEntity.additional_isd_code = data.additionalPhone
        userEntity.password_modified_date = data.passwordModifiedDate
        userEntity.user_ip_address = data.userIPAddress
        userEntity.is_dummy = data.isDummy
        userEntity.user_type = data.userType
        userEntity.view_access = data.viewAccess
        userEntity.edit_access = data.editAccess
        userEntity.delete_access = data.deleteAccess
        return userEntity
    }
}

export default UserEntityMapper

