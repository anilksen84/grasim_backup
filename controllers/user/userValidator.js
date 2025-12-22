// const Joi = require('joi');
import Joi from 'joi'

const listUsersValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim() ,
    userStatus: Joi.number().allow(''), // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

const listUsersCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim()  // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

// VALIDATOR FOR getUserDetails CONTROLLER 
const userIDvalidator = Joi.object().keys({
    userId: Joi.number().required()
}).options({ abortEarly: false })


// VALIDATOR FOR CREATE USER
const updateUserDetailsValidator = Joi.object().keys({
    prefix: Joi.string().allow(null,'').trim() ,
    firstName: Joi.string().required().allow(null,'').trim() ,
    lastName: Joi.string().required().allow(null,'').trim() ,
    email: Joi.string().required().allow(null,'').trim() , // EMAIL VALIDATION
    isdCode: Joi.string().allow('',null),
    phoneNumber: Joi.string().required().allow(null,'').trim() ,
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    notifyUsersEmail: Joi.string().allow(''),
    userType: Joi.string().required().allow(null,''),
    viewAccess: Joi.number().max(1).required(),
    editAccess: Joi.number().max(1).required(),
    isActive: Joi.number().max(1).required(),
    deleteAccess: Joi.number().max(1).required()
    
}).options({ abortEarly: false })

const checkUser = Joi.object().keys({
    
    email: Joi.string().required(), // EMAIL VALIDATION
   
    
}).options({ abortEarly: false })

const addUserValidator = Joi.object().keys({
    prefix: Joi.string().allow('', null).trim() ,
    firstName: Joi.string().required().trim() ,
    lastName: Joi.string().required().trim() ,
    email: Joi.string().required().trim() , // EMAIL VALIDATION
    isdCode: Joi.string().required().trim() ,
    phoneNumber: Joi.string().required().trim() ,
    password: Joi.string().required(),
    companyId: Joi.number().required(),
    isActive: Joi.number().max(1).required(),
    notifyUsersEmail: Joi.string().allow(''),
    userType: Joi.string().required(),
    viewAccess: Joi.number().max(1).required(),
    editAccess: Joi.number().max(1).required(),
    deleteAccess: Joi.number().max(1).required()
}).options({ abortEarly: false })


const updateUserValidator = Joi.object().keys({
    prefix: Joi.string().allow(null,'').trim() ,
    firstName: Joi.string().required().allow(null,'').trim() ,
    lastName: Joi.string().required().allow(null,'').trim() ,
   // additionalPhone: Joi.string().required(),
    userId:Joi.number().required(),
    phoneNumber: Joi.string().required().allow(null,'').trim(),
    emailAddress: Joi.string().required().allow(null,'').trim(),
    additionalPhone: Joi.string().allow(null,'').trim(),
    isdCode: Joi.string().allow(null,'').trim(),
    additionalIsdCode: Joi.string().allow(null,'').trim(),
    
}).options({ abortEarly: false })

const updateUserManagementDetails = Joi.object().keys({
 
    deleteAccess: Joi.number().required(),
    editAccess: Joi.number().required(),
    userId: Joi.number().required(),
    userType: Joi.string().required(),
    
}).options({ abortEarly: false })

const changePassword = Joi.object().keys({
 
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().required(),
    confirmPassword: Joi.string().required(),
    userId: Joi.number().required(),
    
    
}).options({ abortEarly: false })

const updateEmailNotification = Joi.object().keys({
 
    status: Joi.number().valid(0, 1).required(),
    userId: Joi.number().required(),
    type: Joi.string().required()
    
    
}).options({ abortEarly: false })

const updateEmailNotificationAdmin = Joi.object().keys({
 
    txnStatus: Joi.number().valid(0, 1).required(),
    trfStatus: Joi.number().valid(0, 1).required(),
    userId: Joi.number().required(),
    
    
}).options({ abortEarly: false })





export default { checkUser,listUsersValidator, userIDvalidator, addUserValidator ,updateUserValidator,updateUserDetailsValidator,listUsersCompanyValidator,updateUserManagementDetails,changePassword,updateEmailNotification,updateEmailNotificationAdmin}