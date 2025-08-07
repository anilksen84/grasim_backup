
import sequelize from "../../config/config.js"
import { QueryTypes } from 'sequelize'

// DAO TO ADD NEW RM
const addRm = async (rmEntity, t) => {

    const options = {
        bind: rmEntity,
        type: QueryTypes.INSERT
    }

    if (t) {
        options.transaction = t
    }

    return await sequelize.query(`INSERT INTO rm_users (rm_id, rm_prefix, rm_name, rm_email, rm_isd, rm_phone_number,rm_notify_mail, is_active) 
                                                            VALUES ((SELECT COUNT (rm_users) + 1 from rm_users), $rm_prefix, $rm_name,  $rm_email, $rm_isd, $rm_phone_number, $rm_notify_mail, $is_active);`,
        options)
}

// DAO TO GET ALL RM USERS FOR LISTING
const getAllRmUsers = async (search_text, page_size, recordStartCount, rmStatus) => {
    const rm_users = await sequelize.query(`SELECT * from rm_users WHERE is_deleted=0  AND ($1 :: varchar is NULL OR
            rm_name ILIKE concat('%', $1::varchar, '%')
            OR rm_email ILIKE concat('%', $1::varchar, '%')
            OR rm_phone_number ILIKE concat('%', $1::varchar, '%')
            OR rm_notify_mail ILIKE concat('%', $1::varchar, '%')
        )   AND (NULLIF($4, '') IS NULL OR is_active = CAST($4 AS INTEGER))
            ORDER BY rm_id desc LIMIT $2 OFFSET $3`, {
        bind: [search_text, page_size, recordStartCount, rmStatus],
        type: QueryTypes.SELECT
    })
    return rm_users

}

