import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)
// VALIDATOR FOR getCompanyBUbyBUId CONTROLLER
const companyIDvalidator = Joi.object().keys({
    companyId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

const companyTypeIDvalidator = Joi.object().keys({
    companyTypeId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

// VALIDATOR FOR getCompaniesByID CONTROLLER FOR getCertificateDataByCompanyKeyId SERVICE
const validateForCertificateDataFetch = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    searchText: Joi.string().default("").allow("").trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
});
const validateForCertificateDataFetchWithId = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    searchText: Joi.string().default("").allow("").trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    certificateId: Joi.number().required(),
});

// VALIDATOR FOR deleteCompany CONTROLLER
const deleteCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false })

const updateCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyUrl: Joi.string().required().allow("", null).trim(),
    companyDesc: Joi.string().required().allow("", null).trim(),
    companyGst: Joi.string().required().allow("", null).trim(),
    companyLogo: Joi.string().required().allow("", null).trim(),
    awards: Joi.string().required().allow("", null).trim(),
    additionalIsdCode: Joi.string().required().allow("", null).trim(),
    additionalPhone: Joi.string().required().allow("", null).trim(),
    additionalEmail: Joi.string().required().allow("", null).trim(),
    userId: Joi.number().required()
}).options({ abortEarly: false })


// VALIDATOR FOR updateExternalCompanyToNormal CONTROLLER
const updateExternalCompanyToNormalValidator = Joi.object().keys({
    companyKeyId: Joi.number().required(), // Validation for company key ID as a required number
    userId: Joi.number().required() // Validation for user ID as a required number
})

// Validator for retrieving company role IDs
const getCompanyRoleIdsValidator = Joi.object().keys({
    companyKeyId: Joi.number().required() // Validation for company key ID as a required number
})

// Validator for processing calendar template
const processCalTempValidator = Joi.object().keys({
    orderId: Joi.number().required() // Validation for order ID as a required number
})

// VALIDATOR FOR Link Parent Company
const linkParentCompanyValidator = Joi.object().keys({
    companyKeyId: Joi.number().required(), // Validation for company key ID as a required number
    parentCompanyId: Joi.number().required() // Validation for parent company ID as a required number
})

// Validator for getting company listing based on VCP for admin
const getCompanyListingBasedOnVCPForAdminValidator = Joi.object().keys({
    searchText: Joi.string().default("").allow('').trim(), // Allowing an empty string for search_text with a default value of ''
    inCompanyType: Joi.string().required(), // Validation for company type as a required string
    inCountry: Joi.string().required(), // Validation for country as a required string
    pageSize: Joi.number().required(), // Validation for page size as a required number
    pageNo: Joi.number().required(), // Validation for page number as a required number
    inCompanyKeyId: Joi.number().required() // Validation for company key ID as a required number
})

// VALIDATOR FOR GET COMPANY DETAIL
const getCompanyDetailValidator = Joi.object().keys({
    companyId: Joi.number().required() // Validation for company key ID as a required number
})

// Validator for getting VCP partner company types
const getVcpPartnerCompanyTypesValidator = Joi.object().keys({
    inCompanyKeyId: Joi.number().required() // Validation for company key ID as a required number
})

// VALIDATOR FOR getAllCompanies CONTROLLER FOR getAllActiveCompanies SERVICE
const validateForActiveCompaniesList = Joi.object().keys({
    searchText: Joi.string().default("").allow("").trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
});
// VALIDATOR FOR getAllCompanies CONTROLLER FOR getAllPendingCompanies SERVICE
const validateForPendingCompaniesList = Joi.object().keys({
    searchText: Joi.string().default("").allow("").trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
    approvalStatus: Joi.number().default("").allow("", null),
});

const getCompaniesListingBasedOnVcp = Joi.object().keys({
    searchText: Joi.string().default("").allow("").trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
    companyId: Joi.number().required(),
    companyTypeId: Joi.number().required(),
    userId: Joi.number().required(),
    isDummy: Joi.string().required()
});

// Validator for getting company listing for brand
const getCompanyListingForBrandValidator = Joi.object().keys({
    searchText: Joi.string().default("").allow('').trim(), // Allowing an empty string for search_text with a default value of ''
    pageSize: Joi.number().required(), // Validation for page size as a required number
    pageNo: Joi.number().required() // Validation for page number as a required number
})

// Validator for getting company by role
const getCompanyByRoleValidator = Joi.object().keys({
    companyTypeId: Joi.number().required(), // Validation for company type ID as a required number
    isDummy: Joi.string().required() // Adding isDummy key to the validator for excluding dummy users for real users login only - Changes made on: 02.05.25
})

// VALIDATOR FOR getCompaniesByID CONTROLLER FOR getCertificateDataByCompanyKeyId SERVICE
const validateForForestDocument = Joi.object().keys({
    companyKeyId: Joi.number().required(),
});

