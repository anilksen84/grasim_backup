// const Joi = require('joi');
import Joi from 'joi'

const validIsd = [
    "1", "7", "20", "27", "30", "31", "32", "33", "34", "36", "39", "40", "41", "43", "44", "45", "46", "47", "48", "49",
    "51", "52", "53", "54", "0055", "55", "56", "57", "58", "60", "61", "62", "63", "64", "65", "66", "81", "82", "84", "86",
    "90", "91", "92", "93", "94", "95", "98", "211", "212", "213", "216", "218", "220", "221", "222", "223", "224", "225",
    "226", "227", "228", "229", "230", "231", "232", "233", "234", "235", "236", "237", "238", "239", "240", "241", "242",
    "243", "244", "245", "246", "248", "249", "250", "251", "252", "253", "254", "255", "256", "257", "258", "260", "261",
    "262", "263", "264", "265", "266", "267", "268", "269", "290", "291", "297", "298", "299", "350", "351", "352", "353",
    "354", "355", "356", "357", "358", "359", "370", "371", "372", "373", "374", "375", "376", "377", "378", "379", "380",
    "381", "382", "383", "385", "386", "387", "389", "420", "421", "423", "500", "501", "502", "503", "504", "505", "506",
    "507", "508", "509", "590", "591", "592", "593", "594", "595", "596", "597", "598", "599", "670", "672", "673", "674",
    "675", "676", "677", "678", "679", "680", "681", "682", "683", "685", "686", "687", "688", "689", "690", "691", "692",
    "850", "852", "853", "855", "856", "870", "880", "886", "960", "961", "962", "963", "964", "965", "966", "967", "968",
    "970", "971", "972", "973", "974", "975", "976", "977", "992", "993", "994", "995", "996", "998", "+1-242", "+1-246",
    "+1-264", "+1-268", "+1-284", "+1-340", "+1-345", "+1-441", "+1-473", "+1-649", "+1-664", "+1-670", "+1-671", "+1-684",
    "1721", "+1-758", "+1-767", "+1-784", "+1-868", "+1-869", "+1-876", "+358-18", "+44-1481", "+44-1534", "+44-1624",
    "+1-787 and 1-939", "+1-809 and 1-829"
]



const listRmUsersValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim(),  // ALLOWING TO PASS '' FOR search_text
    rmStatus: Joi.number().allow('').required(), // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

const listUsersCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim()  // ALLOWING TO PASS '' FOR search_text
}).options({ abortEarly: false })

// VALIDATOR FOR getUserDetails CONTROLLER 
const rmIDvalidator = Joi.object().keys({
    rmId: Joi.number().required()
}).options({ abortEarly: false })


// VALIDATOR FOR CREATE USER
const updateUserDetailsValidator = Joi.object().keys({
    prefix: Joi.string().allow(null, '').trim(),
    firstName: Joi.string().required().allow(null, '').trim(),
    lastName: Joi.string().required().allow(null, '').trim(),
    email: Joi.string().required().allow(null, '').trim(), // EMAIL VALIDATION
    isdCode: Joi.string().allow('', null),
    phoneNumber: Joi.string().required().allow(null, '').trim(),
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    notifyUsersEmail: Joi.string().allow(''),
    userType: Joi.string().required().allow(null, ''),
    viewAccess: Joi.number().max(1).required(),
    editAccess: Joi.number().max(1).required(),
    isActive: Joi.number().max(1).required(),
    deleteAccess: Joi.number().max(1).required()

}).options({ abortEarly: false })

const checkUser = Joi.object().keys({

    email: Joi.string().required(), // EMAIL VALIDATION


}).options({ abortEarly: false })

const addRmValidator = Joi.object().keys({
    rmPrefix: Joi.string().required().trim(),
    rmName: Joi.string().required().trim(),
    rmEmail: Joi.string().required().trim(), // EMAIL VALIDATION
    rmIsd: Joi.string().required().trim(),
    rmPhoneNumber: Joi.string().required().trim(),
    rmNotifyEmail: Joi.string().allow(''),
    isActive: Joi.number().valid(1, 0).required()

}).options({ abortEarly: false })

