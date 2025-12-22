import { checkIfSomethingExists, checkIfSomethingExists2, getNextIdToInsert } from "../../helpers/commonFunctions.js";
import UserDTOMapper from "../../utils/dtoMapper/UserDTOMapper.js";
import UserEntityMapper from "../../utils/entityMapper/UserEntityMapper.js";
import userDAO from "./userDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from 'http-status';
import bcrypt from 'bcryptjs';

const listUsers = async (results) => {
    const recordEndCount = results.pageNumber * results.pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - results.pageSize;
    if(results.userStatus === 2){
        results.userStatus = 0 
    } // GETTING START COUNT FROM START COUNT
    const users = await userDAO.getAllUsers(results.searchText, results.pageSize, recordStartCount,results.userStatus)
    const usersDTO = users.map((user) => new UserDTOMapper().map(user))
    const totalRecords = await userDAO.getTotalUsersCount(results.searchText,results.userStatus)
    return [usersDTO, totalRecords[0].count]
}

const listUsersforCompany = async (results) => {
    console.log(results)
    const recordEndCount = results.pageNumber * results.pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - results.pageSize; // GETTING START COUNT FROM START COUNT
    const users = await userDAO.getAllUsersListing(results.searchText, results.pageSize, recordStartCount, results.companyId)
    const usersDTO = users.map((user) => new UserDTOMapper().map(user))
    const totalRecords = await userDAO.getAllUsersListingCount(results.searchText, results.companyId)
    return [usersDTO, totalRecords[0].count]
}

// SERVICE TO GET USER DETAILS BY USER ID
const getUserById = async (results) => {
    const user = await userDAO.getUserById(results.userId)
    const userDTO = user.map((user) => new UserDTOMapper().map(user))
    if (userDTO.length > 0) {
        userDTO[0].userId = results.userId;
    }
    else {
        userDTO[0].userId = null
    }
    return userDTO;
}

// SERVICE TO GET USER DETAILS BY USER EMAIL
const getUserByEmail = async (results) => {
    console.log(results)
    const user = await userDAO.getUserByEmail(results.email)
    const userDTO = user.map((user) => new UserDTOMapper().map(user))
    return userDTO;
}



// SERVICE TO CREATE A USER
const addUser = async (data) => {
    // const isUser = await checkIfSomethingExists('users', 'email', data.email); // CHECK IF USER WITH SAME EMAIL IS PRESENT
    const isUser = await checkIfSomethingExists2('users', 'email', data.email); // CHECK IF USER WITH SAME EMAIL IS PRESENT
    if (isUser) { throw new APIError(httpStatus.CONFLICT, "User already exists") } // THROW ERROR

    const id = await getNextIdToInsert('user_id', 'users'); // GET NEXT USER ID TO INSERT
    data.userId = id
    var salt = bcrypt.genSaltSync(10);
    var hash = bcrypt.hashSync(data.password, salt);
    data.hash = hash
    const userEntity = new UserEntityMapper().map(data)
    await userDAO.addUser(userEntity)
    return

}

const updateUser = async (data) => {

    const userEntity = new UserEntityMapper().map(data)
    await userDAO.updateUser(userEntity)
    return

}

const updateUserDetails = async (data) => {

    const userEntity = new UserEntityMapper().map(data)
    await userDAO.updateUserDetails(userEntity)
    return

}

const updateUserManagementDetails = async (data) => {

    const userEntity = new UserEntityMapper().map(data)
    await userDAO.updateUserManagementDetails(userEntity)
    return

}


const deleteUser = async (results) => {
    return await userDAO.deleteUser(results)
}



const getUserList = async (results) => {
    return await userDAO.getUserList(results)
}


const changePassword = async (data) => {

    const userDetails = await userDAO.getPassword(data)

    if (!bcrypt.compareSync(data.oldPassword, userDetails[0].password)) {
        throw new APIError(httpStatus.UNAUTHORIZED, "Old password is not correct. Please try again")
    }

    if (data.oldPassword === data.newPassword) {
        throw new APIError(httpStatus.UNAUTHORIZED, "Old Password and New Password must be different")
    }

    if (data.newPassword != data.confirmPassword) {
        throw new APIError(httpStatus.UNAUTHORIZED, "NEW PASSWORD AND CONFIRM PASSWORD NOT MATCHED")
    }

    // const password = "Admin@123"

    const pass = data.newPassword; // Replace with the actual password

    var salt = bcrypt.genSaltSync(10);
    var hash = bcrypt.hashSync(pass, salt);
    data.hashPassword = hash
    //const userEntity = new UserEntityMapper().map(data)
    await userDAO.changePassword(data)
    return

}


const checkUser = async (values) => {


    var isUser = await userDAO.checkUser(values)
    var data = []
    if (isUser[0].count > 0) {
        data = [{ "exists": "Yes" }]
        return data;
    } else {
        data = [{ "exists": "No" }]
        return data;
    }


};
// SERVICE TO UPDATE THE LOGIN TIME
const updateLoginTime = async (results) => {
   // console.log('current_login1',results)
    await userDAO.updateLoggedInTime({userId:results.userId,lastLogin:results.lastLogin})
    
    return true;
}

const updateEmailNotification = async (data) => {

    await userDAO.updateEmailNotification(data)
    return

}

const updateEmailNotificationAdmin = async (data) => {

    await userDAO.updateEmailNotificationAdmin(data)
    return

}



export default { listUsers, getUserById, addUser, deleteUser, updateUser, getUserByEmail, updateUserDetails, listUsersforCompany, updateUserManagementDetails, changePassword, checkUser , getUserList , updateLoginTime, updateEmailNotification,updateEmailNotificationAdmin}