import express from 'express'
import pulpController from '../../controllers/pulp/pulpController.js'
import authHandler from '../../middlewares/authHandler.js'

const pulp = express.Router()

pulp.use(authHandler.checkTokenValidation)
pulp.get("/", pulpController.getPulps)
pulp.post("/", authHandler.checkAdmin, pulpController.createPulp)
pulp.patch("/:pulpId", authHandler.checkAdmin, pulpController.updatePulpStatus)
pulp.get('/mapping', authHandler.checkAdmin, pulpController.getPulpFibreMappings) //to get the pulp forest mapping list for admin
pulp.post('/:pulpId/fibres/:fibreId', authHandler.checkAdmin, pulpController.createPulpFibreMapping) //to create new pulp and forest mapping
pulp.delete('/:pulpId/fibres/:fibreId', authHandler.checkAdmin, pulpController.deletePulpFibreMapping) //to delete the pulp forest mapping.


export default pulp