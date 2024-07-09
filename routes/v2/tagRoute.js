import express from 'express';
import  tagController  from "../../controllers/tag/tagController.js"
import authHandler from '../../middlewares/authHandler.js'

const tag = express.Router();

tag.use(authHandler.checkTokenValidation)
tag.patch("/:tagId", tagController.patchTags);
tag.get("/:tagId", tagController.getTagDispatchDetails)
tag.get("/",tagController.getTags);
tag.post("/",tagController.postTags);
tag.patch("/certificate-name", tagController.updateCertificateName);
tag.get("/:tagId/logos/:livaId", tagController.getTagLivaLogo);
tag.get("/:tagId/path", tagController.getPdfFileName)
tag.get('/download/pdf', tagController.downloadPdf)

export default tag