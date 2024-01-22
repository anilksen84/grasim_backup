import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"

const getBusinessUnitById = async (businessUnitId) => {
    return await sequelize.query(`SELECT company_bu_id,
                                            company_bu_name,
                                            company_bu_address,
                                            country,
                                            state,
                                            city,
                                            zip,
                                            phone_number,
                                            email_address,
                                            created_date,
                                            created_by
                                            FROM company_bu
                                            WHERE is_deleted = 0 AND company_bu_id = $1 ;`, {
        bind: [businessUnitId],
        type: QueryTypes.SELECT
    })
}

const deleteBusinessUnit = async (results) => {
    return await sequelize.query(`UPDATE company_bu
                                        SET is_deleted = 1,
                                        modified_date = now(),
                                        modified_by = $userId
                                        WHERE company_bu_id = $businessUnitId;`,
        {
            bind: results,
            type: QueryTypes.UPDATE
        })
}

export default {
    getBusinessUnitById,
    deleteBusinessUnit
}