import lookupsDAO from './lookupsDAO.js';

//Service to get birla fibre
const birlaFibre = async () => {
    const resp = await lookupsDAO.fetchBirlaFibre();
    return resp;
  };

  //Service to get inditex brands
  const inditexBrands = async() => {
    const resp = await lookupsDAO.fetchInditexBrands();
    return resp;
  }

  //Service to get Trf Product types
  const trfProductTypes = async() => {
    const resp = await lookupsDAO.trfProductTypesList();
    return resp[0];
  }



export default {
    birlaFibre,
    inditexBrands,
    trfProductTypes
  };