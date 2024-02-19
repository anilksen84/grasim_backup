import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import lookupsDAO from "./lookupsDAO.js"

const getAllGarmentTypes = async () => {
  return lookupsDAO.getAllGarmentTypes()
};
const getAllLabels = async () => {
  return lookupsDAO.getAllLabels()
};

const getProductTypes = async () => {
  return lookupsDAO.getProductTypes()
};

export default { getAllGarmentTypes, getAllLabels, getProductTypes };

import lookupsDAO from './lookupsDAO.js';

//Service to get birla fibre
const birlaFibre = async () => {
  const resp = await lookupsDAO.fetchBirlaFibre();
  return resp;
};

//Service to get inditex brands
const inditexBrands = async () => {
  const resp = await lookupsDAO.fetchInditexBrands();
  return resp;
}

//Service to get Trf Product types
const trfProductTypes = async () => {
  const resp = await lookupsDAO.trfProductTypesList();
  return resp[0];
}


const getAllTracerMarketingRegion = async () => {
  const tracerMarketingRegion = await lookupsDAO.getAllTracerMarketingRegion();
  return tracerMarketingRegion;
}

export default {
  getAllTracerMarketingRegion,
  birlaFibre,
  inditexBrands,
  trfProductTypes
};
