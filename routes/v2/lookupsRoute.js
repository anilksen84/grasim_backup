import express from 'express';
import lookupsController from '../../controllers/public/lookups/lookupsController.js';
const lookUpsRoute = express.Router();

/*---------------------------GET EndPoints---------------------------*/

// API ENDPOINT TO GET TRACER MARKETING REGIONS
lookUpsRoute.get("/tracer-region",lookupsController.getAllTracerMarketingRegion);

export default lookUpsRoute;