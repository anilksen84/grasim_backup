import express from 'express';
import userController from '../../controllers/user/userController.js'
import authHandler from '../../middlewares/authHandler.js';
const user = express.Router();
user.use(authHandler.checkTokenValidation)

user.get("/", userController.getUsers)

user.get("/:userId", userController.getUserById)

user.post("/", userController.addUser)

user.delete("/:userId", userController.deleteUser)

export default user;
