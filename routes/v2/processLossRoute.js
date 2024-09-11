import express from 'express'
import processLossController from '../../controllers/processLoss/processLossController.js'
import authHandler from '../../middlewares/authHandler.js'

const processLossRouter = express.Router()

processLossRouter.use(authHandler.checkTokenValidation)

processLossRouter.get("/", processLossController.getProcessLoss)

processLossRouter.patch("/", authHandler.checkAdmin, processLossController.updateProcessLossValue)



export default processLossRouter