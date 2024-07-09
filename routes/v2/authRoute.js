import express from 'express'
import authenticationController from '../../controllers/public/authentication/authenticationController.js'

const authRouter = express.Router()

authRouter.post("/login", authenticationController.login)

authRouter.post("/refresh", authenticationController.refreshToken)
authRouter.post("/key-cloak/:email", authenticationController.verifyPassword)

authRouter.get("/key-cloak/:email", authenticationController.getUserbyEmail)

authRouter.post("/logout", authenticationController.logout)

export default authRouter