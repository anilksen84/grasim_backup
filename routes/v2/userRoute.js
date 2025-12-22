import express from 'express';
import userController from '../../controllers/user/userController.js'
import authHandler from '../../middlewares/authHandler.js';
const user = express.Router();
user.use(authHandler.checkTokenValidation)

user.get("/userExists", userController.checkUser)

user.get("/details", userController.getUserDetails)

user.get("/listing", userController.getUsersListing)

user.get("/user-list", userController.getUserList) //todo

user.get("/:userId", userController.getUserById)

user.get("/", userController.getUsers)

user.post("/", authHandler.checkAdmin, userController.addUser)

user.delete("/:userId", authHandler.checkAdmin, userController.deleteUser)

user.patch("/", userController.updateUser)

user.put("/", userController.updateUserDetails)

user.patch("/user-managment", userController.updateUserManagementDetails)

user.patch("/change-password", userController.changePassword)

user.patch("/email-notification", userController.updateEmailNotification)

user.patch("/user-notification/:userId", authHandler.checkAdmin, userController.updateNotificationStatusAdmin)

export default user; 