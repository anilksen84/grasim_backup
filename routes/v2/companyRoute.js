import express from 'express';
import companyController from "../../controllers/company/companyController.js"

const company = express.Router();

company.get("/:companyId", companyController.getCompanyById)

company.get("/type/:companyTypeId", companyController.getCompaniesByTypeId)

company.delete("/:companyId", companyController.deleteCompany)

company.put("/:companyId", companyController.updateCompany)



export default company