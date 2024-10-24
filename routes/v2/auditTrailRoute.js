import express from "express"
import AuditTrailController from "../../controllers/auditTrail/AuditTrailController.js";
import authHandler from '../../middlewares/authHandler.js'
const auditTrailRoute = express.Router()
//endpoint for getAllstocksLotforCompany

auditTrailRoute.use(authHandler.checkTokenValidation)
auditTrailRoute.get("/auditDisplay", AuditTrailController.getAuditDisplay);

auditTrailRoute.get("/", AuditTrailController.getAuditListing);

auditTrailRoute.put("/auditDisplay", AuditTrailController.updateAuditListing);

// Route to get the audit trail data from the blockchain
auditTrailRoute.get("/blockchain-data/:assetId", AuditTrailController.getAuditDataFromBlockchain);

export default auditTrailRoute;