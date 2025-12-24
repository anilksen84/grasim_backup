import userValidator from "./userValidator.js";
import userService from "./userService.js";
import { EMAIL_SUBJECTS, USERS } from "../../helpers/commonStrings.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import emailController from "../email/emailController.js";
import axios from "axios";
import { getKeyCloakAdminURL } from "../../helpers/commonFunctions.js";
import { deleteKeycloakUser, getKeyCloakUser, getKeyCloakUserByUserId, updateKeyCloakUser } from "../../helpers/keycloakFunctions.js";
const filePath = fileURLToPath(import.meta.url);

//  CONTROLLER USED TO FETCH ALL THE USERS FOR ADMIN
const getUsers = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getUsers`, {
        filepath: filePath,
    });
    const results = await userValidator.listUsersValidator.validateAsync(
        req.query
    );
    const [data, totalRecords] = await userService.listUsers(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
        totalRecords: totalRecords,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getUsers`, {
        filepath: filePath,
    });
};

const getUsersListing = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getUsersListing`, {
        filepath: filePath,
    });
    req.query.userId = req.user.userId;
    req.query.companyId = req.user.companyId;
    const results = await userValidator.listUsersCompanyValidator.validateAsync(
        req.query
    );
    const [data, totalRecords] = await userService.listUsersforCompany(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
        totalRecords: totalRecords,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getUsersListing`, {
        filepath: filePath,
    });
};

//  CONTROLLER USED TO FETCH USERS BY ID FOR ADMIN
const getUserById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getUserById`, {
        filepath: filePath,
    });
    const results = await userValidator.userIDvalidator.validateAsync(req.params);
    console.log("getUserById ", results)
    const data = await userService.getUserById(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getUserById`, {
        filepath: filePath,
    });
};

//  CONTROLLER USED TO FETCH USERS BY ID FOR ADMIN
const getUserDetails = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getUserDetails`, {
        filepath: filePath,
    });
    const data = await userService.getUserById(req.user);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.SUCCESS_MSG,
        data: data,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getUserDetails`, {
        filepath: filePath,
    });
};

// CONTROLLER TO CREATE USER
const addUser = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addUser`, {
        filepath: filePath,
    });
    const results = await userValidator.addUserValidator.validateAsync(req.body);
    const data = await userService.addUser(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.CREATED,
        data: USERS.CREATED_CODE,
    });
    let emailData = {
        firstName: results.firstName,
        password: results.password,
        email: results.email,
        user_create: true,
        subject: `${EMAIL_SUBJECTS.USER_REGISTERED} ${results.firstName} ${results.lastName}`,
    };
    emailController.sendEmail(emailData);
    logger.info(`${LoggerMessages.infoMessages.exited} addUser`, {
        filepath: filePath,
    });
};

const updateUser = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateUser`, {
        filepath: filePath,
    });
    const results = await userValidator.updateUserValidator.validateAsync(
        req.body
    );
    console.log('Results is', results)
    const data = await userService.updateUser(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} updateUser`, {
        filepath: filePath,
    });
};

const updateUserDetails = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateUserDetails`, {
        filepath: filePath,
    });
    const results = await userValidator.updateUserDetailsValidator.validateAsync(
        req.body
    );
    const data = await userService.updateUserDetails(results);
    // FUNCTION TO UPDATE A USER BY ADMIN PASSING THE TOKEN AND THE REQUIRED DATA
    const userPresent = await getKeyCloakUserByUserId(req.headers["authorization"], results.userId)

    console.log(userPresent.data, "userPresent")
    await updateKeyCloakUser(req.headers["authorization"], results)

    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} updateUserDetails`, {
        filepath: filePath,
    });
};

const updateUserManagementDetails = async (req, res) => {
    logger.info(
        `${LoggerMessages.infoMessages.entered} updateUserManagementDetails`,
        { filepath: filePath }
    );
    // req.body.userId = req.user.userId
    const results = await userValidator.updateUserManagementDetails.validateAsync(
        req.body
    );
    const data = await userService.updateUserManagementDetails(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(
        `${LoggerMessages.infoMessages.exited} updateUserManagementDetails`,
        { filepath: filePath }
    );
};

// CONTROLLER TO CREATE USER
const deleteUser = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteUser`, {
        filepath: filePath,
    });
    const results = await userValidator.userIDvalidator.validateAsync(req.params);
    await userService.deleteUser(results);

    // FUNCTION TO DELETE A KEYCLOAK USER BY PASSING IN THE HEADERS AND USER ID
    await deleteKeycloakUser(req.headers["authorization"], results.userId)

    res.send({
        success: USERS.SUCCESS,
        msg: USERS.DELETED,
        data: {
            id: results.id,
        },
    });
    logger.info(`${LoggerMessages.infoMessages.exited} deleteUser`, {
        filepath: filePath,
    });
};

const changePassword = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} changePassword`, {
        filepath: filePath,
    });
    req.body.userId = req.user.userId;
    const results = await userValidator.changePassword.validateAsync(req.body);
    await userService.changePassword(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.CHANGE,

    })
    logger.info(`${LoggerMessages.infoMessages.exited} changePassword`, { filepath: filePath })
}


const checkUser = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} checkUser`, { filepath: filePath })
    // req.body.userId = req.user.userId
    const results = await userValidator.checkUser.validateAsync(req.query)
    const data = await userService.checkUser(results)
    res.send({
        error: 0,
        data: data,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} checkUser`, { filepath: filePath })
}


const getUserList = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getUserList`, { filepath: filePath })
    const result = await userService.getUserList();
    await userService.updateLoginTime({ userId: req.user.userId, lastLogin: req.user.lastLogin })
    res.send({
        error: 0,
        data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} getUserList`, { filepath: filePath })
  };

// Added feature to update email notification ON/OFF from user side
  const updateEmailNotification = async (req, res) => {
    logger.info(
        `${LoggerMessages.infoMessages.entered} updateEmailNotification`,
        { filepath: filePath }
    );
     req.body.userId = req.user.userId
    const results = await userValidator.updateEmailNotification.validateAsync(
        req.body
    );
    const data = await userService.updateEmailNotification(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(
        `${LoggerMessages.infoMessages.exited} updateEmailNotification`,
        { filepath: filePath }
    );
};

// Added feature to update email notification ON/OFF from Admin side
const updateNotificationStatusAdmin = async (req, res) => {
    logger.info(
        `${LoggerMessages.infoMessages.entered} updateNotificationStatus`,
        { filepath: filePath }
    );
    req.params.txnStatus = req.body.txnStatus
    req.params.trfStatus = req.body.trfStatus
    
    const results = await userValidator.updateEmailNotificationAdmin.validateAsync(
        req.params
    );
    const data = await userService.updateEmailNotificationAdmin(results);
    res.send({
        success: USERS.SUCCESS,
        msg: USERS.UPDATED,
        data: true,
    });
    logger.info(
        `${LoggerMessages.infoMessages.exited} updateNotificationStatus`,
        { filepath: filePath }
    );
};


export default {
    getUsers,
    getUserById,
    addUser,
    deleteUser,
    getUserDetails,
    updateUser,
    updateUserDetails,
    getUsersListing,
    updateUserManagementDetails,
    changePassword,
    checkUser,
    getUserList,
    updateEmailNotification,
    updateNotificationStatusAdmin
}