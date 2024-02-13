import express from 'express'
import registerController from '../../controllers/public/register/registerController.js'

const registerRouter = express.Router()

registerRouter.post("/", registerController.register)

registerRouter.get("/checkCompany", registerController.checkCompanyName)

registerRouter.get("/checkUser", registerController.checkUserExists)


export default registerRouter