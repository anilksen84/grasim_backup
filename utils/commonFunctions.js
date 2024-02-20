import { QueryTypes } from "sequelize";
import sequelize from "../config/config.js";

/*---------------------------COMMON DAO'S START---------------------------*/

/*---------------------------COMMON DAO'S FOR FETCH---------------------------*/

const getNewIdToInsert = async (values) => {
    const newId = await sequelize.query(`(SELECT MAX(${values.id_column_name}) from ${values.table_name});`,
    {
        type:QueryTypes.SELECT,
    });
    return newId;
}

const getCompanyNameFromCompanyKeyId = async (values) => {
    const companyName = await sequelize.query(`SELECT company_name from vw_companies where company_key_id = $company_key_id`,
    {
        type:QueryTypes.SELECT,
        bind:values
    });
    return companyName;
}
/*---------------------------COMMON DAO'S END---------------------------*/

export default {
    getNewIdToInsert,
    getCompanyNameFromCompanyKeyId,
}