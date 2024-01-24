import express from 'express';
import userController from '../../controllers/user/userController.js'
const user = express.Router();

user.get("/", userController.getUsers)

user.get("/:userId", userController.getUserById)

user.post("/", userController.addUser)

user.delete("/:userId", userController.deleteUser)

export default user;
