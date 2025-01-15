import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize';

const createCompany = async (value) => {
  console.log('vvvv', value)
  const result = await sequelize.query(`INSERT INTO company ( company_id,company_name, company_address, parent_company_id, company_url, company_desc, company_gst,
    country, state, city, zip, email_address, isd_code,phone_number, referred_name, referred_company_name, referred_email, referred_phone,is_active, additional_phone,
created_by, created_date,additional_isd_code, latitude , longitude)
VALUES ((select MAX(company_id) from company) + 1, $companyName, $companyAddress, $parentCompanyId, $companyUrl, $companyDesc, $companyGst, $country, $state, $city, $zip,$emailAddress,$uIsdCode, $phoneNumber, $referredName, $referredCompanyName, $referredEmail, $referredPhone,
  $isActive, $uAdditionalPhone,1, now(),$additionalIsdCode, $latitude , $longitude)`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const createCompanyTypeMap = async (value) => {
  console.log('map', value)
  const result = await sequelize.query(`INSERT INTO company_type_map (company_key_id, company_id, company_type_id) 
  VALUES ($companyId, $companyId, $companyTypeId);`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const createForestProductMap = async (value) => {
  const result = await sequelize.query(`INSERT INTO forest_product_mapping (forest_product_map_id, forest_company_key_id, product_id) 
  VALUES ((select MAX(forest_product_map_id) from forest_product_mapping) + 1, $companyTypeId, $productId);`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const pulpConversionFactor = async (value) => {
  const result = await sequelize.query(`INSERT INTO pulp_conversion_factor (conversion_factor_id, company_key_id, conversion_factor) 
  VALUES ((select MAX(conversion_factor_id) from pulp_conversion_factor) + 1, $companyTypeId, $conversionFactor);`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const createCompanyRoles = async (value) => {
  console.log(value)
  await sequelize.query(`INSERT INTO company_roles_mapping(company_roles_map_id,company_key_id,
                              company_role_id) VALUES ((select MAX(company_roles_map_id) from company_roles_mapping) + 1,$companyKeyId, $companyRolesValues);`, {
    bind: value,
    query: QueryTypes.INSERT
  })
}

const createUser = async (value) => {
  const result = await sequelize.query(`INSERT INTO users (user_id,first_name, last_name, email,  phone_number, password, prefix, additional_phone, company_key_id,isd_code,is_active)
  VALUES ((select MAX(user_id) from users) + 1, $uFirstName, $uLastName, $emailAddress, $phoneNumber, 123456,  $uPrefix, $uAdditionalPhone, $companyId,$uIsdCode, $isActive);`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const createCompanyBu = async (value) => {
  const result = await sequelize.query(`INSERT INTO company_bu (company_bu_id,	company_id,company_bu_name, company_bu_address,
  country, state, city, zip, email_address, isd_code , phone_number, created_by, created_date)
VALUES ((select MAX(company_bu_id) from company_bu) + 1, $companyId, $companyName, $companyAddress, $country, $state, $city, $zip,$emailAddress,$uIsdCode, $phoneNumber,$userId, now());`,
    {
      bind: value,
      type: QueryTypes.INSERT
    });
  return result;
};

const checkCompanyExists = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) FROM company 
                                            WHERE LOWER(company_name) = LOWER($companyName) and is_deleted=0 ;`, {
    type: QueryTypes.SELECT,
    bind: value
  })
}

const checkCompanyBuExists = async (value) => {
  console.log(value)
  return await sequelize.query(`SELECT COUNT(*) FROM company_bu WHERE LOWER(company_bu_name) = LOWER($companyName) and is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: value
    })
}

const checkUser = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) from users where LOWER(email) = LOWER($email) and is_deleted=0`, {
    type: QueryTypes.SELECT,
    bind: value
  })
}

export default { createCompany, createCompanyTypeMap, createForestProductMap, pulpConversionFactor, createCompanyRoles, createUser, checkCompanyExists, checkUser, checkCompanyBuExists, createCompanyBu }