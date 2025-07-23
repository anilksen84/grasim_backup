import express from 'express';
import lookUpsController from '../../controllers/public/lookUps/lookupsController.js'
 
const lookUpsRoute = express.Router();
lookUpsRoute.get('/garment-types', lookUpsController.getAllGarmentTypes) //to get the garment type for tag
lookUpsRoute.get('/labels', lookUpsController.getAllLabels) // to get all the lable list for tag
lookUpsRoute.get('/product-types', lookUpsController.getProductTypes) // to get all the lable list for tag
lookUpsRoute.get('/company-types', lookUpsController.getCompanyTypes)
lookUpsRoute.get('/company-types-register', lookUpsController.getCompanyTypesRegister)
lookUpsRoute.get('/company-access', lookUpsController.getCompanyAccess)
lookUpsRoute.get('/tracer-region',lookUpsController.getAllTracerMarketingRegion)// to get all trcaer region
lookUpsRoute.get('/birla-fibre', lookUpsController.getBirlaFibre)
lookUpsRoute.get('/liva-logos', lookUpsController.getAllLivaLogos) //to get the logos list type for tag
lookUpsRoute.get('/courier-name', lookUpsController.getCourierNames) //to get the courier name list for trf

export default lookUpsRoute;