import sequelize from "../../config/config.js";
import { QueryTypes } from "sequelize";

const getPendingCompanies = async (companyId) => {
    return await sequelize.query(`SELECT 	c.company_id,  
                                            c.company_name,
                                            ct.company_type_id,
                                            ct.company_type_name,    
                                            c.company_address,
                                            c.parent_company_id,
                                            parentcompany.company_name as parent_company_name,
                                            c.company_url,
                                            c.company_desc,
                                            c.company_gst,
                                            c.country,
                                            c.state,
                                            c.city,
                                            c.zip,
                                            c.email_address,
                                            c.isd_code, 
                                            c.additional_isd_code, 
                                            c.phone_number,
                                            c.latitude,
                                            c.longitude,
                                            c.created_date,
                                            c.modified_date,
                                            c.is_external,
                                            c.is_export,
                                            c.referred_name,
                                            c.referred_company_name,
                                            c.referred_email,
                                            c.referred_phone,
                                            c.is_active as company_is_active,
                                            c.rejected_reason,
                                            c.rejected_date,
                                            u.first_name,
                                            u.last_name,
                                            u.phone_number,
                                            u.prefix,
                                            up.prefix_name,
                                            u.additional_phone,
                                            c.awards,
                                            c.additional_email,
                                            cb.company_bu_name,
                                            cb.company_bu_id,
                                            u.is_active as user_is_active

                                        FROM company c
                                        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
                                        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
                                        LEFT JOIN company parentcompany ON parentcompany.company_id = c.parent_company_id
                                        INNER JOIN users u ON u.email = c.email_address
                                        LEFT JOIN user_prefix up ON up.prefix_id::char =  u.prefix
                                        LEFT JOIN company_bu cb ON cb.company_id = c.company_id

                                        WHERE 	c.company_id = $1 AND u.company_key_id = $1
                                                AND c.email_address != '' AND c.is_deleted=0;`, {
        type: QueryTypes.SELECT,
        bind: [companyId]
    })
}

const getCompaniesByCompanyTypeId = async (companyTypeId) => {
    return await sequelize.query(`SELECT ctm.company_key_id , c.company_name
                                            FROM company_type_map ctm 
                                            INNER JOIN company c ON c.company_id = ctm.company_id and c.is_deleted = 0 and c.is_active=1
                                            WHERE ctm.company_type_id = $1
                                            -- UNION
                                            -- Select inditex_id,inditex_name from inditex_brands where is_deleted = 0
                                            UNION 
                                            Select '0','Others'
                                            UNION
                                            SELECT '0','Not Known'
                                            ORDER BY company_name ASC;`, {
        bind: [companyTypeId],
        type: QueryTypes.SELECT
    })
}

const getMaxVersionFromCompanyHistoryTable = async (companyKeyId) => {
    return await sequelize.query(`SELECT max(version) from company_history where company_id = $1;`, {
        bind: [companyKeyId],
        type: QueryTypes.SELECT
    })
}

const getCompanyTypeIdFromCompanyId = async (companyKeyId) => {
    const companyTypeId = await sequelize.query(`SELECT company_type_id from company_type_map where company_id = $1 LIMIT 1;`, {
        bind: [companyKeyId],
        type: QueryTypes.SELECT
    })
    return companyTypeId.length > 0 ? companyTypeId[0].company_type_id : null
}

const getCompanyTypeNameFromCompanyTypeId = async (companyTypeId) => {
    const companyName = await sequelize.query(`SELECT company_type_name from company_type where company_type_id = $1`, {
        bind: [companyTypeId],
        type: QueryTypes.SELECT
    })
    return companyName.length > 0 ? companyName[0].company_type_name : null
}

