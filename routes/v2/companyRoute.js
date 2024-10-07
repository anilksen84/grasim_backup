import express from 'express'
import companyController from '../../controllers/company/companyController.js';
import authHandler from '../../middlewares/authHandler.js';

const company = express.Router();
company.use(authHandler.checkTokenValidation)

company.get("/type/:companyTypeId", companyController.getCompaniesByTypeId)

company.delete("/:companyId", authHandler.checkAdmin, companyController.deleteCompany)

company.delete("/certificate/:certificateId", companyController.deleteCertificate)
company.put("/update-certificate", companyController.updateCertificate)
company.get("/cert-list", companyController.getCertList)
// --------------------------------------------------------------------

// Routes for Link Parent Company, Update External to Normal Company
company.patch("/:companyId", companyController.patchCompany)

//company.patch("/approveCompany", companyController.approveCompany)

// TODO : TO CHECK IF IT IS CALLED EXTERNALLY IN FUTURE
// CALLED IN /vcp_company_detail
// company.get("/:companyKeyId/role-ids", companyController.getCompanyRoleIds)  // called internally to get the roles of an integrated player 
company.get("/:companyKeyId/role-ids", companyController.getCompanyRoleIds)

company.get("/companyBuExists", companyController.checkCompanyBuName)
// TODO : WILL UPDATE THE ENDPOINT ON BASIS OF ROLE IN FUTURE
company.get("/vcp/admin", companyController.getCompanyListingBasedOnVCPForAdmin)


// TODO : WILL UPDATE THE ENDPOINT ON BASIS OF ROLE IN FUTURE
company.get("/vcp", companyController.getCompanyListingBasedOnVCP)


company.get("/history", companyController.getCompanyHistory)

// NOT CALLED
company.get("/brand", companyController.getCompanyListingForBrand)


company.get("/role/:companyTypeId", companyController.getCompanyByRole)

company.get("/role-dummy/:companyTypeId", companyController.getCompanyByRoleDummy)

company.get("/exists", companyController.checkCompanyName)

company.get("/perentCompany", companyController.getParentCompany)
company.get("/getCompanyProfile", companyController.getCompanyProfile)
company.get("/:companyId", companyController.getCompanyById)


company.post("/upload-certificate", companyController.uploadCertificate)

company.get("/:id/documents", companyController.getForestDocumentsByID);

company.get("/", companyController.getCompany); // TO BE COMMON TO THE getCompany

company.post("/", authHandler.checkAdmin, companyController.createCompany)

company.post("/create-ext-vendor-company", companyController.createExtVendorCompany)

company.put("/", authHandler.checkAdmin, companyController.updateCompanyAdmin)

company.put("/pending", authHandler.checkAdmin, companyController.updatePendingCompanyAdmin)

company.put("/:companyId", authHandler.checkAdmin, companyController.updateCompany)






export default company