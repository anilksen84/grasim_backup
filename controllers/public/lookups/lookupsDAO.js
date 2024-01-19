import sequelize from "../../config/config.js";
import { QueryTypes } from "sequelize";

//DAO to get all company types
const getAllCompanyTypes = async () => {
  const companyTypesData = await sequelize(
    `SELECT company_type_id,  company_type_name FROM company_type ;`,
    { type: QueryTypes.SELECT }
  );
  return companyTypesData;
};

export default {
    getAllCompanyTypes,
}
