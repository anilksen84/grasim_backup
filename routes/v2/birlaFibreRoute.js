import express from 'express'
import birlaFibreController from '../../controllers/birlaFibre/birlaFibreController.js'
import authHandler from '../../middlewares/authHandler.js'

const birlaFibre = express.Router()

birlaFibre.use(authHandler.checkTokenValidation)
birlaFibre.get("/", birlaFibreController.getBirlaFibres)
birlaFibre.post("/", authHandler.checkAdmin, birlaFibreController.createBirlaFibre)
birlaFibre.patch("/:id", authHandler.checkAdmin, birlaFibreController.updateBirlaFibreStatus)
//birlaFibre.get('/mapping', authHandler.checkAdmin, birlaFibreController.getFibrePulpMappings) //to get the fibre pulp mapping list for admin

export default birlaFibre