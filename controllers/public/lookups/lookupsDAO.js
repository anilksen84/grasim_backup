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
}
