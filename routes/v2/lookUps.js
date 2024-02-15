import express from 'express';
import {getAllGarmentTypes , getAllLabels,getProductTypes} from '../../controllers/public/lookUps/lookUpsController.js'

const lookUpsRoute = express.Router();
lookUpsRoute.get('/garment-types', getAllGarmentTypes) //to get the garment type for tag
lookUpsRoute.get('/labels', getAllLabels) // to get all the lable list for tag
lookUpsRoute.get('/product-types', getProductTypes) // to get all the lable list for tag

export default lookUpsRoute;