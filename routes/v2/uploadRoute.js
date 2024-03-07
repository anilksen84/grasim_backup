import express from 'express'
import fileUpload from 'express-fileupload'
import uploadController from '../../controllers/upload/uploadController.js'
import authHandler from '../../middlewares/authHandler.js'

const upload = express.Router()
upload.use(fileUpload())
upload.use(authHandler.checkTokenValidation)

upload.post("/", uploadController.uploadFile)
upload.post('/image', uploadController.uploadImage)
upload.post('/pdf', uploadController.uploadPdf)

export default upload