const register = Joi.object().keys({
    companyName: Joi.string().max(300).required().trim(),
    parentCompanyId: Joi.number().allow(null, ''),
    parentCompanyName: Joi.string().max(300).allow(null, '').trim(),
    companyRolesIds: Joi.array().allow(null, ''),
    productId: Joi.number().allow(null, ''),
    conversionFactor: Joi.string().allow(null, '').trim(),
    companyTypeId: Joi.number().required(),
    address: Joi.string().max(300).allow(null, '').trim(),
    url: Joi.string().max(300).allow(null, '').trim(),
    description: Joi.string().max(500).allow(null, '').trim(),
    gst: Joi.string().max(100).required(),
    country: Joi.string().allow(null, ''),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.string().max(10).required(),
    phoneNumber: Joi.string().required(),
    latitude: Joi.string().allow(null, ''),
    longitude: Joi.string().allow(null, ''),
    isExport: Joi.number().allow(null, ''),
    referredName: Joi.string().allow(null, '').trim(),
    referredCompanyName: Joi.string().allow(null, '').trim(),
    referredEmail: Joi.string().allow(null, '').trim(),
    referredPhone: Joi.string().allow(null, '').trim(),
    isExternal: Joi.number().allow(null, ''),
    emailAddress: Joi.string().required().trim(),
    additionalPhone: Joi.string().allow(null, '').trim(),
    additionalEmail: Joi.string().allow(null, '').trim(),
    additionalIsdCode: Joi.string().allow(null, '').trim(),
    isdCode: Joi.string().allow(null, '').trim(),
    userId: Joi.number().required(),
    awards: Joi.string().allow(null, '')
});

const updateCompanyAdmin = Joi.object().keys({
    companyName: Joi.string().required().allow(null, "").trim(),
    parentCompanyId: Joi.number().allow(null, ''),
    parentCompanyName: Joi.string().allow(null, '').trim(),
    companyRolesIds: Joi.array().allow(null, ''),
    productId: Joi.number().allow(null, ''),
    conversionFactor: Joi.string().allow(null, '').trim(),
    companyTypeId: Joi.number().required().allow(null, ""),
    address: Joi.string().allow(null, '').trim(),
    url: Joi.string().allow(null, '').trim(),
    description: Joi.string().allow(null, '').trim(),
    gst: Joi.string().required().allow("", null).trim(),
    country: Joi.string().allow(null, ''),
    state: Joi.string().required().allow(null, ""),
    city: Joi.string().required().allow(null, ""),
    zip: Joi.string().required().allow(null, "").trim(),
    phoneNumber: Joi.string().required().allow(null, ""),
    latitude: Joi.string().allow(null, '').trim(),
    longitude: Joi.string().allow(null, '').trim(),
    isExport: Joi.number().allow(null, ''),
    referredName: Joi.string().allow(null, '').trim(),
    referredCompanyName: Joi.string().allow(null, '').trim(),
    referredEmail: Joi.string().allow(null, '').trim(),
    referredPhone: Joi.string().allow(null, '').trim(),
    isExternal: Joi.number().allow(null, ''),
    emailAddress: Joi.string().required().allow(null, "").trim(),
    additionalPhone: Joi.string().allow(null, '').trim(),
    additionalEmail: Joi.string().allow(null, '').trim(),
    additionalIsdCode: Joi.string().allow(null, '').trim(),
    isdCode: Joi.string().allow(null, '').trim(),
    userId: Joi.number().required(),
    companyId: Joi.number().required(),
    rmId: Joi.number().allow(null),
    awards: Joi.string().allow(null, '').trim()
});

