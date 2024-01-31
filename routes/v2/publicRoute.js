import express from 'express';
const lookups = express.Router();
import {getAllGarmentType , getAllLableList,getProductType} from '../../controllers/public/lookups/lookupsController.js'

lookups.get('/garment', getAllGarmentType) //to get the garment type for tag
lookups.get('/lable-list', getAllLableList) // to get all the lable list for tag
lookups.get('/product-type', getProductType) // to get all the lable list for tag
//export default lookups;
import lookUpsRoute from './lookupsRoute.js';
import authRoute from './authRoute.js'
const publicRoute = express.Router();
publicRoute.use("/lookups", lookUpsRoute)

// DUMMY LOGIN AND LOGOUT
publicRoute.use("/dummy/auth", authRoute)

export default {publicRoute,lookups}
