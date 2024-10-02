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
      searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
      pageSize: Joi.number().required(),
      pageNumber: Joi.number().required(),
});
const validateForCertificateDataFetchWithId = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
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
    companyUrl: Joi.string().required().allow("",null),
    companyDesc: Joi.string().required().allow("",null),
    companyGst: Joi.string().required().allow("",null),
    companyLogo: Joi.string().required().allow("",null),
    awards: Joi.string().required().allow("",null),
    additionalIsdCode: Joi.string().required().allow("",null),
    additionalPhone: Joi.string().required().allow("",null),
    additionalEmail: Joi.string().required().allow("",null),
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
    searchText: Joi.string().default("").allow(''), // Allowing an empty string for search_text with a default value of ''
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
    searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
});
// VALIDATOR FOR getAllCompanies CONTROLLER FOR getAllPendingCompanies SERVICE
const validateForPendingCompaniesList = Joi.object().keys({
    searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
    approvalStatus: Joi.number().default("").allow("",null),
});

const getCompaniesListingBasedOnVcp = Joi.object().keys({
    searchText: Joi.string().default("").allow(""), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    companyTypeName: Joi.string().default("").allow(""),
    country: Joi.string().default("").allow(""),
    companyId: Joi.number().required(),
});

// Validator for getting company listing for brand
const getCompanyListingForBrandValidator = Joi.object().keys({
    searchText: Joi.string().default("").allow(''), // Allowing an empty string for search_text with a default value of ''
    pageSize: Joi.number().required(), // Validation for page size as a required number
    pageNo: Joi.number().required() // Validation for page number as a required number
})

// Validator for getting company by role
const getCompanyByRoleValidator = Joi.object().keys({
    companyTypeId: Joi.number().required() // Validation for company type ID as a required number
})

// VALIDATOR FOR getCompaniesByID CONTROLLER FOR getCertificateDataByCompanyKeyId SERVICE
const validateForForestDocument = Joi.object().keys({
    companyKeyId: Joi.number().required(),
});

const register = Joi.object().keys({
    companyName: Joi.string().required(),
    parentCompanyId: Joi.number().allow(null,''),
    parentCompanyName: Joi.string().allow(null,''),
    companyRolesIds: Joi.array().allow(null,''),
    productId: Joi.number().allow(null,''),
    conversionFactor: Joi.string().allow(null,''),
    companyTypeId: Joi.number().required(),
    address: Joi.string().allow(null,''),
    url: Joi.string().allow(null,''),
    description: Joi.string().allow(null,''),
    gst: Joi.string().required(),
    country: Joi.string().allow(null,''),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.string().required(),
    phoneNumber: Joi.number().required(),
    latitude: Joi.string().allow(null,''),
    longitude: Joi.string().allow(null,''),
    isExport: Joi.number().allow(null,''),
    referredName: Joi.string().allow(null,''),
    referredCompanyName: Joi.string().allow(null,''),
    referredEmail: Joi.string().allow(null,''),
    referredPhone: Joi.string().allow(null,''),
    isExternal: Joi.number().allow(null,''),
    emailAddress: Joi.string().required(),
    additionalPhone: Joi.string().allow(null,''),
    additionalEmail: Joi.string().allow(null,''),
    additionalIsdCode: Joi.string().allow(null,''),
    isdCode: Joi.string().allow(null,''),
    userId: Joi.number().required(),
    awards:Joi.string().allow(null,'')
});

const updateCompanyAdmin = Joi.object().keys({
    companyName: Joi.string().required().allow(null,""),
    parentCompanyId: Joi.number().allow(null,''),
    parentCompanyName: Joi.string().allow(null,''),
    companyRolesIds: Joi.array().allow(null,''),
    productId: Joi.number().allow(null,''),
    conversionFactor: Joi.string().allow(null,''),
    companyTypeId: Joi.number().required().allow(null,""),
    address: Joi.string().allow(null,''),
    url: Joi.string().allow(null,''),
    description: Joi.string().allow(null,''),
    gst: Joi.string().required().allow("",null),
    country: Joi.string().allow(null,''),
    state: Joi.string().required().allow(null,""),
    city: Joi.string().required().allow(null,""),
    zip: Joi.string().required().allow(null,""),
    phoneNumber: Joi.number().required().allow(null,""),
    latitude: Joi.string().allow(null,''),
    longitude: Joi.string().allow(null,''),
    isExport: Joi.number().allow(null,''),
    referredName: Joi.string().allow(null,''),
    referredCompanyName: Joi.string().allow(null,''),
    referredEmail: Joi.string().allow(null,''),
    referredPhone: Joi.string().allow(null,''),
    isExternal: Joi.number().allow(null,''),
    emailAddress: Joi.string().required().allow(null,""),
    additionalPhone: Joi.string().allow(null,''),
    additionalEmail: Joi.string().allow(null,''),
    additionalIsdCode: Joi.string().allow(null,''),
    isdCode: Joi.string().allow(null,''),
    userId: Joi.number().required(),
    companyId:Joi.number().required(),
    awards:Joi.string().allow(null,'')
});

