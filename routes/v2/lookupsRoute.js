import express from 'express';
import lookUpsController from '../../controllers/public/lookUps/lookupsController.js'

const lookUpsRoute = express.Router();
lookUpsRoute.get('/garment-types', lookUpsController.getAllGarmentTypes) //to get the garment type for tag
lookUpsRoute.get('/labels', lookUpsController.getAllLabels) // to get all the lable list for tag
lookUpsRoute.get('/product-types', lookUpsController.getProductTypes) // to get all the lable list for tag

lookUpsRoute.get("/birla-fibre", lookupsController.getBirlaFibre)
lookUpsRoute.get("/inditex-brands", lookupsController.getInditexBrands)
lookUpsRoute.get("/trf-product-types", lookupsController.getTrfProductTypes)



/*---------------------------GET EndPoints---------------------------*/

// API ENDPOINT TO GET TRACER MARKETING REGIONS
lookUpsRoute.get("/tracer-region", lookupsController.getAllTracerMarketingRegion);

export default lookUpsRoute;
