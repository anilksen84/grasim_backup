import express from 'express';
import registerRoute from './registerRoute.js'
import lookUpsRoute from './lookupsRoute.js';
import authRoute from './authRoute.js'
import shipmentController from '../../controllers/shipment/shipmentController.js';

const publicRoute = express.Router();

//LOOKUPS
publicRoute.use("/lookups", lookUpsRoute)

// DUMMY LOGIN AND LOGOUT
publicRoute.use("/dummy/auth", authRoute)

//register
publicRoute.use("/register", registerRoute)

//PUBLIC GEOLOCATION
publicRoute.get("/audit-trail/:assetsId", shipmentController.getShipmentIdByAssetsId)

export default publicRoute;