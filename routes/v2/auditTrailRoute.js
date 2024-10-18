import express from "express"
import AuditTrailController from "../../controllers/auditTrail/AuditTrailController.js";
import authHandler from '../../middlewares/authHandler.js'
const auditTrailRoute = express.Router()
// auditTrailRoute.use(authHandler.checkTokenValidation)


auditTrailRoute.get("/",AuditTrailController.getAuditListing) ;

//endpoint for getAllstocksLotforCompany
auditTrailRoute.get("/auditDisplay",AuditTrailController.getAuditDisplay);

auditTrailRoute.put("/auditDisplay",AuditTrailController.updateAuditListing);

// Route to get the audit trail data from the blockchain
auditTrailRoute.get("/blockchain-data/:assetId", AuditTrailController.getAuditDataFromBlockchain);

export default auditTrailRoute;