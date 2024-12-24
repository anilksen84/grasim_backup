import express from "express"
import VideosController from "../../controllers/videos/VideosController.js"
import authHandler from '../../middlewares/authHandler.js'
const videosRoute = express.Router()
videosRoute.use(authHandler.checkTokenValidation)



videosRoute.get("/", VideosController.getVideosByCompany);



export default videosRoute;