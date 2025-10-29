import { checkIfSomethingExists2 } from "../../helpers/commonFunctions.js";
import RmUserDTOMapper from "../../utils/dtoMapper/RmUserDTOMapper.js";
import RmEntityMapper from "../../utils/entityMapper/RmEntityMapper.js";
import rmDAO from "./rmDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from 'http-status';
import sequelize from "../../config/config.js"
import companyDAO from "../company/companyDAO.js";
import companyService from "../company/companyService.js";


// SERVICE TO INSERT A NEW RM
const addRm = async (data) => {

    // CHECK IF AN RM WITH THE SAME_EMAIL EXISTS
    const isEmail = await checkIfSomethingExists2('rm_users', 'rm_email', data.rmEmail.trim());

    // CHECK IF AN RM WITH THE SAME NAME EXISTS
    const isName = await checkIfSomethingExists2('rm_users', 'rm_name', data.rmName.trim())

    // THROW ERROR IF RM WITH THE SAME EMAIL ALREADY EXISTS
    if ((isEmail && isName)) {
        throw new APIError(httpStatus.CONFLICT, "Relationship Manager with the same name and email already exists")
    }

    // THROW ERROR IF RM WITH THE SAME NAME ALREADY EXISTS
    if ((isName)) {
        throw new APIError(httpStatus.CONFLICT, "Relationship Manager with the same name already exists")
    }

    // THROW ERROR IF RM WITH THE SAME EMAIL ALREADY EXISTS
    if ((isEmail)) {
        throw new APIError(httpStatus.CONFLICT, "Relationship Manager with the same email already exists")
    }

    // MAP THE DATA INTO AN ENTITY
    const rmEntity = new RmEntityMapper().map(data)

    // INSERT INTO RM TABLE
    await rmDAO.addRm(rmEntity)

    return

}

// SERVICE TO BULK INSERT NEW RM
const addRmBulk = async (data) => {
    // INITIALIZING ERROR ARRAY
    const errors = []
    // INITIALIZING RM ENTITIES 
    const rmEntities = []

    // IF THERE IS NO VALUE THEN RETURN ERROR TO  FILL ALL REQUIRED FIELDS
    if (data.length == 0) {
        errors.push({ err_message: "Please fill all required fields" });
    } else {
        for (let i = 0; i < data.length; i++) {
            const rowCount = i + 1;
            // CHECK IF AN RM WITH THE SAME_EMAIL EXISTS
            const isUser = await checkIfSomethingExists2('rm_users', 'rm_email', data[i].rmEmail.trim());

            if (isUser) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Relationship Manager with the email " + data[i].rmEmail + " already exists "
                })
            }

            // CHECK IF AN RM WITH THE SAME NAME EXISTS
            const isName = await checkIfSomethingExists2('rm_users', 'rm_name', data[i].rmName.trim())

            if (isName) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Relationship Manager with the name " + data[i].rmName + " already exists "
                })
            }

            const rmEntity = new RmEntityMapper().map(data[i])

            rmEntities.push(rmEntity)
        }


    }

    // IF THERE ARE NO ERRORS INSERTING INTO DB ONE BY ONE
    if (errors.length == 0) {
        for (let i = 0; i < rmEntities.length; i++) {

            // STARTING A TRANSACTION AS MULTIPLE VALUES ARE INSERTED
            await sequelize.transaction(async (t) => {
                await rmDAO.addRm(rmEntities[i], t)
            })
        }
        return true
    } else {
        // RETURNING ERROR AND ERROR MESSAGES
        return { status: false, errors: errors };
    }
}

