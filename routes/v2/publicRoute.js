import express from 'express';
import lookUpsRoute from './lookUpsRoute.js';

const publicRoute = express.Router();
publicRoute.use("/lookups", lookUpsRoute)

export default publicRoute;