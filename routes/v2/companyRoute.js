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
company.patch("/", companyController.patchCompany) // pass Id in the parameter

// TODO : TO CHECK IF IT IS CALLED EXTERNALLY IN FUTURE
// CALLED IN /vcp_company_detail
// company.get("/:companyKeyId/role-ids", companyController.getCompanyRoleIds)  // called internally to get the roles of an integrated player 
company.get("/:companyKeyId/role-ids", companyController.getCompanyRoleIds)

//company.get(/) with optional parameter of type=partner 
// TODO : WILL UPDATE THE ENDPOINT ON BASIS OF ROLE IN FUTURE
company.get("/vcp/admin", companyController.getCompanyListingBasedOnVCPForAdmin)

//company.get(/) with optional parameter of type=partner
// TODO : WILL UPDATE THE ENDPOINT ON BASIS OF ROLE IN FUTURE
company.get("/vcp", companyController.getCompanyListingBasedOnVCP)


company.get("/partner-roles", companyController.getVcpPartnerCompanyTypes)

// pass type as optional parameter and pass the companyId from the auth object
company.get("/buyer-companies", companyController.getBuyerCompanies)
company.get("/history", companyController.getCompanyHistory)

// NOT CALLED
company.get("/brand", companyController.getCompanyListingForBrand)

// REMOVE BY IN THE URL
company.get("/by-role/:companyTypeId", companyController.getCompanyByRole)

company.get("/:companyKeyId", companyController.getCompanyDetail)



export default company