import sequelize from "../../config/config.js"
import { QueryTypes } from 'sequelize'

const getAllUsers = async (search_text, page_size, recordStartCount,userStatus) => {
    //console.log("hhhhhhhhhhhhhhh",userStatus)
    const users = await sequelize.query(`SELECT
                                            u.user_id,
                                            u.first_name,
                                            u.last_name,
                                            u.user_type,
                                            u.email,
                                            u.company_key_id,
                                            vwc.company_name,
                                            vwc.company_type_name,
                                            u.is_super_user,
                                            u.is_active,
                                            
                                             -- Fetching company roles breakdown for the roles associated with the company when the company type is Integrated Player
                                             (
                                                SELECT 
                                                    ARRAY_AGG(DISTINCT crm.company_role_id) 
                                                FROM company_roles_mapping crm
                                                WHERE crm.company_key_id = u.company_key_id
                                                AND (
                                                    9 IN (
                                                        SELECT company_role_id FROM company_roles_mapping 
                                                        WHERE company_key_id = u.company_key_id
                                                    ) OR crm.company_role_id <> 9
                                                )
                                            ) AS company_roles

                                            FROM users u
                                            INNER JOIN vw_companies vwc ON vwc.company_key_id = u.company_key_id
                                            WHERE 	u.is_deleted=0 
                                            and vwc.is_active = 1 
                                             AND (vwc.company_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.first_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.last_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.email ILIKE concat('%', $3::varchar, '%')
                                                OR (concat(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) ILIKE concat('%', $3::varchar, '%'))
                                                )

                                           
                                           AND (NULLIF($4, '') IS NULL OR u.is_active = CAST($4 AS INTEGER))

                                            ORDER BY u.user_id desc
                                             LIMIT $1 OFFSET $2`, {
        bind: [page_size, recordStartCount, search_text,userStatus],
        type: QueryTypes.SELECT
    })
    return users
}

const getAllUsersListing = async (search_text, page_size, recordStartCount, companyId) => {
    const users = await sequelize.query(`SELECT
    u.user_id,
    u.first_name,
    u.last_name,
    u.user_type,
    u.email,
    u.company_key_id,
    vwc.company_name,
    vwc.company_type_name,
    u.is_super_user,
    u.is_active,
    u.view_access,
    u.edit_access,
    u.delete_access      
                                            FROM users u
                                            INNER JOIN vw_companies vwc ON vwc.company_key_id = u.company_key_id
                                            WHERE 	u.is_deleted=0 
                                            and vwc.is_active = 1 and u.company_key_id= $4
                                             AND (vwc.company_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.first_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.last_name ILIKE concat('%', $3::varchar, '%')
                                                OR u.email ILIKE concat('%', $3::varchar, '%')
                                                OR (concat(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) ILIKE concat('%', $3::varchar, '%'))
                                                )
                                            ORDER BY u.first_name
                                             LIMIT $1 OFFSET $2`, {
        bind: [page_size, recordStartCount, search_text, companyId],
        type: QueryTypes.SELECT
    })
    return users
}

const getAllUsersListingCount = async (search_text, companyId) => {
    const users = await sequelize.query(`SELECT
                                         COUNT(u.user_id) 
                                            FROM users u
                                            INNER JOIN vw_companies vwc ON vwc.company_key_id = u.company_key_id
                                            WHERE 	u.is_deleted=0 
                                            and vwc.is_active = 1 and u.company_key_id= $2
                                             AND (vwc.company_name ILIKE concat('%', $1::varchar, '%')
                                                OR u.first_name ILIKE concat('%', $1::varchar, '%')
                                                OR u.last_name ILIKE concat('%', $1::varchar, '%')
                                                OR u.email ILIKE concat('%', $1::varchar, '%')
                                                OR (concat(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) ILIKE concat('%', $1::varchar, '%'))
                                                )`, {
        bind: [search_text, companyId],
        type: QueryTypes.SELECT
    })
    return users
}

const getTotalUsersCount = async (search_text,userStatus) => {
    return await sequelize.query(`SELECT
                                            COUNT(*)         
                                            FROM users u
                                            INNER JOIN vw_companies vwc ON vwc.company_key_id = u.company_key_id
                                            WHERE 	u.is_deleted=0 
                                            and vwc.is_active = 1 
                                             AND (vwc.company_name ILIKE concat('%',$1::varchar, '%')
                                                OR u.first_name ILIKE concat('%',$1::varchar, '%')
                                                OR u.last_name ILIKE concat('%',$1::varchar, '%')
                                                OR u.email ILIKE concat('%',$1::varchar, '%')
                                                OR (concat(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) ILIKE concat('%', $1::varchar, '%'))
                                                )
                                                 AND (NULLIF($2, '') IS NULL OR u.is_active = CAST($2 AS INTEGER))
                                                ;`, {
        bind: [search_text,userStatus],
        type: QueryTypes.SELECT
    })
}

