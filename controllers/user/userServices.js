
import sequelize from "../../config/config.js"

const AdduserService = async (prefix, firstname, lastname, email_address, isdcode, phonenumber, userpassword,
    notify_usersemail, usertype, viewaccess, editaccess, deleteaccess) => {
    const isUser = await sequelize.query(`SELECT COUNT(*) FROM users
                                        WHERE email = '${email_address}' and is_deleted = 0;`);
    if (isUser[0][0].count > 0) {
        return {
            error: 0,
            msg: "User already exists"
        }
    }
    const id = await sequelize.query(`SELECT MAX(user_id) from users;`);


    const user_id = id[0][0].max + 1
    const company_key_id = 2626
    console.log('USER ID',user_id,'company_key_id',company_key_id)

    const res = await sequelize.query(`INSERT INTO users (user_id, prefix,first_name, last_name, email,
                                                            password, company_key_id, isd_code, phone_number,notify_users_email,
                                                            user_type, view_access, edit_access, delete_access)
                                                            VALUES (${user_id}, '${prefix}', '${firstname}', '${lastname}', '${email_address}', '${userpassword}',${company_key_id}, '${isdcode}', '${phonenumber}', '${notify_usersemail}', ${usertype}, ${viewaccess},${editaccess}, ${deleteaccess});`)

    return {data:res };

}


export { AdduserService }