import UserDTO from "../user/userDTO.js"

class CompanyDTO {
    companyKeyId
    companyId
    companyName
    companyTypeId
    companyTypeName
    address
    parentCompanyName
    url
    description
    gst
    zip
    emailAddress
    isdCode
    additionalIsdCode
    phoneNumber
    createdDate
    modifiedDate
    companyTypeShortname
    companyRoles
    companyName
    isDeleted
    parentCompanyId
    longitude
    latitude
    state
    city
    country
    isExternal
    isActive
    isExport
    referredName
    referredCompanyName
    referredEmail
    referredPhone
    rejectedReason
    rejectedDate
    awards
    additionalEmail
    companyBuName
    companyBuId
    user = new UserDTO()
}

export default CompanyDTO