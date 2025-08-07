import rmDTO from "../rmUser/rmDTO.js"

class CompanyDTO {
    companyKeyId
    companyId
    companyName
    companyLogo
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
    companyRolesIds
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
    additionalPhone
    companyBuName
    companyBuId
    isActive
    rejectedReason
    rmUser = new rmDTO()
    // user = new UserDTO()
    // TODO : TO MAKE CHANGES TO THIS OBJECT 
    user = {
        userId: '',
        firstName: '',
        lastName: '',
        additionalPhone: '',
        prefix: '',
        prefixName: ''
    }
    // companyId;
    // companyName;
    // companyAddress;
    // parentCompanyId;
    // parentCompanyName;
    // companyUrl;
    // comp   anyDesc;
    // rejectedReason;
    // rejectedDate;
    // companyGst;
    // isActive;
    // isDeleted;
    // country;
    // state;
    // city;
    // zip;
    // emailAddress;
    // phoneNumber;
    // additionalPhone;
    // latitude;
    // longitude;
    // isExternal;
    // isExport;
    // referredName;
    // referredCompanyName;
    // referredEmail;
    // referredPhone;
    // companyLogo;
    // additionalEmail;
    // awards;
    // createdDate;
    // modifiedDate;
    // createdBy;
    // modifiedBy;
    // isdCode;
    // additionalIsdCode;
    // companyKeyId;
    // companyTypeId;
    // companyTypeName;
    // companyTypeShortname;
}

export default CompanyDTO