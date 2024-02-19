import express from 'express';
import registerRoute from './registerRoute.js'
import lookUpsRoute from './lookupsRoute.js';
import authRoute from './authRoute.js'

const publicRoute = express.Router();

//LOOKUPS
publicRoute.use("/lookups", lookUpsRoute)

// DUMMY LOGIN AND LOGOUT
publicRoute.use("/dummy/auth", authRoute)

//register
publicRoute.use("/register", registerRoute)

export default publicRoute;