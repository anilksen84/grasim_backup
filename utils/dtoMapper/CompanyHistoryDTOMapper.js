import CompanyHistoryDTO from "../../controllers/company/CompanyHistoryDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class CompanyHistoryDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const company = new CompanyHistoryDTO()
        company.companyHistoryId = data.company_history_id == undefined ? data.company_history_id : data.company_history_id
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
        company.companyRoles = data.company_roles
        company.companyRoleId = data.company_role_id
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
        company.cert1Yn = data.cert_1_yn
        company.cert1CreatedDate = data.cert_1_created_date
        company.cert1ModifyDate = data.cert_1_modified_date
        company.cert2Yn = data.cert_2_yn
        company.cert2CreatedDate = data.cert_2_created_date
        company.cert2ModifyDate = data.cert_2_modified_date
        company.cert3Yn = data.cert_3_yn
        company.cert3CreatedDate = data.cert_3_created_date
        company.cert3ModifyDate = data.cert_3_modified_date
        company.cert4Yn = data.cert_4_yn
company.cert4CreatedDate = data.cert_4_created_date
company.cert4ModifyDate = data.cert_4_modified_date
company.cert5Yn = data.cert_5_yn
company.cert5CreatedDate = data.cert_5_created_date
company.cert5ModifyDate = data.cert_5_modified_date
company.cert6Yn = data.cert_6_yn
company.cert6CreatedDate = data.cert_6_created_date
company.cert6ModifyDate = data.cert_6_modified_date
company.cert7Yn = data.cert_7_yn
company.cert7CreatedDate = data.cert_7_created_date
company.cert7ModifyDate = data.cert_7_modified_date
company.cert8Yn = data.cert_8_yn
company.cert8CreatedDate = data.cert_8_created_date
company.cert8ModifyDate = data.cert_8_modified_date
company.cert9Yn = data.cert_9_yn
company.cert9CreatedDate = data.cert_9_created_date
company.cert9ModifyDate = data.cert_9_modified_date
company.cert10Yn = data.cert_10_yn
company.cert10CreatedDate = data.cert_10_created_date
company.cert10ModifyDate = data.cert_10_modified_date
company.cert11Yn = data.cert_11_yn
company.cert11CreatedDate = data.cert_11_created_date
company.cert11ModifyDate = data.cert_11_modified_date
company.cert12Yn = data.cert_12_yn
company.cert12CreatedDate = data.cert_12_created_date
company.cert12ModifyDate = data.cert_12_modified_date
company.cert13Yn = data.cert_13_yn
company.cert13CreatedDate = data.cert_13_created_date
company.cert13ModifyDate = data.cert_13_modified_date
company.version = data.version
company.createdByEmail = data.created_by_email
company.modifiedByEmail = data.modified_by_email
company.rmPrefix = data.rm_prefix
company.rmName = data.rm_name
company.rmEmail = data.rm_email
company.rmNotifyEmail = data.rm_notify_mail
company.rmPhoneNumber = data.rm_phone_number
company.rmIsd = data.rm_isd

       
        return company
    }
}

export default CompanyHistoryDTOMapper