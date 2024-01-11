import sequelize from "../../config/config.js";
import { QueryTypes } from "sequelize";

//DAO to get Concatenated String of Rest of World Countries, i.e. except these: 'India', 'China', 'Turkey', 'Bangladesh', 'United Kingdom', 'Indonesia', 'Vietnam', 'Sri Lanka', 'Korea'
const getRestOftheWorldCountryList = async () => {
  const restOfTheWorldCountries = await sequelize.query(
    `(SELECT string_agg(distinct(country),',') from company where country is not null and country <> '' and country <> '.' and country <> '{{7*7}}'
  and country not in ('India', 'China', 'Turkey', 'Bangladesh', 'United Kingdom', 'Indonesia', 'Vietnam', 'Sri Lanka', 'Korea') and is_deleted=0 and is_active=1)`,
    {
      type: QueryTypes.SELECT,
    }
  );
  return restOfTheWorldCountries;
};
//DAO to get Count of all Active Companies in the portal
const TotalRecordCountOfCompany = async () => {
  await sequelize.query(
    `SELECT COUNT(*) from company where is_deleted = 0 and is_active = 1;`,
    {
      type: QueryTypes.SELECT,
    }
  );
};
//DAO to get all the active companies  based on serach_text, page_size, page_number, company_type_name, country_name
const getAllActiveCompanies = async (values) => {
  console.log("values", values);
  const activecompaniesdata = await sequelize.query(
    `SELECT 
            ctm.company_key_id,
            c.company_id,
			c.company_name,
			ct.company_type_id,
			ct.company_type_name,    
			c.parent_company_id,
            pc.company_name as parent_company_name,
            c.company_address,            
			c.country,
			c.state,
			c.city,
			c.zip,
			c.email_address,
			c.phone_number,
			c.latitude,
			c.longitude,
			c.created_date,
			c.modified_date,
            c.is_active
	FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_active = 1 AND c.is_deleted=0
    AND (   $searchText :: varchar is null
            OR c.company_name like concat('%', $searchText :: varchar, '%')
            OR pc.company_name like concat('%', $searchText :: varchar, '%')
            OR c.state like concat('%', $searchText :: varchar, '%')
            OR c.city like concat('%', $searchText :: varchar, '%')
            OR c.email_address like concat('%', $searchText :: varchar, '%')
            OR c.country like concat('%', $searchText :: varchar, '%') )
    AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
    AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
    ORDER BY c.company_name LIMIT $pageSize OFFSET $recordStartCount`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );

  return activecompaniesdata;
};
//DAO to get all the pending companies based on serach_text, page_size, page_number, company_type_name, country_name, active_status
const getAllPendingCompanies = async (values) => {
  console.log("values1: ", values);
  const pendingcompaniesdata = await sequelize.query(
    `SELECT
        ctm.company_key_id,
        c.company_id,
		c.company_name,
		ct.company_type_id,
		ct.company_type_name,    
		c.parent_company_id,
        pc.company_name as parent_company_name,
        c.company_address,            
		c.country,
		c.state,
		c.city,
		c.zip,
		c.email_address,
		c.phone_number,
		c.latitude,
		c.longitude,
		c.created_date,
		c.modified_date,
        c.is_active,
        c.awards,
        c.additional_email
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted=0 AND c.is_active <> 1
        AND ($searchText :: varchar is null 
            OR c.company_name like concat('%', $searchText :: varchar, '%')
            OR pc.company_name like concat('%', $searchText :: varchar, '%')
            OR c.state like concat('%', $searchText :: varchar, '%')
            OR c.city like concat('%', $searchText :: varchar, '%')   
            OR c.email_address like concat('%', $searchText :: varchar, '%') 
            OR c.country like concat('%', $searchText :: varchar, '%') 
            OR ct.company_type_name like concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
        AND ($approvalStatus :: integer is null or $approvalStatus :: integer is null or c.is_active IN (select is_active from company as c where c.is_active= $approvalStatus :: integer)) 
        ORDER BY c.company_name LIMIT $pageSize OFFSET $recordStartCount`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return pendingcompaniesdata;
};
export default {
  getRestOftheWorldCountryList,
  TotalRecordCountOfCompany,
  getAllActiveCompanies,
  getAllPendingCompanies,
};
