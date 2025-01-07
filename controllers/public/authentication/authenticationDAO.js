import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize'

const getUserFromUserEmail = async (email) => {
    const user = await sequelize.query(`SELECT * FROM users WHERE LOWER(email) = $1 AND is_deleted != 1 AND is_active = 1 ;`,
        {
            bind: [email],
            type: QueryTypes.SELECT
        })

    return user.length > 0 ? user[0] : null

}

const getCompanyTypeIdFromUserEmail = async (email) => {
    const user = await sequelize.query(`select company_type_id from company_type_map where company_id = (select company_key_id from users where LOWER(email) = $1 limit 1);`,
        {
            bind: [email],
            type: QueryTypes.SELECT
        })

    return user.length > 0 ? user[0].company_type_id : null

}

export default {
    getUserFromUserEmail,
    getCompanyTypeIdFromUserEmail
}