const addRmBulkValidator = Joi.object().keys({
    rmPrefix: Joi.string().required("Relationship Manager Prefix is Required").trim().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.empty":
                    err.message = "Relationship Manager Prefix is Required";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    rmName: Joi.string().regex(/^[a-zA-Z0-9 ]+$/, { invert: false }).max(100).min(3).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Relationship Manager Name CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                case "string.pattern.base":
                    err.message = "Relationship Manager Name - Only A-Z, a-z, 0-9 are allowed";
                    break;
                case "string.empty":
                    err.message = "Relationship Manager Name is required";
                    break;
                case "string.max":
                    err.message = "Relationship Manager Name must be at most 100 characters";
                    break;
                case "string.min":
                    err.message = "Relationship Manager Name must be at least 3 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    rmEmail: Joi.string().regex(/^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/, { invert: false }).max(200).min(4).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Invalid Relationship Manager Email format. Example: example@example.com";
                    break;
                case "string.empty":
                    err.message = "Relationship Manager Email is required";
                    break;
                case "string.max":
                    err.message = "Relationship Manager Email must be at most 100 characters";
                    break;
                case "string.min":
                    err.message = "Relationship Manager Email must be at least 4 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    rmIsd: Joi.string().trim().valid(...validIsd).required().trim().min(1).error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.empty":
                    err.message = "ISD code is required";
                    break;
                case "string.max":
                    err.message = "ISD code is required";
                    break;
                case "string.min":
                    err.message = "ISD code is required";
                    break;
                case 'any.only':
                    err.message = 'Invalid ISD code'
                default:
                    break;
            }
        });
        return errors;
    }),
    rmPhoneNumber: Joi.string().regex(/^[0-9]+$/, { invert: false }).max(20).min(8).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Relationship Manager Phone Number format is incorrect - Only 0-9 are allowed";
                    break;
                case "string.empty":
                    err.message = "Relationship Manager Phone Number is required";
                    break;
                case "string.max":
                    err.message = "Relationship Manager Phone Number must be at most 20 characters";
                    break;
                case "string.min":
                    err.message = "Relationship Manager Phone Number must be at least 8 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    rmNotifyEmail: Joi.string().regex(/^([\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7})(,\s*([\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}))*$/, { invert: false }).max(200).min(4).trim().allow('').error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Invalid Relationship Manager Notify Email format. Example: example@example.com";
                    break;
                case "string.empty":
                    err.message = "Relationship Manager Notify Email is required";
                    break;
                case "string.max":
                    err.message = "Relationship Manager Notify Email must be at most 100 characters";
                    break;
                case "string.min":
                    err.message = "Relationship Manager Notify Email must be at least 4 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    isActive: Joi.number().required()
        .messages({
            'any.required': 'Amount is required.',
            'number.base': 'Relationship Manager Status is required.',
        }),


}).options({ abortEarly: false })

const updateRmValidator = Joi.object().keys({
    rmPrefix: Joi.string().allow(null, '').trim(),
    rmName: Joi.string().required().allow(null, '').trim(),
    isActive: Joi.number().valid(0, 1).required(),
    rmId: Joi.number().required(),
    rmPhoneNumber: Joi.string().required().allow(null, '').trim(),
    rmEmail: Joi.string().required().allow(null, '').trim(),
    rmNotifyEmail: Joi.string().allow(null, '').trim(),
    rmIsd: Joi.string().allow(null, '').trim(),

}).options({ abortEarly: false })

const updateUserManagementDetails = Joi.object().keys({

    deleteAccess: Joi.number().required(),
    editAccess: Joi.number().required(),
    userId: Joi.number().required(),
    userType: Joi.string().required(),

}).options({ abortEarly: false })


// VALIDATOR FOR COMPANY_RM BULK UPLOAD
const companyRMBulkUpdateValidator = Joi.object().keys({

    companyName: Joi.string().max(100).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Company Name CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                case "string.pattern.base":
                    err.message = "Company Name - Only A-Z, a-z, 0-9 are allowed";
                    break;
                case "string.empty":
                    err.message = "Company Name is required";
                    break;
                case "string.max":
                    err.message = "Company Name must be at most 100 characters";
                    break;
                case "string.min":
                    err.message = "Company Name must be at least 3 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    rmName: Joi.string().max(100).min(3).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Relationship Manager Name CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                case "string.pattern.base":
                    err.message = "Relationship Manager Name - Only A-Z, a-z, 0-9 are allowed";
                    break;
                case "string.empty":
                    err.message = "Relationship Manager Name is required";
                    break;
                case "string.max":
                    err.message = "Relationship Manager Name must be at most 100 characters";
                    break;
                case "string.min":
                    err.message = "Relationship Manager Name must be at least 3 characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),

}).options({ abortEarly: false })





export default {
    checkUser, listRmUsersValidator, rmIDvalidator, addRmValidator,
    updateRmValidator, updateUserDetailsValidator, listUsersCompanyValidator,
    updateUserManagementDetails, addRmBulkValidator, companyRMBulkUpdateValidator
}
