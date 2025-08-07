import CompanyDTO from "../../controllers/company/CompanyDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class CompanyDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data, companyRolesIds) {
        const company = new CompanyDTO()
        company.companyKeyId = data.company_key_id  //Adding company_key_id to the mapper
        company.companyId = data.company_key_id == undefined ? data.company_id : data.company_key_id
        company.companyName = data.company_name
        company.companyLogo = data.company_logo
        company.companyTypeId = data.company_type_id
        company.companyTypeName = data.company_type_name
        company.address = data.company_address
        company.parentCompanyName = data.parent_company_name
        company.url = data.company_url
        company.description = data.company_desc
        company.gst = data.company_gst
        company.zip = data.zip
        company.emailAddress = data.email_address
        company.isdCode = data.isd_code
        company.additionalIsdCode = data.additional_isd_code
        company.phoneNumber = data.phone_number
        company.createdDate = data.created_date
        company.modifiedDate = data.modified_date
        company.companyTypeShortname = data.company_type_short_name
        company.companyRolesIds = data.company_role_id
        company.isDeleted = data.is_deleted
        company.parentCompanyId = data.parent_company_id
        company.longitude = data.longitude
        company.latitude = data.latitude
        company.state = data.state
        company.city = data.city
        company.country = data.country
        company.isExternal = data.is_external
        company.isActive = data.is_active
        company.isExport = data.is_export
        company.referredName = data.referred_name
        company.referredCompanyName = data.referred_company_name
        company.referredEmail = data.referred_email
        company.referredPhone = data.referred_phone
        company.rejectedReason = data.rejected_reason
        company.rejectedDate = data.rejected_date
        company.awards = data.awards
        company.additionalEmail = data.additional_email
        company.additionalPhone = data.additional_phone
        company.companyBuName = data.company_bu_name
        company.companyBuId = data.company_bu_id
        company.isActive = data.is_active
        company.rejectedReason = data.rejected_reason
        company.user.userId = data.user_id == undefined ? data.user_id : data.user_id
        company.user.firstName = data.first_name
        company.user.lastName = data.last_name
        company.user.additionalPhone = data.additional_phone
        company.user.prefix = data.prefix
        company.user.prefixName = data.prefixName
        company.companyRolesIds = companyRolesIds
        company.rmUser.rmId = data.rm_id
        company.rmUser.rmName = data.rm_name
        company.rmUser.rmPrefix = data.rm_prefix
        company.rmUser.rmIsd = data.rm_isd
        company.rmUser.rmEmail = data.rm_email
        company.rmUser.rmPhoneNumber = data.rm_phone_number
        company.rmUser.rmNotifyEmail = data.rm_notify_mail
        return company
    }
}

export default CompanyDTOMapper