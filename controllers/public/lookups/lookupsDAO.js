import sequelize from "../../../config/config.js";
import { QueryTypes } from "sequelize";

//DAO to get all company types
const getAllCompanyTypes = async () => {
  const companyTypesData = await sequelize.query(
    `SELECT company_type_id,  company_type_name FROM company_type ;`,
    { type: QueryTypes.SELECT }
  );
  return companyTypesData;
};

// DAO to get Birla Fibre

const fetchBirlaFibre = async() => {
  const resp = await sequelize.query(`SELECT birla_fibre_id,  fibre_name,  is_deleted FROM birla_fibre_list
  WHERE is_deleted=0;`,
  {
    bind:{},
    type:QueryTypes.SELECT
  })
  return resp;
}

// DAO to get Inditex Brands

const fetchInditexBrands = async() => {
  const resp = await sequelize.query(`SELECT inditex_id,  inditex_name,  is_deleted FROM inditex_brands
  WHERE is_deleted=0;`,
  {
    bind: {},
    type: QueryTypes.SELECT
  })
  return resp;
}

//DAO to get TRF Product Types List

const trfProductTypesList = async() => {
  const resp = await sequelize.query(`SELECT product_type.product_type_id, product_type.product_type_name FROM product_type where product_type_id<=5 and  is_deleted=0;`,{
    bind:{},
    type:QueryTypes.RAW
  })
  return resp;
}



const getAllTracerMarketingRegion = async () => {
  const tracerMarketingRegion = await sequelize.query(
    `SELECT tracer_marketing_regions.tracer_marketing_id,tracer_marketing_regions.region
    FROM tracer_marketing_regions WHERE is_deleted=0;`,
    {
      type:QueryTypes.SELECT
    }
  )
  return tracerMarketingRegion;
}
 
export default {
    getAllCompanyTypes,
    getAllTracerMarketingRegion,
    getAllCompanyTypes,
    fetchBirlaFibre,
    fetchInditexBrands,
    trfProductTypesList
}
