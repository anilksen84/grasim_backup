import express from 'express';
import lookUpsRoute from './lookupsRoute.js';

const publicRoute = express.Router();
publicRoute.use("/lookups", lookUpsRoute)

export default publicRoute;