import express from 'express';
import registerRoute from './registerRoute.js'
import lookUpsRoute from './lookupsRoute.js';
import authRoute from './authRoute.js'
import shipmentController from '../../controllers/shipment/shipmentController.js';
import tracerTestController from '../../controllers/tracerTest/tracerTestController.js';
import AuditTrailController from '../../controllers/auditTrail/AuditTrailController.js';
import bannerController from '../../controllers/banner/bannerController.js';

const publicRoute = express.Router();

//LOOKUPS
publicRoute.use("/lookups", lookUpsRoute)

// DUMMY LOGIN AND LOGOUT
publicRoute.use("/dummy/auth", authRoute)

//register
publicRoute.use("/register", registerRoute)

//PUBLIC GEOLOCATION
publicRoute.get("/audit-trail/:assetsId", shipmentController.getShipmentIdByAssetsId)

publicRoute.get("/auditDisplay", AuditTrailController.getAuditDisplay);

//TracerTest Qr code
//publicRoute.get("/tracer-test/:id", tracerTestController.viewTracerTest);
publicRoute.get("/tracer-test/:id", tracerTestController.getAllTracerTRFById);

// API TO GET THE CONSTANT PRIORITY OF ALL THE BANNERS;
publicRoute.get("/banners/priority-list", bannerController.getBannerPriorityList)

export default publicRoute;