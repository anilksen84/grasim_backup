import express from 'express'
import processLossController from '../../controllers/processLoss/processLossController.js'

const processLossRouter = express.Router()

processLossRouter.get("/", processLossController.getProcessLoss)

processLossRouter.patch("/:processLossId", processLossController.updateProcessLossValue)



export default processLossRouter