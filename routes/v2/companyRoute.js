import express from 'express';
import companyController from "../../controllers/company/companyController.js"
import authHandler from '../../middlewares/authHandler.js';

const company = express.Router();
company.use(authHandler.checkTokenValidation)

// company.get("/:companyId", companyController.getCompanyById)

company.get("/type/:companyTypeId", companyController.getCompaniesByTypeId)

company.delete("/:companyId", companyController.deleteCompany)

company.put("/:companyId", companyController.updateCompany)

// --------------------------------------------------------------------
company.patch("/", companyController.patchCompany)  
company.get("/:companyKeyId/role-ids", companyController.getCompanyRoleIds) 
company.get("/vcp/admin", companyController.getCompanyListingBasedOnVCPForAdmin)  
company.get("/vcp",companyController.getCompanyListingBasedOnVCP) 
company.get("/partner-roles", companyController.getVcpPartnerCompanyTypes) 
company.get("/buyer-companies",companyController.getBuyerCompanies) 
company.get("/history", companyController.getCompanyHistory)  
company.get("/brand", companyController.getCompanyListingForBrand) 
company.get("/by-role/:companyTypeId", companyController.getCompanyByRole)  
company.get("/:companyKeyId", companyController.getCompanyDetail)  



export default company