const updateCompanyHistoryService = async (arr) => {
    return await sequelize.query(`INSERT INTO company_history 
                    (   company_id, 
                        company_name, 
                        company_address, 
                        parent_company_id, 
                        company_url, 
                        company_desc, 
                        company_logo, 
                        awards, 
                        company_gst, 
                        rejected_reason, 
                        rejected_date, 
                        is_active, 
                        is_deleted, 
                        country, 
                        state, 
                        city, 
                        zip, 
                        email_address, 
                        phone_number, 
                        additional_phone, 
                        latitude, 
                        longitude, 
                        is_external, 
                        is_export, 
                        referred_name, 
                        referred_company_name, 
                        referred_email, 
                        referred_phone, 
                        created_date, 
                        modified_date, 
                        created_by, 
                        modified_by,
                        version, 
                        company_type_id, 
                        company_type_name,
                        cert_1_yn, cert_1_created_date, cert_1_modified_date, 
                        cert_2_yn, cert_2_created_date, cert_2_modified_date, 
                        cert_3_yn, cert_3_created_date, cert_3_modified_date,
                        cert_4_yn, cert_4_created_date, cert_4_modified_date, 
                        cert_5_yn, cert_5_created_date, cert_5_modified_date, 
                        cert_6_yn, cert_6_created_date, cert_6_modified_date, 
                        cert_7_yn, cert_7_created_date, cert_7_modified_date, 
                        cert_8_yn, cert_8_created_date, cert_8_modified_date, 
                        cert_9_yn, cert_9_created_date, cert_9_modified_date, 
                        cert_10_yn, cert_10_created_date, cert_10_modified_date, 
                        cert_11_yn, cert_11_created_date, cert_11_modified_date, 
                        cert_12_yn, cert_12_created_date, cert_12_modified_date, 
                        cert_13_yn, cert_13_created_date, cert_13_modified_date,
                        company_history_id
                        ) 
                        
                        SELECT
                            c.company_id,
                            c.company_name,
                            c.company_address,
                            c.parent_company_id,
                            c.company_url,
                            c.company_desc,
                            c.company_logo,
                            c.awards,
                            c.company_gst,
                            c.rejected_reason,
                            c.rejected_date,
                            c.is_active,
                            c.is_deleted,
                            c.country,
                            c.state,
                            c.city,
                            c.zip,
                            c.email_address,
                            c.phone_number,
                            c.additional_phone,
                            c.latitude,
                            c.longitude,
                            c.is_external,
                            c.is_export,
                            c.referred_name,
                            c.referred_company_name,
                            c.referred_email,
                            c.referred_phone,
                            c.created_date,
                            c.modified_date,
                            c.created_by,
                            c.modified_by,
                            $1,
                            $2,
                            $3,
                            $4,$5,$6,
                            $7,$8,$9,
                            $10,$11,$12,
                            $13,$14,$15,
                            $16,$17,$18,
                            $19,$20,$21,
                            $22,$23,$24,
                            $25,$26,$27,
                            $28,$29,$30,
                            $31,$32,$33,
                            $34,$35,$36,
                            $37,$38,$39,
                            $40,$41,$42,
                            $44
                        FROM
                           company c
                        WHERE 
                                company_id = $43;`, {
        bind: arr,
        type: QueryTypes.UPDATE
    })
}

const checkCertExists = async (companyKeyId, certificateId) => {
    return await sequelize.query(`SELECT certificate_id as certId, created_date , modified_date
                                            FROM certificates
                                            WHERE certificate_list_id = $2 and company_key_id = $1 and is_deleted = 0;`, {
        bind: [companyKeyId, certificateId],
        type: QueryTypes.SELECT
    })
}

const deleteCompany = async (results) => {
    return await sequelize.transaction(async (t) => {
        await sequelize.query(`UPDATE company
                            SET is_deleted = 1,
                            modified_date = now(),
                            modified_by = $userId
                            WHERE company_id = $companyId;`, {
            bind: results,
            type: QueryTypes.UPDATE,
            transaction: t
        })
        await sequelize.query(`UPDATE company
                            SET parent_company_id = NULL
                            WHERE parent_company_id = $companyId;`, {
            bind: results,
            type: QueryTypes.UPDATE,
            transaction: t
        })
        await sequelize.query(`UPDATE users 
                            SET is_deleted=1 
                            WHERE company_key_id=$companyId;`, {
            bind: results,
            type: QueryTypes.UPDATE,
            transaction: t
        })
    })
}

const updateCompany = async (results) => {
    return await sequelize.query(`UPDATE company
											SET	company_url = $companyUrl,
												company_desc = $companyDesc,
												company_gst = $companyGst,
												company_logo = $companyLogo,
												awards = $awards,
                                                additional_isd_code = $additionalIsdCode,
												additional_phone = $additionalPhone,
												additional_email = $additionalEmail,
												modified_date = now(),
												modified_by = $userId
										WHERE company_id = $companyId;`, {
        bind: results,
        type: QueryTypes.UPDATE
    })
}

export default {
    getPendingCompanies,
    getCompaniesByCompanyTypeId,
    getMaxVersionFromCompanyHistoryTable,
    getCompanyTypeIdFromCompanyId,
    getCompanyTypeNameFromCompanyTypeId,
    updateCompanyHistoryService,
    checkCertExists,
    deleteCompany,
    updateCompany
}