const getUserById = async (userId) => {
    return await sequelize.query(`SELECT u.prefix,up.prefix_name,u.first_name, u.last_name, u.email, u.isd_code,u.phone_number, u.is_super_user, 
                                            u.company_key_id, c.company_name,u.created_date,
                                            u.is_marketing_tracer,u.is_active, c.country,
                                            u.user_type,u.view_access,u.edit_access,u.delete_access,u.login_time, u.last_login,u.txn_notification, u.trf_notification,
                                            u.is_marketing_lab,u.is_accounts,u.is_tagging_team,c.is_export,
                                            ct.company_type_id, ct.company_type_name, u.notify_users_email,u.is_dummy, 
                                            string_agg(company_role_shortname,',') as company_roles,

                                             -- Fetching company roles breakdown for the roles associated with the company when the company type is Integrated Player
                                            (
                                                SELECT ARRAY_AGG(DISTINCT crm2.company_role_id)
                                                FROM company_roles_mapping crm2
                                                WHERE crm2.company_key_id = u.company_key_id
                                                AND (
                                                    9 IN (
                                                        SELECT company_role_id 
                                                        FROM company_roles_mapping 
                                                        WHERE company_key_id = u.company_key_id
                                                    ) OR crm2.company_role_id <> 9
                                                )
                                            ) AS company_role_ids,
                                            txn_notification, trf_notification
                                            FROM company c
                                            INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
                                            INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
                                            INNER JOIN company_roles_mapping crm ON crm.company_key_id = ctm.company_key_id
                                            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                            INNER JOIN users u ON u.company_key_id = ctm.company_key_id
                                            LEFT JOIN user_prefix up ON up.prefix_id:: char =  u.prefix
                                            WHERE u.user_id=$1 AND crm.is_deleted = 0
                                            GROUP BY u.prefix,up.prefix_name,u.first_name, u.last_name, u.email, u.isd_code,u.phone_number, u.is_super_user, -- Shivani
                                            u.company_key_id, c.company_name,
                                            u.is_marketing_tracer,u.is_active, c.country,
                                            u.user_type,u.view_access,u.edit_access,u.delete_access,
                                            u.is_marketing_lab,u.is_accounts,u.is_tagging_team,c.is_export,
                                            ct.company_type_id, ct.company_type_name, u.notify_users_email,u.is_dummy,u.created_date,u.login_time, u.last_login,u.txn_notification, u.trf_notification;`, {
        type: QueryTypes.SELECT,
        bind: [userId]
    })
}

const getUserByEmail = async (email) => {
    return await sequelize.query(`SELECT u.user_id, u.prefix,up.prefix_name,u.first_name, u.last_name, u.isd_code,u.phone_number, u.is_super_user, 
                                            u.company_key_id, c.company_name,
                                            u.is_marketing_tracer,u.is_active,
                                            u.user_type,u.view_access,u.edit_access,u.delete_access,
                                            u.is_marketing_lab,u.is_accounts,u.is_tagging_team,c.is_export,
                                            ct.company_type_id, ct.company_type_name, u.notify_users_email,u.is_dummy, 
                                            string_agg(company_role_shortname,',') as company_roles
                                            FROM company c
                                            INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
                                            INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
                                            INNER JOIN company_roles_mapping crm ON crm.company_key_id = ctm.company_key_id
                                            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                            INNER JOIN users u ON u.company_key_id = ctm.company_key_id
                                            LEFT JOIN user_prefix up ON up.prefix_id:: char =  u.prefix
                                            WHERE u.email=$1
                                            GROUP BY u.prefix,up.prefix_name,u.first_name, u.last_name, u.user_id, u.isd_code,u.phone_number, u.is_super_user, -- Shivani
                                            u.company_key_id, c.company_name,
                                            u.is_marketing_tracer,u.is_active,
                                            u.user_type,u.view_access,u.edit_access,u.delete_access,
                                            u.is_marketing_lab,u.is_accounts,u.is_tagging_team,c.is_export,
                                            ct.company_type_id, ct.company_type_name, u.notify_users_email,u.is_dummy;`, {
        type: QueryTypes.SELECT,
        bind: [email]
    })
}

