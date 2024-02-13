import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize';

const createCompany = async (value) => {
  console.log('vvvv',value)
    const result =  await sequelize.query(`INSERT INTO company ( company_id,company_name, company_address, parent_company_id, company_url, company_desc, company_gst,
    country, state, city, zip, email_address, isd_code,phone_number, referred_name, referred_company_name, referred_email, referred_phone,latitude, longitude, is_external,is_export,is_active, additional_phone,
created_by, created_date)
VALUES ((select MAX(company_id) from company) + 1, $companyName, $companyAddress, $parentCompanyId, $companyUrl, $companyDesc, $companyGst, $country, $state, $city, $zip,emailaddress,$uIsdCode, $phoneNumber, $referredName, $referredCompanyName, $referredEmail, $referredPhone,
$latitudeNo, $longitudeNo, $isExternal ,$isExport, 2, $uAdditionalPhone,$userId, now())`,
  {
    bind: value,
    type: QueryTypes.INSERT
});
return result;
};

const createCompanyTypeMap = async (value) => {
  const result =  await sequelize.query(`INSERT INTO company_type_map (company_key_id, company_id, company_type_id) 
  VALUES ((select MAX(company_key_id) from company_type_map) + 1, companyid, companytype_id);`,
{
  bind: value,
  type: QueryTypes.INSERT
});
return result;
};

const createForestProductMap = async (value) => {
  const result =  await sequelize.query(`INSERT INTO forest_product_mapping (forest_product_map_id, forest_company_key_id, product_id) 
  VALUES (forest_productmap_id, companykey_id, productid);`,
{
  bind: value,
  type: QueryTypes.INSERT
});
return result;
};

const pulpConversionFactor = async (value) => {
  const result =  await sequelize.query(`INSERT INTO pulp_conversion_factor (conversion_factor_id, company_key_id, conversion_factor) 
  VALUES (conversion_factorid, companykey_id, conversionfactor);`,
{
  bind: value,
  type: QueryTypes.INSERT
});
return result;
};

const createCompanyRoles = async (value) => {
  const result =  await sequelize.query(`INSERT INTO pulp_conversion_factor (conversion_factor_id, company_key_id, conversion_factor) 
  VALUES (conversion_factorid, companykey_id, conversionfactor);`,
{
  bind: value,
  type: QueryTypes.INSERT
});
return result;
};

const createUser = async (value) => {
  const result =  await sequelize.query(`INSERT INTO users (first_name, last_name, email,  phone_number, password, prefix, additional_phone, company_key_id,isd_code,notify_users_email,is_active)
  VALUES (u_firstname, u_lastname, u_email_address, u_phonenumber, u_userpassword,  u_prefix, u_additional_phone, companykey_id,u_isd_code,u_notify_usersemail, pending_active_ind);`,
{
  bind: value,
  type: QueryTypes.INSERT
});
return result;
};

const checkCompanyExists = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) FROM vw_companies 
                                            WHERE company_name = $companyName and is_deleted=0 ;`, {
      type: QueryTypes.SELECT,
      bind: value
  })
}

const checkUser = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) from users where email = $email and is_deleted=0`, {
    type: QueryTypes.SELECT,
    bind: value
  })
}

export default {createCompany, createCompanyTypeMap,createForestProductMap,pulpConversionFactor,createCompanyRoles,createUser,checkCompanyExists, checkUser}