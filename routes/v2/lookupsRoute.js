import express from 'express';
import lookupsController from '../../controllers/public/lookups/lookupsController.js';
const lookups = express.Router();

lookups.get("/birla-fibre", lookupsController.getBirlaFibre)
lookups.get("/inditex-brands", lookupsController.getInditexBrands)
lookups.get("/trf-product-types",lookupsController.getTrfProductTypes)

export default lookups;