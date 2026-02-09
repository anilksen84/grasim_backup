import IDTOMapper from "./IDTOMapper.js";
import UserDTO from "../../controllers/user/UserDTO.js";

class UserDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        {
            const user = new UserDTO()
            user.userId = data.user_id
            user.firstName = data.first_name
            user.lastName = data.last_name
            user.prefix = data.prefix
            user.isdCode = data.isdCode
            user.phoneNumber = data.phone_number
            user.viewAccess = data.view_access
            user.editAccess = data.edit_access
            user.userType = data.user_type
            user.email = data.email
            user.isSuperUser = data.is_super_user
            user.isActive = data.is_active
            user.company.companyKeyId = data.company_key_id
            user.company.companyId = data.company_key_id
            user.company.companyName = data.company_name
            user.company.companyTypeName = data.company_type_name
            user.company.companyTypeId = data.company_type_id          
            user.additionalPhone = data.additional_phone
            user.company.companyRoles = data.company_roles
            user.company.companyRolesIds = data.company_role_ids
            user.notifyUsersEmail = data.notify_users_email
            user.isDeleted = data.is_deleted
            user.isAccounts = data.is_accounts
            user.isMarketingTracer = data.is_marketing_tracer
            user.isMarketingLab = data.is_marketing_lab
            user.createdDate = data.created_date
            user.modifiedDate = data.modified_date
            user.isTaggingTeam = data.is_tagging_team
            user.isdCode = data.isd_code
            user.additionalIsdCode = data.additional_isd_code
            user.isDummy = data.is_dummy
            user.userType = data.user_type
            user.viewAccess = data.view_access
            user.deleteAccess = data.delete_access
            user.lastLogin = data.last_login
            user.currentLogin = data.login_time
            user.transactionNotify = data.txn_notification
            user.tracerNotify = data.trf_notification
            user.company.country = data.country
            return user
        }
 
    }
}
 
export default UserDTOMapper