import express from 'express'
import forestController from '../../controllers/forest/forestController.js'
import authHandler from '../../middlewares/authHandler.js'

const forest = express.Router()

forest.use(authHandler.checkTokenValidation)
forest.get("/", forestController.getForests)
forest.post("/", authHandler.checkAdmin, forestController.createForest)
forest.patch("/:forestId", authHandler.checkAdmin, forestController.updateForestStatus)
forest.get('/mapping', authHandler.checkAdmin, forestController.getForestPulpMappings) //to get the forest pulp mapping list for admin
forest.post('/:forestId/pulps/:pulpId', authHandler.checkAdmin, forestController.createForestPulpMapping) //to create new pulp and forest mapping
forest.delete('/:forestId/pulps/:pulpId', authHandler.checkAdmin, forestController.deleteForestPulpMapping) //to delete the forest pulp mapping.

export default forest