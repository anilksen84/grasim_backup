import express from 'express'
import authenticationController from '../../controllers/public/authentication/authenticationController.js'

const authRouter = express.Router()

authRouter.post("/login", authenticationController.login)

export default authRouter