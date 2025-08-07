import express from 'express';
import rmController from '../../controllers/rmUser/rmController.js'
import authHandler from '../../middlewares/authHandler.js';
const rmUser = express.Router();
rmUser.use(authHandler.checkTokenValidation)


// rmUser.get("/listing", rmController.getUsersListing)
rmUser.get("/all-rm-users", rmController.getAllRmUsersCompany)

rmUser.get("/exists", rmController.checkRMExist)

rmUser.get("/:rmId", rmController.getRmUserById)

rmUser.post("/", authHandler.checkAdmin, rmController.addRm)

rmUser.put("/:rmId", rmController.updateRm)

rmUser.get("/", rmController.getRmUsers)



// user.get("/userExists", userController.checkUser)

// user.get("/details", userController.getUserDetails)

// user.get("/user-list", userController.getUserList)

// user.get("/", userController.getUsers)

// user.delete("/:userId", authHandler.checkAdmin, userController.deleteUser)

// user.put("/", userController.updateUserDetails)

// user.patch("/user-managment", userController.updateUserManagementDetails)

// user.patch("/change-password", userController.changePassword)

export default rmUser; 