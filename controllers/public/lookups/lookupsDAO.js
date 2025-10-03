import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';

const getAllGarmentTypes = async () => {
  const data = await sequelize.query(
    `SELECT garment_type_id,garment_type FROM garment_type GT WHERE GT.is_deleted = 0;`,
    {
      type: QueryTypes.SELECT
    }
  );
  return data;
};
const getAllLabels = async () => {
  const data = await sequelize.query(
    `SELECT label_id, label_name FROM label_list LL WHERE LL.is_deleted = 0;`,
    {
      type: QueryTypes.SELECT
    }
  );
  return data;
};

const getProductTypes = async () => {

  const data =
    await sequelize.query(`SELECT product_type.product_type_id, product_type.product_type_name FROM product_type where  
    is_deleted=0;`,
      {
        type: QueryTypes.SELECT
      });
  return data;
};

// DAO to get Birla Fibre

const fetchBirlaFibre = async () => {
  const resp = await sequelize.query(`SELECT birla_fibre_id,  fibre_name,  is_deleted FROM birla_fibre_list
  WHERE is_deleted=0 and is_active = 1 ORDER BY fibre_name;`,
    {
      bind: {},
      type: QueryTypes.SELECT
    })
  return resp;
}

// DAO to get Inditex Brands

const fetchInditexBrands = async () => {
  const resp = await sequelize.query(`SELECT inditex_id,  inditex_name,  is_deleted FROM inditex_brands
  WHERE is_deleted=0;`,
    {
      bind: {},
      type: QueryTypes.SELECT
    })
  return resp;
}

//DAO to get TRF Product Types List

const trfProductTypesList = async () => {
  const resp = await sequelize.query(`SELECT product_type.product_type_id, product_type.product_type_name FROM product_type where product_type_id<=5 and  is_deleted=0;`, {
    bind: {},
    type: QueryTypes.RAW
  })
  return resp;
}



const getAllTracerMarketingRegion = async () => {
  const tracerMarketingRegion = await sequelize.query(
    `SELECT tracer_marketing_regions.tracer_marketing_id,tracer_marketing_regions.region
    FROM tracer_marketing_regions WHERE is_deleted=0 ORDER BY tracer_marketing_regions.region;`,
    {
      type: QueryTypes.SELECT
    }
  )
  return tracerMarketingRegion;
}

const getAllCompanyTypes = async () => {
  return await sequelize.query(`SELECT company_type_id,  company_type_name FROM company_type ORDER BY company_type_name ASC;`,
    {
      type: QueryTypes.SELECT,
    })
}

const getAllCompanyTypesRegister = async () => {
  return await sequelize.query(`SELECT company_type_id,  company_type_name FROM company_type where company_type_id not in ('1','10','11','12','13') ORDER BY company_type_name ;`,
    {
      type: QueryTypes.SELECT,
    })
}

const getCompanyAccess = async () => {
  return await sequelize.query(`SELECT company_role_id,company_rolename,company_role_shortname FROM company_roles    
  WHERE company_role_shortname IN ('SPG', 'FFM', 'GFM','GM')
      AND is_deleted = 0 ORDER BY CASE company_role_shortname WHEN 'GM' THEN 4 WHEN 'FFM' THEN 3 WHEN 'GFM' THEN 2 WHEN 'SPG' THEN 1 END ;`,
    {
      type: QueryTypes.SELECT,
    })
}

const getAllLivaLogos = async () => {
  return await sequelize.query(`SELECT liva_id, document_name FROM tagging_liva_images WHERE is_deleted = 0; ;`,
    {
      type: QueryTypes.SELECT,
    })
}

const getCourierNames = async () => {
  return await sequelize.query(`SELECT courier_name FROM courier_names WHERE is_deleted = 0 ORDER BY courier_name;`,
    {
      type: QueryTypes.SELECT,
    })
}

export default {
  getAllTracerMarketingRegion,
  fetchBirlaFibre,
  fetchInditexBrands,
  trfProductTypesList,
  getAllCompanyTypes,
  getAllCompanyTypesRegister,
  getCompanyAccess,
  getAllGarmentTypes,
  getAllLabels,
  getProductTypes,
  getAllLivaLogos,
  getCourierNames
}
