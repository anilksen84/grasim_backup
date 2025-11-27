import rmValidator from "./rmValidator.js";
import rmService from "./rmService.js";
import { BUSINESS_UNIT, USERS } from "../../helpers/commonStrings.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
const filePath = fileURLToPath(import.meta.url);


// CONTROLLER TO ADD RM USER
const addRm = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addRm`, {
        filepath: filePath,
    });

    // VALIDATING REQUEST BODY
    const results = await rmValidator.addRmValidator.validateAsync(req.body);

    // SERVICE TO ADD NEW RM
    await rmService.addRm(results);

    res.send({
        success: USERS.SUCCESS,
        msg: USERS.CREATED,
        data: USERS.CREATED_CODE,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} addRm`, {
        filepath: filePath,
    });
};


// CONTROLLER FOR GET REQUESTS
const getRmUsers = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getRmUsers`, {
        filepath: filePath,
    });

    // VALIDATE INPUT
    const results = await rmValidator.listRmUsersValidator.validateAsync(
        req.query
    );

    // GET DATA AND TOTAL RECORD COUNT
    const [data, totalRecords] = await rmService.listRmUsers(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
        totalRecords: totalRecords,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getRmUsers`, {
        filepath: filePath,
    });
};


// CONTROLLER TO GET ALL RM_USERS FOR DROPDOWN IN COMPANY PAGE
const getAllRmUsersCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getAllRmUsersCompany`, {
        filepath: filePath,
    });

    // SERVICE CALL TO LIST ALL RM USERS
    const data = await rmService.listRmUsersCompany();
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getAllRmUsersCompany`, {
        filepath: filePath,
    });
};


// CONTROLLER TO GET RM BY RM_ID
const getRmUserById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getRmUserById`, {
        filepath: filePath,
    });
    // VALIDATE INPUT
    const results = await rmValidator.rmIDvalidator.validateAsync(req.params);

    // SERVICE CALL
    const data = await rmService.getRmUserById(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getRmUserById`, {
        filepath: filePath,
    });
};


// CONTROLLER TO UPDATE RM USER
const updateRm = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateRm`, {
        filepath: filePath,
    });

    // VALIDATE INPUT
    const results = await rmValidator.updateRmValidator.validateAsync({
        rmId: req.params.rmId,
        rmPrefix: req.body.rmPrefix,
        rmName: req.body.rmName,
        rmEmail: req.body.rmEmail,
        rmIsd: req.body.rmIsd,
        rmPhoneNumber: req.body.rmPhoneNumber,
        rmNotifyEmail: req.body.rmNotifyEmail,
        isActive: req.body.isActive
    }
    );

    // SERVICE CALL TO UPDATE RM DETAILS
    await rmService.updateRm(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} updateRm`, {
        filepath: filePath,
    });
};


// CONTROLLER TO VALIDATE RM USER INPUT
const checkRMExist = async (req, res) => {
    const type = req.query?.type

    // CHECK ON THE BASIS OF EMAIL
    if (type === "email") {
        const email = req.query?.value
        const exists = await rmService.checkRMExistsWithSameEmail(email)

        res.send({
            success: true,
            msg: BUSINESS_UNIT.FETCHED_SUCCESS_MESSAGE,
            data: exists
        })

        return
    }

    // CHECK ON THE BASIS OF NAME
    if (type === "name") {
        const name = req.query?.value
        const exists = await rmService.checkRMExistsWithSameName(name)

        res.send({
            success: true,
            msg: BUSINESS_UNIT.FETCHED_SUCCESS_MESSAGE,
            data: exists
        })

        return
    }

    // IF NEITHER RETURN ERROR
    res.status(404).send({
        success: false,
        msg: BUSINESS_UNIT.NOT_FOUND,
        data: null,
    });
}



export default {

    addRm,
    getRmUsers,
    getRmUserById,
    updateRm,
    getAllRmUsersCompany,
    checkRMExist
};