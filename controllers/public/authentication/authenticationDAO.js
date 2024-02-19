import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize'

const getUserFromUserEmail = async (email) => {
    const user = await sequelize.query(`SELECT * FROM users WHERE email = $1 AND is_deleted != 1 AND is_active = 1`,
        {
            bind: [email],
            type: QueryTypes.SELECT
        })

    return user.length > 0 ? user[0] : null

}

export default {
    getUserFromUserEmail
}