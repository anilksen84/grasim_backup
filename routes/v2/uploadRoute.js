import express from 'express'
import fileUpload from 'express-fileupload'
import uploadController from '../../controllers/upload/uploadController.js'

const upload = express.Router()
upload.use(fileUpload())

upload.post("/", uploadController.uploadFile)

export default upload