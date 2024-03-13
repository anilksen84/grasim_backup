import express from 'express';
import userController from '../../controllers/user/userController.js'
import authHandler from '../../middlewares/authHandler.js';
const user = express.Router();
user.use(authHandler.checkTokenValidation)

user.get("/details", userController.getUserDetails)

user.get("/:userId", userController.getUserById)

user.get("/", userController.getUsers)

user.post("/", userController.addUser)

user.delete("/:userId", userController.deleteUser)

user.patch("/", userController.updateUser)

export default user;