// SERVICE TO BULK INSERT CRM MAPPING
const addCRMappingBulk = async (data) => {
    // INITIALIZING ERROR ARRAY
    const errors = []
    // INITIALIZING RM ENTITIES 
    const crmEntities = []

    // IF THERE IS NO VALUE THEN RETURN ERROR TO  FILL ALL REQUIRED FIELDS
    if (data.length == 0) {
        errors.push({ err_message: "Please fill all required fields" });
    } else {
        for (let i = 0; i < data.length; i++) {
            const rowCount = i + 1;
            // CHECK IF AN RM EXISTS WITH THE NAME AND GET THE ID AND ACTIVE FLAG
            const rmUser = await rmDAO.getRMIdAndStatusFromRMName(data[i].rmName);

            // CHECK IF A COMPANY EXISTS WITH THE NAME AND GET THE ID AND ACTIVE FLAG
            const company = await companyDAO.getCompanyStatusAndCompanyIdfromCompanyName(data[i].companyName)

            // IF NO COMPANY EXISTS WITH THE SAME NAME
            if (company.length == 0) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Company with the name " + data[i].companyName + " does not exist "
                })
            }

            // IF THE COMPANY EXISTS BUT IS NOT ACTIVE
            if (company.length > 0 && company[0].is_active != 1) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Company with the name " + data[i].companyName + " is not active "
                })
            }

            // IF RM USER DOESN'T EXIST
            if (rmUser.length == 0) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Relationship Manager with the name " + data[i].rmName + " does not exist "
                })
            }

            // IF RM USER EXISTS BUT IS INACTIVE
            if (rmUser.length > 0 && rmUser[0].is_active == 0) {
                errors.push({
                    err_message: "Row no # " +
                        rowCount +
                        " Relationship Manager with the name " + data[i].rmName + " is not active "
                })
            }

            // ADD THE RM_ID AND COMPANY_ID IF PRESENT
            crmEntities.push({ rmId: rmUser[0]?.rm_id, companyId: company[0]?.company_id })
        }


    }

    // IF THERE ARE NO ERRORS INSERTING INTO DB ONE BY ONE
    if (errors.length == 0) {

        // MAPPING THROUGH ALL THE ELEMENTS IN THE ARRAY
        for (let i = 0; i < crmEntities.length; i++) {
            // STARTING A TRANSACTION
            await sequelize.transaction(async (t) => {

                // CHECK IF THERE EXISTS ANY EXISTING CRM MAPPING
                const exists = await rmDAO.getCompanyRMMapping(crmEntities[i]?.companyId)
                // IF ANY ENTRY EXISTS WHICH ISN'T THE SAME RM_ID REMOVE THE LATEST ENTRY
                if (exists.length > 0) {
                    // CHECK IF THE RM_ID IN THE RETURNED CASES AND SENT ARE SAME AND IF SAME DON'T DELETE AND RETURN
                    if (exists[0].rm_id == crmEntities[i].rmId) {
                        return
                    }
                    // DELETE IF THE RM_IDs ARE DIFFERENT
                    await rmDAO.deleteCompanyRMMapping(exists[0].rm_id, crmEntities[i].companyId, t)

                    // INSERT A NEW ENTRY INTO THE TABLE ONLY IF RM_ID EXISTS
                    if (crmEntities[i].rmId) {
                        await rmDAO.insertIntoCompanyRMMapping(crmEntities[i].companyId, crmEntities[i].rmId, t)
                    }
                } else {
                    // INSERT A NEW ENTRY INTO THE TABLE 
                    await rmDAO.insertIntoCompanyRMMapping(crmEntities[i].companyId, crmEntities[i].rmId, t)

                }
            })
        }

        // // MAPPING TO ADD TO COMPANY HISTORY
        for (let i = 0; i < crmEntities.length; i++) {
            // STARTING A TRANSACTION
            await sequelize.transaction(async (t) => {
                await companyService.createCompanyHistory(crmEntities[i]?.companyId, t)
            })
        }
        return true

    }
    else {
        // RETURNING ERROR AND ERROR MESSAGES
        return { status: false, errors: errors };
    }

}

// SERVICE TO LIST ALL USERS FOR ADMIN
const listRmUsers = async (results) => {

    // CONDITION TO CHECK IF THE API IS CALLED FOR LISTING OR FOR EXPORTING
    // IF PAGE NUMBER PASSED IS 0 THEN IT IS CONSIDERED FOR EXPORT
    if (results.rmStatus === 2) {
        results.rmStatus = 0
    }

    if (results.pageSize != 0) {
        const recordEndCount = results.pageNumber * results.pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - results.pageSize; // GETTING START COUNT FROM START COUNT
        const rmUsers = await rmDAO.getAllRmUsers(results.searchText, results.pageSize, recordStartCount, results.rmStatus)
        const rmDTO = rmUsers.map((rm) => new RmUserDTOMapper().map(rm)) // DTO MAPPING
        const totalRecords = await rmDAO.getTotalRmUsersCount(results.searchText, results.rmStatus) // GET TOTAL COUNT
        return [rmDTO, totalRecords[0].count] // RETURNING DATA AND TOTAL COUNT
    } else {
        // CONDITION FOR EXPORT
        const data = await rmDAO.getAllRMUsersForExport(results.searchText, results.rmStatus)
        const rmUser = data.map((p) => new RmUserDTOMapper().map(p))
        return [rmUser, rmUser.length]

    }
}

// SERVICE TO LIST ALL RM USERS FOR DROPDOWN SELECTION IN COMPANY
const listRmUsersCompany = async () => {

    // GET ALL THE RM USERS
    const rmUsers = await rmDAO.getAllRmUsersCompany()

    // MAP INTO A DTO AND RETURN
    const rmDTO = rmUsers.map((rm) => new RmUserDTOMapper().map(rm)) // DTO MAPPING
    return [rmDTO]
}

