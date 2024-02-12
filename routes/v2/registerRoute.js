import express from 'express'
import registerController from '../../controllers/public/register/registerController.js'

const registerRouter = express.Router()

registerRouter.post("/", registerController.register)

//registerRouter.post("/logout", authenticationController.logout)

export default registerRouter