// DAO TO RM DETAILS FOR EXPORT TO EXCEL
const getAllRMUsersForExport = async (search_text, rmStatus) => {
    const rm_users = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY rm_id DESC) AS sno, rm_name,rm_email,rm_phone_number,rm_notify_mail, is_active, rm_prefix, rm_isd from rm_users WHERE is_deleted=0  AND ($1 :: varchar is NULL OR
        rm_name ILIKE concat('%', $1::varchar, '%')
        OR rm_email ILIKE concat('%', $1::varchar, '%')
        OR rm_phone_number ILIKE concat('%', $1::varchar, '%')
        OR rm_notify_mail ILIKE concat('%', $1::varchar, '%')
        OR rm_prefix ILIKE concat('%', $1::varchar, '%')
        OR rm_isd ILIKE concat('%', $1::varchar, '%')
    ) AND (NULLIF($2, '') IS NULL OR is_active = CAST($2 AS INTEGER)) ORDER BY rm_id desc`, {
        bind: [search_text, rmStatus],
        type: QueryTypes.SELECT
    })
    return rm_users
}


// DAO TO GET ALL THE RM USERS FOR ADDING TO ACTIVE OR PENDING COMPANY
const getAllRmUsersCompany = async () => {
    const rm_users = await sequelize.query(`SELECT * from rm_users WHERE is_deleted=0 AND is_active = 1 order by rm_name ASC`, {
        type: QueryTypes.SELECT
    })
    return rm_users


}

// DAO TO GET ALL RM USERS COUNT FOR PAGINATION
const getTotalRmUsersCount = async (search_text, rmStatus) => {
    return await sequelize.query(`SELECT COUNT(*) FROM rm_users WHERE is_deleted=0  AND ($1 :: varchar is NULL OR
                                                rm_name ILIKE concat('%', $1::varchar, '%')
                                                OR rm_email ILIKE concat('%', $1::varchar, '%')
                                                OR rm_phone_number ILIKE concat('%', $1::varchar, '%')
                                                OR rm_notify_mail ILIKE concat('%', $1::varchar, '%')
                                            )AND (NULLIF($2, '') IS NULL OR is_active = CAST($2 AS INTEGER))`, {
        bind: [search_text, rmStatus],
        type: QueryTypes.SELECT
    })
}

// DAO TO GET RM USER BY RM_ID
const getRmUserById = async (rmId) => {
    return await sequelize.query(`SELECT * from rm_users WHERE rm_id = $1  AND is_deleted = 0;`, {
        type: QueryTypes.SELECT,
        bind: [rmId]
    })
}


// DAO TO UPDATE RM ON THE BASIS OF RM_ID
const updateRm = async (rmEntity, t) => {
    return await sequelize.query(`UPDATE rm_users SET rm_prefix = $rm_prefix,
                                                   rm_name = $rm_name,
                                                   rm_email = $rm_email,
                                                   rm_phone_number = $rm_phone_number,
                                                   rm_notify_mail = $rm_notify_mail,
                                                   rm_isd = $rm_isd,
                                                   is_active = $is_active
                                                    where rm_id = $rm_id`,
        {
            bind: rmEntity,
            type: QueryTypes.UPDATE,
            transaction: t
        })
}

// DAO TO INSERT INTO COMPANY_RM_MAPPING TABLE
const insertIntoCompanyRMMapping = async (companyId, rmId, t) => {
    return await sequelize.query(`INSERT INTO company_rm_mapping VALUES ((SELECT COUNT (company_rm_mapping_id) +1 from 
        company_rm_mapping),$1, $2 , 0, now(), null)`, {
        bind: [companyId, rmId],
        type: QueryTypes.UPDATE,
        transaction: t
    })
}

// DAO TO DELETE COMPANY_RM_MAPPING TABLE BY RM_ID AND COMPANY_ID
const deleteCompanyRMMapping = async (rmId, companyId, t) => {
    return await sequelize.query(`UPDATE company_rm_mapping SET is_deleted = 1, modified_at = now() WHERE rm_id = $1 AND company_id = $2`, {
        bind: [rmId, companyId],
        type: QueryTypes.UPDATE,
        transaction: t
    })
}

// DAO TO DELETE ALL COMPANY_RM_MAPPING BY COMPANY_ID
const deleteAllCompanyRMMapping = async (companyId, t) => {
    return await sequelize.query(`UPDATE company_rm_mapping SET is_deleted = 1, modified_at = now() WHERE rm_id = $1`, {
        bind: [companyId],
        type: QueryTypes.UPDATE,
        transaction: t
    })
}

// GET COMPANY RM MAPPING DETAILS BY COMPANY ID
const getCompanyRMMapping = async (companyId) => {
    return await sequelize.query(`SELECT rm_id FROM company_rm_mapping WHERE company_id = $1 AND is_deleted = 0;`,
        {
            type: QueryTypes.SELECT,
            bind: [companyId]
        }
    )
}

// DELETE ALL COMPANY-RM MAPPING
const deleteAllCompanyRMMappingByRMId = async (rmEntity, t) => {
    return await sequelize.query(`UPDATE company_rm_mapping SET is_deleted = 1, modified_at = now() WHERE rm_id = $rm_id;`,
        {
            type: QueryTypes.UPDATE,
            bind: rmEntity,
            transaction: t
        }
    )
}

// CHECK IF THERE EXISTS A RM WITH THE SAME EMAIL
const checkRMExistsWithSameEmail = async (rmEmail) => {
    return await sequelize.query(`SELECT COUNT(*) FROM rm_users WHERE LOWER(rm_email) = LOWER($1);`,
        {
            type: QueryTypes.SELECT,
            bind: [rmEmail]
        }
    )
}

// CHECK IF THERE EXISTS A RM WITH THE SAME NAME
const checkRMExistsWithSameName = async (rmName) => {
    return await sequelize.query(`SELECT COUNT(*) FROM rm_users WHERE LOWER(rm_name) = LOWER($1);`,
        {
            type: QueryTypes.SELECT,
            bind: [rmName]
        }
    )
}

// FUNCTION TO GET RM_ID AND STATUS FROM RM_NAME
const getRMIdAndStatusFromRMName = async (rmName) => {
    return await sequelize.query(`SELECT rm_id, is_active FROM rm_users WHERE rm_name = $1;`,
        {
            type: QueryTypes.SELECT,
            bind: [rmName]
        }
    )
}

// FUNCTION TO GET ALL THE EMAIL IDs (PRIMARY EMAIL AND NOTIFY EMAILS) FOR A ASSIGNED RM FROM THE COMPANY ID
const getRMUsersAndNotifyEmailsFromCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT rm.rm_email, rm.rm_notify_mail from rm_users rm 
    JOIN company_rm_mapping crm ON crm.rm_id = rm.rm_id AND crm.company_id = $1 AND crm.is_deleted = 0 AND rm.is_active = 1`,
        {
            type: QueryTypes.SELECT,
            bind: [companyId]
        })
}

export default {
    addRm, getAllRmUsers, getRmUserById, getTotalRmUsersCount, updateRm, getAllRmUsersCompany,
    getAllRMUsersForExport, insertIntoCompanyRMMapping, deleteCompanyRMMapping,
    deleteAllCompanyRMMapping, getCompanyRMMapping, deleteAllCompanyRMMappingByRMId,
    checkRMExistsWithSameEmail, checkRMExistsWithSameName, getRMIdAndStatusFromRMName,
    getRMUsersAndNotifyEmailsFromCompanyId
}