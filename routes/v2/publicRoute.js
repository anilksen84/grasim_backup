import express from 'express';
import lookUpsRoute from './lookupsRoute.js';
import authRoute from './authRoute.js'
const publicRoute = express.Router();
publicRoute.use("/lookups", lookUpsRoute)
publicRoute.use("/auth", authRoute)

export default publicRoute;