const addUser = async (userEntity) => {
    return await sequelize.query(`INSERT INTO users (user_id, prefix,first_name, last_name, email, 
                                                            password, company_key_id, isd_code, phone_number,notify_users_email,
                                                            user_type, view_access, edit_access, delete_access,is_active) 
                                                            VALUES ($user_id, $prefix, $first_name, $last_name, $email, $password,
                                                            $company_id, $isd_code, $phone_number, $notify_users_email, $user_type, $view_access,
                                                            $edit_access, $delete_access,$is_active);`, {
        bind: userEntity,
        type: QueryTypes.INSERT
    })
}

const updateUser = async (userEntity) => {
    // console.log('user entity is', userEntity)
    return await sequelize.query(`UPDATE users SET prefix = $prefix,
                                                   first_name = $first_name,
                                                   last_name = $last_name,
                                                   email = $emailAddress,
                                                   phone_number = $phone_number,
                                                   additional_phone = $additional_phone,
                                                   isd_code = $isd_code,
                                                   additional_isd_code = $additional_isd_code 
                                                    where user_id = $user_id`,
        {
            bind: userEntity,
            type: QueryTypes.UPDATE
        })
}

const updateUserDetails = async (userEntity) => {
    // console.log(userEntity)
    return await sequelize.query(`UPDATE users SET prefix = $prefix,
                                                     first_name = $first_name,
                                                     last_name = $last_name,
                                                     email = $email,
                                                     phone_number = $phone_number,
                                                     isd_code = $isd_code,
                                                     is_active = $is_active,
                                                     notify_users_email = $notify_users_email,
                                                     user_type = $user_type,
                                                     view_access = $view_access,
                                                     edit_access = $edit_access,
                                                     delete_access = $delete_access,
                                                     company_key_id = $company_id
                                                      where user_id = $user_id`,
        {
            bind: userEntity,
            type: QueryTypes.UPDATE
        })
}

const updateUserManagementDetails = async (userEntity) => {
    // console.log(userEntity)
    return await sequelize.query(`UPDATE users
      SET
          user_type= $user_type, 
          view_access = 1,
          edit_access = $edit_access,
          delete_access = $delete_access
           where user_id = $user_id`,
        {
            bind: userEntity,
            type: QueryTypes.UPDATE
        })
}

const deleteUser = async (results) => {
    return await sequelize.query(`UPDATE users 
                                        SET is_deleted = 1,
                                        modified_date = now()
                                        WHERE user_id =$userId;`, {
        type: QueryTypes.DELETE,
        bind: results
    })
}

const changePassword = async (userEntity) => {
    // console.log(userEntity)
    return await sequelize.query(`UPDATE users SET password = $hashPassword
                                                    where user_id = $userId`,
        {
            bind: userEntity,
            type: QueryTypes.UPDATE
        })
}

const getPassword = async (userEntity) => {
    // console.log(userEntity)
    return await sequelize.query(`select password from users where user_id = $userId`,
        {
            bind: userEntity,
            type: QueryTypes.SELECT
        })
}

const checkUser = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM users 
                                            WHERE LOWER(email) = LOWER($email) and is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getUserList = async (value) => {
    return await sequelize.query(`SELECT email FROM user_role WHERE is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}
// TO UPDATE THE LOGIN TIME OF USER IN DB
const updateLoggedInTime = async (userEntity) => {
   // console.log('vvvvvvv',userEntity)
   return await sequelize.query(`UPDATE users
     SET
         last_login= $lastLogin, 
         login_time = now()
         WHERE user_id =$userId;`,
       {
           bind: userEntity,
           type: QueryTypes.UPDATE
       })
}

const updateEmailNotification = async (value) => {
    // console.log('vvvvvvv',userEntity)
    if(value.type == 'Txn') {
        return await sequelize.query(`UPDATE users
        SET
            txn_notification= $status
            WHERE user_id =$userId;`,
            {
                bind: value,
                type: QueryTypes.UPDATE
            })
    }else{

        return await sequelize.query(`UPDATE users
        SET
            trf_notification= $status
            WHERE user_id =$userId;`,
            {
                bind: value,
                type: QueryTypes.UPDATE
            })

    }
 }

 const updateEmailNotificationAdmin = async (value) => {
    // console.log('vvvvvvv',userEntity)
   
        return await sequelize.query(`UPDATE users
        SET
            txn_notification= $txnStatus,
            trf_notification= $trfStatus
            WHERE user_id =$userId;`,
            {
                bind: value,
                type: QueryTypes.UPDATE
            })
    
 }


export default {
    getAllUsers,
    getTotalUsersCount,
    getUserById,
    addUser,
    deleteUser,
    updateUser,
    updateUserDetails,
    getAllUsersListing,
    getAllUsersListingCount,
    updateUserManagementDetails,
    changePassword,
    getPassword,
    getUserByEmail,
    checkUser,
    getUserList,
    updateLoggedInTime,
    updateEmailNotification,
    updateEmailNotificationAdmin
}