const updatePendingCompanyAdmin = Joi.object().keys({
    companyName: Joi.string().required().trim(),
    parentCompanyName: Joi.string().allow(null, '').trim(),
    companyRolesIds: Joi.array().allow(null, ''),
    productId: Joi.number().allow(null, ''),
    conversionFactor: Joi.string().allow(null, '').trim(),
    companyTypeId: Joi.number().required().allow(null, ''),
    address: Joi.string().allow(null, '').trim(),
    url: Joi.string().allow(null, '').trim(),
    description: Joi.string().allow(null, '').trim(),
    gst: Joi.string().required().allow(null, '').trim(),
    companyBuName: Joi.string().required().allow(null, '').trim(),
    companyBuId: Joi.number().required().allow(null, ''),
    parentCompanyId: Joi.number().allow('', null),
    country: Joi.string().allow(null, ''),
    state: Joi.string().required().allow(null, ''),
    city: Joi.string().required().allow(null, ''),
    zip: Joi.string().required().allow(null, '').trim(),
    phoneNumber: Joi.string().required().allow(null, '').trim(),
    awards: Joi.string().allow(null, '').trim(),
    latitude: Joi.string().allow(null, '').trim(),
    longitude: Joi.string().allow(null, '').trim(),
    isExport: Joi.number().allow(null, ''),
    referredName: Joi.string().allow(null, '').trim(),
    referredCompanyName: Joi.string().allow(null, '').trim(),
    referredEmail: Joi.string().allow(null, '').trim(),
    referredPhone: Joi.string().allow(null, '').trim(),
    isExternal: Joi.number().allow(null, ''),
    emailAddress: Joi.string().required().allow(null, '').trim(),
    additionalPhone: Joi.string().allow(null, '').trim(),
    additionalEmail: Joi.string().allow(null, '').trim(),
    isdCode: Joi.string().allow(null, '').trim(),
    additionalIsdCode: Joi.string().allow(null, '').trim(),
    //userId: Joi.number().required(),
    companyId: Joi.number().required(),
    rmId: Joi.number().allow(null),//companyKeyId
    // prefix: Joi.string().required(),
    // firstName: Joi.string().required(), // fName
    // lastName: Joi.string().required(), // lName
    companyTypeName: Joi.string().allow(null, '').trim(), // added
    isActive: Joi.number().required()
});
const companyName = Joi.object().keys({
    companyName: Joi.string().required(),
});

const getParentCompany = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim(), // Allowing an empty string for search_text with a default value of ''
    pageSize: Joi.number().required(), // Validation for page size as a required number
    pageNumber: Joi.number().required()
});

const approveCompany = Joi.object().keys({
    companyId: Joi.number().required(),
    status: Joi.number().required(),
    rejectReason: Joi.string().default("").allow('').trim(), // Validation for page size as a required number

});

const deleteCertificate = Joi.object().keys({
    companyId: Joi.number().required(),
    // searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
    userId: Joi.number().required(),
    certificateId: Joi.number().required(),
});

const createExtVendorCompany = Joi.object().keys({
    companyId: Joi.number().required(),
    // searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
    userId: Joi.number().required(),
    companyName: Joi.string().required().trim(),
});

const upoadCertificate = Joi.object().keys({
    companyId: Joi.number().required(),
    certificateName: Joi.string().allow('', null).trim(), // allowing empty string to be passed
    certificateId: Joi.string().default("").allow(''),
    certificateIssuingBodyId: Joi.number().required(),
    dateOfIssue: Joi.string().required(),
    userId: Joi.number().required(),
    certificateListId: Joi.number().required(),
    credentialsUrl: Joi.string().default("").allow('').trim(),
    dateOfExpiry: Joi.string().default("").allow(''),
    credentialsId: Joi.string().default("").allow(''),
    certificatePath: Joi.string().default("").allow(''),
    otherCertName: Joi.string().default("").allow(''),
    certificateDoesNotExpireYn: Joi.string().default("").allow(''),
});

const updateCertificate = Joi.object().keys({
    companyId: Joi.number().required(),
    certificateId: Joi.number().required(), // allowing empty string to be passed
    certificateIssuingBodyId: Joi.number().required(),
    dateOfIssue: Joi.string().required(),
    dateOfExpiry: Joi.string().allow(null, ''),
    userId: Joi.number().required(),
    certificateListId: Joi.number().required(),
    credentialsUrl: Joi.string().default("").allow('').trim(),
    dateOfExpiry: Joi.string().default("").allow(''),
    credentialsId: Joi.string().default("").allow(''),
    certificatePath: Joi.string().default("").allow(''),
    otherCertName: Joi.string().default("").allow(''),
    certificateDoesNotExpireYn: Joi.string().default("").allow(''),
});

const getCompanyProfile = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required(),    
    
});

export default {
    createExtVendorCompany,
    updateCertificate,
    upoadCertificate,
    deleteCertificate,
    approveCompany,
    companyIDvalidator,
    deleteCompanyValidator,
    updateCompanyValidator,
    companyTypeIDvalidator,
    updateExternalCompanyToNormalValidator,
    getCompanyRoleIdsValidator,
    processCalTempValidator,
    linkParentCompanyValidator,
    getCompanyListingBasedOnVCPForAdminValidator,
    getCompanyDetailValidator,
    getVcpPartnerCompanyTypesValidator,
    getCompanyListingForBrandValidator,
    getCompanyByRoleValidator,
    validateForCertificateDataFetch,
    validateForCertificateDataFetchWithId,
    validateForForestDocument,
    validateForActiveCompaniesList,
    validateForPendingCompaniesList,
    register,
    companyName,
    updateCompanyAdmin,
    getParentCompany,
    updatePendingCompanyAdmin,
    getCompaniesListingBasedOnVcp,
    getCompanyProfile
}
