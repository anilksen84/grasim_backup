import express from 'express';
import validate from 'express-validation';
import { getAllCompany } from "../../controllers/company/companyController.js"

const router = express.Router();

router.get("/", getAllCompany);


export default router