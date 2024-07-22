// const Joi = require('joi');
import Joi from 'joi'

const listUsersValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('') // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

const listUsersCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('') // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

// VALIDATOR FOR getUserDetails CONTROLLER 
const userIDvalidator = Joi.object().keys({
    userId: Joi.number().required()
}).options({ abortEarly: false })


// VALIDATOR FOR CREATE USER
const updateUserDetailsValidator = Joi.object().keys({
    prefix: Joi.string().allow(null,'').allow(null,''),
    firstName: Joi.string().required().allow(null,''),
    lastName: Joi.string().required().allow(null,''),
    email: Joi.string().required().allow(null,''), // EMAIL VALIDATION
    isdCode: Joi.string().allow('',null),
    phoneNumber: Joi.string().required().allow(null,''),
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
    prefix: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string()
        .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(), // EMAIL VALIDATION
    isdCode: Joi.string().required(),
    phoneNumber: Joi.string().required(),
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
    prefix: Joi.string().allow(null,''),
    firstName: Joi.string().required().allow(null,''),
    lastName: Joi.string().required().allow(null,''),
   // additionalPhone: Joi.string().required(),
    userId:Joi.number().required(),
    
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



export default { checkUser,listUsersValidator, userIDvalidator, addUserValidator ,updateUserValidator,updateUserDetailsValidator,listUsersCompanyValidator,updateUserManagementDetails,changePassword}