// SERVICE TO GET RM BY RM_ID
const getRmUserById = async (results) => {

    // GET RM USER BY RM_ID
    const rmuser = await rmDAO.getRmUserById(results.rmId)

    // MAP INTO A DTO AND RETURN
    const rmDTO = rmuser.map((rm) => new RmUserDTOMapper().map(rm)) // DTO MAPPING
    return rmDTO;
}


// SERVICE TO UPDATE RM DETIALS
const updateRm = async (data) => {

    const rmEntity = new RmEntityMapper().map(data) //ENTITY MAPPING

    // UPDATING RM DETAILS
    // STARTING A TRANSACTION TO ROLLBACK IF ANY ERROR
    await sequelize.transaction(async (t) => {
        await rmDAO.updateRm(rmEntity, t)

        // CHECKING IF RM IS MADE AS INACTIVE AND THEN REMOVING ALL MAPPING IN THAT CASE
        if (rmEntity.is_active == 0) {
            await rmDAO.deleteAllCompanyRMMappingByRMId(rmEntity, t)
            return
        }
    })

    return
}

// SERVICE TO UPDATE COMPANY_RM_MAPPING TABLE
const updateCompanyRmMapperTable = async (value, t) => {

    // CHECK IF THE COMPANY HAS ANY EXISTING MAPPING WITH A RM
    const exists = await rmDAO.getCompanyRMMapping(value?.companyId)

    // IF ANY ENTRY EXISTS WHICH ISN'T THE SAME RM_ID REMOVE THE LATEST ENTRY
    if (exists.length > 0) {
        // CHECK IF THE RM_ID IN THE RETURNED CASES AND SENT ARE SAME AND IF SAME DON'T DELETE AND RETURN
        if (exists[0].rm_id == value.rmId) {
            return
        }
        // DELETE IF THE RM_IDs ARE DIFFERENT
        await rmDAO.deleteCompanyRMMapping(exists[0].rm_id, value.companyId, t)

        // INSERT A NEW ENTRY INTO THE TABLE ONLY IF RM_ID EXISTS
        if (value.rmId) {
            await rmDAO.insertIntoCompanyRMMapping(value.companyId, value.rmId, t)
        }
    } else {
        // IF NULL IS PASSED AS RM_ID WHICH MEANS REMOVAL OF RM,
        //  DELETE THAT ENTRY
        if (!value.rmId) {
            await rmDAO.deleteAllCompanyRMMapping(value.companyId)
        }

        else {
            // INSERT A NEW ENTRY INTO THE TABLE 
            await rmDAO.insertIntoCompanyRMMapping(value.companyId, value.rmId, t)
        }
    }

    return
}

// SERVICE TO CHECK IF RM WITH THE SAME EMAIL EXISTS OR NOT
const checkRMExistsWithSameEmail = async (value) => {

    // GET THE COUNT OF THE NUMBER OF RMs WITH THE SAME EMAIL ID
    const count = await rmDAO.checkRMExistsWithSameEmail(value)

    // IF COUNT IS GREATER THAN 0 RETURN TRUE ELSE FALSE
    if (count.length > 0) {
        return Number(count[0].count) > 0
    }

    return false

}


// SERVICE TO CHECK IF RM WITH THE SAME NAME EXISTS OR NOT
const checkRMExistsWithSameName = async (value) => {

    // GET THE COUNT OF THE NUMBER OF RMs WITH THE SAME NAME
    const count = await rmDAO.checkRMExistsWithSameName(value)

    // IF COUNT IS GREATER THAN 0 RETURN TRUE ELSE FALSE
    if (count.length > 0) {
        return count[0].count > 0
    }

    return false

}

// GET RM USERS EMAIL AND NOTIFY MAILS BY COMPANY ID
const getRMUsersAndNotifyEmailsFromCompanyId = async (companyId, status, trfId) => {
    // console.log(companyId)
    let cId = companyId
    if (status == "reject" || status == "submit") {
        const idList = await companyDAO.getCompanyIdFromTrfId(trfId)
        cId = idList[0]?.company_key_id
    }
    const rmEmails = await rmDAO.getRMUsersAndNotifyEmailsFromCompanyId(cId)
    const emailString = rmEmails
        .flatMap(item => [item.rm_email, item.rm_notify_mail].filter(Boolean))
        .join(', ');
    return emailString
}




export default {
    addRm, addRmBulk, listRmUsers, getRmUserById, updateRm,
    listRmUsersCompany, updateCompanyRmMapperTable,
    checkRMExistsWithSameEmail, checkRMExistsWithSameName, addCRMappingBulk,
    getRMUsersAndNotifyEmailsFromCompanyId
}