const updatePendingCompanyAdmin = Joi.object().keys({
    companyName: Joi.string().required(),
    parentCompanyName: Joi.string().allow(null,''),
    companyRolesIds: Joi.array().allow(null,''),
    productId: Joi.number().allow(null,''),
    conversionFactor: Joi.string().allow(null,''),
    companyTypeId: Joi.number().required().allow(null,''),
    address: Joi.string().allow(null,''),
    url: Joi.string().allow(null,''),
    description: Joi.string().allow(null,''),
    gst: Joi.string().required().allow(null,''),
    companyBuName: Joi.string().required().allow(null,''),
    companyBuId: Joi.number().required().allow(null,''),
    parentCompanyId: Joi.number().allow('',null),
    country: Joi.string().allow(null,''),
    state: Joi.string().required().allow(null,''),
    city: Joi.string().required().allow(null,''),
    zip: Joi.string().required().allow(null,''),
    phoneNumber: Joi.string().required().allow(null,''),
    awards: Joi.string().allow(null,''),
    latitude: Joi.string().allow(null,''),
    longitude: Joi.string().allow(null,''),
    isExport: Joi.number().allow(null,''),
    referredName: Joi.string().allow(null,''),
    referredCompanyName: Joi.string().allow(null,''),
    referredEmail: Joi.string().allow(null,''),
    referredPhone: Joi.string().allow(null,''),
    isExternal: Joi.number().allow(null,''),
    emailAddress: Joi.string().required().allow(null,''),
    additionalPhone: Joi.string().allow(null,''),
    additionalEmail:Joi.string().allow(null,''),
    isdCode: Joi.string().allow(null,''),
    additionalIsdCode: Joi.string().allow(null,''),
    //userId: Joi.number().required(),
    companyId:Joi.number().required(), //companyKeyId
   // prefix: Joi.string().required(),
   // firstName: Joi.string().required(), // fName
   // lastName: Joi.string().required(), // lName
    companyTypeName: Joi.string().allow(null,''), // added
    isActive:Joi.number().required()
});
const companyName = Joi.object().keys({
    companyName: Joi.string().required(),
});

const getParentCompany = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    searchText: Joi.string().default("").allow(''), // Allowing an empty string for search_text with a default value of ''
    pageSize: Joi.number().required(), // Validation for page size as a required number
    pageNumber: Joi.number().required()
});

const approveCompany = Joi.object().keys({
    companyId: Joi.number().required(),
    status: Joi.number().required(), 
    rejectReason:Joi.string().default("").allow(''), // Validation for page size as a required number
    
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
    companyName: Joi.string().required(),
});

const upoadCertificate = Joi.object().keys({
    companyId: Joi.number().required(),
    certificateName: Joi.string().allow('', null), // allowing empty string to be passed
    certificateId : Joi.string().default("").allow(''),
    certificateIssuingBodyId: Joi.number().required(),
    dateOfIssue: Joi.string().required(), 
    userId: Joi.number().required(),
    certificateListId: Joi.number().required(),
    credentialsUrl:Joi.string().default("").allow(''),
    dateOfExpiry:Joi.string().default("").allow(''),
    credentialsId: Joi.string().default("").allow(''),
    certificatePath:Joi.string().default("").allow(''),
    otherCertName:Joi.string().default("").allow(''),
    certificateDoesNotExpireYn:Joi.string().default("").allow(''),
});

const updateCertificate = Joi.object().keys({
    companyId: Joi.number().required(),
    certificateId: Joi.number().required(), // allowing empty string to be passed
    certificateIssuingBodyId: Joi.number().required(),
    dateOfIssue: Joi.string().required(), 
    dateOfExpiry:Joi.string().allow(null,''),
    userId: Joi.number().required(),
    certificateListId: Joi.number().required(),
    credentialsUrl:Joi.string().default("").allow(''),
    dateOfExpiry:Joi.string().default("").allow(''),
    credentialsId: Joi.string().default("").allow(''),
    certificatePath:Joi.string().default("").allow(''),
    otherCertName:Joi.string().default("").allow(''),
    certificateDoesNotExpireYn:Joi.string().default("").allow(''),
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
    getCompaniesListingBasedOnVcp
}
