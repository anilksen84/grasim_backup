import sequelize from "../../config/config.js"
import { QueryTypes } from 'sequelize'

const getCompanyTypeIdFromCompanyId = async (companyKeyId) => {
    const companyTypeId = await sequelize.query(`SELECT company_type_id from company_type_map where company_id = $1 LIMIT 1;`, {
        bind: [companyKeyId],
        type: QueryTypes.SELECT
    })
    return companyTypeId.length > 0 ? companyTypeId[0].company_type_id : null

}

export default {
    getCompanyTypeIdFromCompanyId
}