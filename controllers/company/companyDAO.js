import sequelize from "../../config/config.js";
import { QueryTypes } from "sequelize";


// MODIFIED FUNCTION TO GET RM_DETAILS FOR PENDING COMPANY
const getPendingCompanies = async (companyId) => {
    return await sequelize.query(`SELECT 	c.company_id,  
                                            c.company_name,
                                            c.company_logo,
                                            c.is_active,
                                            c.rejected_reason,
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
                                            u.user_id,
                                            u.first_name,
                                            u.last_name,
                                            c.phone_number,
                                            u.prefix,
                                            up.prefix_name,
                                            c.additional_phone,
                                            c.awards,
                                            c.additional_email,
                                            cb.company_bu_name,
                                            cb.company_bu_id,
                                            u.is_active as user_is_active,
                                            rm.rm_id,
                                            rm.rm_name,
                                            rm.rm_prefix,
                                            rm.rm_isd,
                                            rm.rm_email,
                                            rm.rm_phone_number,
                                            rm.rm_notify_mail
                                        FROM company c
                                        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
                                        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
                                        LEFT JOIN company parentcompany ON parentcompany.company_id = c.parent_company_id
                                        INNER JOIN users u ON u.company_key_id = c.company_id
                                        LEFT JOIN user_prefix up ON up.prefix_id::char =  u.prefix
                                        LEFT JOIN company_bu cb ON cb.company_id = c.company_id
                                        LEFT JOIN company_rm_mapping crm ON $1 = crm.company_id AND crm.is_deleted = 0
                                        LEFT JOIN rm_users rm ON crm.rm_id = rm.rm_id
                                        WHERE c.company_id = $1 AND u.company_key_id = $1
                                                AND c.email_address != '' AND c.is_deleted=0 order by c.company_id DESC;`, {
        type: QueryTypes.SELECT,
        bind: [companyId]
    })
}

const getPendingCompaniesCount = async (companyId) => {
    return await sequelize.query(`SELECT COUNT(c.company_id)  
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
    return await sequelize.query(`SELECT ctm.company_id , c.company_name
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
    console.log('companyKeyId', companyKeyId)
    const companyTypeId = await sequelize.query(`SELECT company_type_id from company_type_map where company_id = $1 LIMIT 1;`, {
        bind: [companyKeyId],
        type: QueryTypes.SELECT
    })
    return companyTypeId.length > 0 ? companyTypeId[0].company_type_id : null
}

const deleteExistingCompanyRoles = async (companyId) => {
    return await sequelize.query(`DELETE FROM company_roles_mapping WHERE company_key_id = $1;`, {
        bind: [companyId],
        type: QueryTypes.DELETE
    })
}

const getCompanyTypeNameFromCompanyTypeId = async (companyTypeId) => {
    const companyName = await sequelize.query(`SELECT company_type_name from company_type where company_type_id = $1`, {
        bind: [companyTypeId],
        type: QueryTypes.SELECT
    })
    return companyName.length > 0 ? companyName[0].company_type_name : null
}
// added RM details in company history
const updateCompanyHistoryService = async (arr, transaction) => {
    const value = {
        bind: arr,
        type: QueryTypes.UPDATE
    }
    if (transaction) {
        value.transaction = transaction
    }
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
                        company_history_id,
                        rm_prefix,
                        rm_name,
                        rm_email,
                        rm_isd,
                        rm_phone_number,
                        rm_notify_mail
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
                            $44, 
                            up.prefix_name,
                            rm.rm_name,
                            rm.rm_email,
                            rm.rm_isd,
                            rm.rm_phone_number,
                            rm.rm_notify_mail
                        FROM
                           company c
                           LEFT JOIN company_rm_mapping crm ON c.company_id = crm.company_id and crm.is_deleted = 0
                           LEFT JOIN rm_users rm ON rm.rm_id = crm.rm_id
                           LEFT JOIN user_prefix up ON up.prefix_id::text = rm.rm_prefix
                        WHERE 
                                c.company_id = $43;`, value)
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
    console.log(results)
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

// Function to get company ID by company key ID
const getCompanyIdByCompanyKeyId = async (values) => {
    const resp = await sequelize.query(
        'SELECT company_id FROM vw_companies WHERE company_key_id = $companyKeyId',
        {
            bind: values, // Binding the parameter 'companyKeyId'
            type: sequelize.QueryTypes.SELECT
        }
    );
    return resp[0]?.company_id;
};

// Function to update company to normal state
const updateCompanyToNormal = async (values) => {
    await sequelize.query(
        `
            UPDATE company
            SET is_external = 0, 
            modified_by = $userId
            WHERE company_id = $companyKeyId
            `,
        {
            bind: values,
            type: sequelize.QueryTypes.UPDATE
        }
    );
};

// Function to get company role ID from company roles mapping
const getCompanyRoleIdFromCompanyRolesMapping = async (values) => {
    console.log(values)
    return await sequelize.query(
        `
        SELECT company_role_id 
        FROM company_roles_mapping
        WHERE company_key_id = $companyKeyId 
        AND is_deleted = 0;
        `,
        {
            bind: values, // Using $keyname format for named parameters in the bind object
            type: sequelize.QueryTypes.SELECT
        }
    );
}

// Function to fetch a LIMIT-OFFSET query for pagination
const limitQueryFetch = async (page_size, record_start_count) => {
    return (` LIMIT ${page_size} OFFSET ${record_start_count}`);
}

// Function to retrieve distinct country data
const countryDataRetrieval = async () => {
    return await sequelize.query(`
        SELECT string_agg(DISTINCT (country)) 
        FROM company 
        WHERE country IS NOT NULL 
            AND country <> '' 
            AND country <> '.' 
            AND country <> '{{7*7}}'
            AND country NOT IN ('India', 'China', 'Turkey', 'Bangladesh', 'United Kingdom', 'Indonesia', 'Vietnam', 'Sri Lanka', 'Korea');
    `, {
        type: sequelize.QueryTypes.SELECT,
    });
};

// Function for string aggregation (missing parameters)
const stringAggregation = async (in_country, rest_of_world) => {
    return await sequelize.query(`string_agg(${in_country},',',${rest_of_world}`);
}

// Function to drop a temporary company table
const dropTempCompanyTable = async () => {
    return await sequelize.query(`DROP TABLE IF EXISTS temp_company_list;`);
}

// Function to construct a search query for filtering company data
const searchQuery = async (search_text) => {
    const query = `
        AND (
          '${search_text}' is null 
          OR c.company_name ILIKE concat('${search_text}', '%')
          OR pc.company_name ILIKE concat('${search_text}', '%')
          OR c.state ILIKE concat( '${search_text}', '%')
          OR c.city ILIKE concat('${search_text}', '%')   
          OR c.email_address ILIKE concat('${search_text}', '%') 
          OR c.country ILIKE concat( '${search_text}', '%') 
          OR ct.company_type_name ILIKE concat( '${search_text}', '%') 
        )
      `;
    return query;
}

// Function to create a temporary company table for admin
const createTempCompanyTableForAdmin = async (rownumber, in_company_type, in_country, limitQuery, search_text) => {
    const search = await searchQuery(search_text);

    return await sequelize.query(`
        CREATE TEMPORARY TABLE temp_company_list AS
        SELECT
          ($rownumber + 1) as ID,
          ctm.company_key_id,
          c.company_id,
          c.company_name,
          ct.company_type_id,
          ct.company_type_name,
          c.parent_company_id,
          pc.company_name as parent_company_name,
          c.company_address,
          c.country,
          c.state,
          c.city,
          c.zip,
          c.email_address,
          c.phone_number,
          c.latitude,
          c.longitude,
          c.created_date,
          c.modified_date,
          c.is_active
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted = 0 AND c.is_active = 1 
          ${search}
          AND ($in_company_type::text IS NULL OR $in_company_type::text = '' OR ct.company_type_name = ANY (string_to_array($in_company_type::text, ',')))
            AND ($in_country::text IS NULL OR $in_country::text = '' OR c.country = ANY (string_to_array($in_country::text, ',')))
        ORDER BY c.company_name
        ${limitQuery};
    `, {
        bind: {
            rownumber: rownumber,
            in_company_type: in_company_type,
            in_country: in_country,
        },
        type: sequelize.QueryTypes.RAW,
    });
};


// Function to get the count of distinct company names in the temporary company list
const tempCompanyNameCount = async () => {
    const result = await sequelize.query('SELECT COUNT(company_name) FROM temp_company_list;', {
        type: sequelize.QueryTypes.SELECT,
    });
    return result[0].count;
};

// Function to get the count of all records in the temporary company list
const tempCompanyCount = async () => {
    return await sequelize.query(`SELECT COUNT(*)
    FROM company c
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    LEFT JOIN company pc ON pc.company_id = c.parent_company_id
    WHERE c.is_deleted = 0 
        AND c.is_active = 1 
        AND (
            $searchText::varchar IS NULL 
            OR c.company_name LIKE CONCAT('%', $searchText, '%')
            OR pc.company_name LIKE CONCAT('%', #searchText , '%')
            OR c.state LIKE CONCAT('%', #searchText , '%')
            OR c.city LIKE CONCAT('%', #searchText , '%')   
            OR c.email_address LIKE CONCAT('%', #searchText , '%') 
            OR c.country LIKE CONCAT('%', #searchText , '%') 
            OR ct.company_type_name LIKE CONCAT('%', #searchText , '%') 
        )
        AND (in_company_type IS NULL OR in_company_type = '' OR FIND_IN_SET(ct.company_type_name, in_company_type))
        AND (in_country IS NULL OR in_country = '' OR FIND_IN_SET(c.country, in_country));
`, {
        type: sequelize.QueryTypes.SELECT,
    });
};

// Function to fetch all records for Admin
const fetchCompanyRecordsForAdmin = async () => {
    const data = await sequelize.query(`SELECT  (@rownumber := @rownumber + 1) as ID,
            ctm.company_key_id,
            c.company_id,
            c.company_name,
            c.company_logo,
            c.is_active,
            c.rejected_reason,
            ct.company_type_id,
            ct.company_type_name,    
            c.parent_company_id,
            pc.company_name as parent_company_name,
            c.company_address,            
            c.country,
            c.state,
            c.city,
            c.zip,
            c.email_address,
            c.phone_number,
            c.latitude,
            c.longitude,
            c.created_date,
            c.modified_date,
            c.is_active
    FROM company c
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    LEFT JOIN company pc ON pc.company_id = c.parent_company_id
    WHERE c.is_deleted = 0 
        AND c.is_active = 1 
        AND (
            $searchText IS NULL 
            OR c.company_name ILIKE CONCAT('%', $searchText, '%')
            OR pc.company_name ILIKE CONCAT('%', $searchText, '%')
            OR c.state ILIKE CONCAT('%', $searchText, '%')
            OR c.city ILIKE CONCAT('%', $searchText, '%')   
            OR c.email_address ILIKE CONCAT('%', $searchText, '%') 
            OR c.country ILIKE CONCAT('%', $searchText, '%') 
            OR ct.company_type_name ILIKE CONCAT('%', $searchText, '%') 
        )
        AND ($in_company_type IS NULL OR $in_company_type = '' OR FIND_IN_SET(ct.company_type_name, in_company_type))
        AND ($in_country IS NULL OR $in_country = '' OR FIND_IN_SET(c.country, $in_country))
    ORDER BY c.company_name
    LIMIT record_start_count, $page_size`, {
        type: sequelize.QueryTypes.SELECT,
    });
    return data;
};

// Function to drop a temporary table used for partner company types
const dropPartnerCompanyTypeTable = async () => {
    return await sequelize.query('DROP TABLE IF EXISTS tbl_partner_company_type_ids;');
}

// Function to construct a LIMIT-OFFSET query for pagination
const recordPagination = async (pageSize, recordStartCount) => {
    return ` LIMIT ${pageSize} OFFSET ${recordStartCount}`
}

// Function to get company details by company key ID
const getCompanyDetailsById = async (values) => {
    return await sequelize.query(`
    SELECT  
        ctm.company_key_id,
        c.company_name,
        c.company_logo,
        c.is_active,
        c.rejected_reason,
        ct.company_type_id,
        ct.company_type_name,    
        c.company_address,
        c.parent_company_id,
        parentcompany.company_name as parent_company_name,
        linkedproduct.product_name as forest_product_name,
        conversionfactor.conversion_factor as conversion_factor,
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
        c.company_url,
        c.company_desc,
        c.company_logo,
        c.awards,
        c.company_gst,
        c.rejected_reason,
        c.rejected_date,
        c.is_active,
        c.additional_phone,
        c.additional_email,
        c.referred_name,
        c.referred_company_name,
        c.referred_email,
        c.referred_phone,
        cb.company_bu_name,
        rm.rm_id,
        rm.rm_name,
        rm.rm_prefix,
        rm.rm_isd,
        rm.rm_phone_number,
        rm.rm_notify_mail,
        rm.rm_email
    FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company parentcompany ON parentcompany.company_id = c.parent_company_id
        LEFT JOIN company_bu cb ON cb.company_bu_id = c.company_id
        
        LEFT JOIN product linkedproduct ON linkedproduct.product_id = (
            SELECT product_id 
            FROM forest_product_mapping  
            WHERE forest_company_key_id = (
                SELECT company_key_id 
                FROM company_type_map  
                WHERE company_key_id = $companyId
            )
        )
        LEFT JOIN pulp_conversion_factor conversionfactor ON conversionfactor.company_key_id = $companyId AND conversionfactor.is_deleted = 0
        
        LEFT JOIN company_rm_mapping crm ON $companyId = crm.company_id AND crm.is_deleted = 0
        LEFT JOIN rm_users rm ON crm.rm_id = rm.rm_id 
    WHERE   
        ctm.company_key_id = $companyId
        AND c.is_active = 1 
        AND c.is_deleted = 0;
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT,
    });
}

// Fetching the child company details of the current company which we are viewing, on behalf of company id.
const getChildCompany = async (values) => {
    return await sequelize.query(`
    SELECT  
        ctm.company_key_id,
        c.company_name,
        CASE 
        WHEN ct.company_type_id = 9 THEN 
            CONCAT(
                'Integrated Player (',
                (
                    SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                    FROM (
                        SELECT DISTINCT
                            CASE 
                                WHEN cr.company_role_shortname = 'GM' THEN 'Garment'
                                WHEN cr.company_role_shortname = 'SPG' THEN 'Spinner'
                                WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                ELSE cr.company_role_shortname
                            END AS label,
                            CASE 
                                WHEN cr.company_role_shortname = 'SPG' THEN 1
                                WHEN cr.company_role_shortname = 'GFM' THEN 2
                                WHEN cr.company_role_shortname = 'FFM' THEN 3
                                WHEN cr.company_role_shortname = 'Garment' THEN 4
                                ELSE 5
                            END AS sort_order
                        FROM company_roles_mapping crm
                        JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                        WHERE crm.company_key_id = c.company_id
                    ) AS mapped
                ),
                ')'
            )
        ELSE ct.company_type_name
    END AS company_type_name,
        c.company_logo,
        c.is_active,
        c.rejected_reason,
        ct.company_type_id,
       -- ct.company_type_name,    
        c.company_address,
        c.parent_company_id,
        c.company_gst,
        c.company_url,
        c.country,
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
        rm_users.rm_name,
        rm_users.rm_email,
        rm_users.rm_phone_number
     
        
    FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company parentcompany ON parentcompany.company_id = c.parent_company_id
        LEFT JOIN company_bu cb ON cb.company_bu_id = c.company_id
        LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
        LEFT JOIN rm_users ON rm_users.rm_id = company_rm_mapping.rm_id 
        
    WHERE   
        c.parent_company_id = $companyId
        AND c.is_active = 1 
        AND c.is_deleted = 0;
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT,
    });
}

// Fetching the users associated with the company, on behalf of company id.
const getCompanyUsers = async (value) => {
    const res = await sequelize.query(`SELECT u.user_id, u.email, u.first_name, u.last_name ,u.notify_users_email,
    CASE 
    WHEN ct.company_type_id = 9 THEN 
        CONCAT(
            'Integrated Player (',
            (
                SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                FROM (
                    SELECT DISTINCT
                        CASE 
                            WHEN cr.company_role_shortname = 'GM' THEN 'Garment'
                            WHEN cr.company_role_shortname = 'SPG' THEN 'Spinner'
                            WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                            WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                            ELSE cr.company_role_shortname
                        END AS label,
                        CASE 
                            WHEN cr.company_role_shortname = 'SPG' THEN 1
                            WHEN cr.company_role_shortname = 'GFM' THEN 2
                            WHEN cr.company_role_shortname = 'FFM' THEN 3
                            WHEN cr.company_role_shortname = 'Garment' THEN 4
                            ELSE 5
                        END AS sort_order
                    FROM company_roles_mapping crm
                    JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                    WHERE crm.company_key_id = c.company_id
                ) AS mapped
            ),
            ')'
        )
    ELSE ct.company_type_name
END AS company_type_name, 
    
     u.user_type, u.is_active,u.user_type
    FROM users u
    INNER JOIN company c ON c.company_id = u.company_key_id
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    WHERE u.company_key_id = $companyId AND u.is_deleted = 0`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res
    } else {
        return null
    }
}

// Function to get company ID from the view companies based on company key ID
const getCompanyIdFromViewCompanies = async (values) => {
    const resp = await sequelize.query(
        'SELECT company_id FROM vw_companies WHERE company_key_id = $companyKeyId', {
        bind: values,
        type: sequelize.QueryTypes.SELECT
    });
    return resp.length > 0 ? resp[0].company_id : null;
}

// Function to update parent company ID in the company table
const updateParentCompanyId = async (values) => {
    const resp = await sequelize.query(
        'UPDATE company SET parent_company_id = $parentCompanyId WHERE company_id = $companyId', {
        bind: values,
        type: sequelize.QueryTypes.UPDATE
    });
    return resp;
}

// Function to fetch company history with user emails
const companyHistory = async () => {
    return await sequelize.query(`
    SELECT ch.*,TO_CHAR(ch.created_date, 'DD-MON-YYYY') as created_date, TO_CHAR(ch.modified_date, 'DD-MON-YYYY') as modified_date,
    TO_CHAR(ch.cert_1_created_date, 'DD-MON-YYYY') as cert_1_created_date,
    TO_CHAR(ch.cert_1_modified_date, 'DD-MON-YYYY') as cert_1_modified_date,
    TO_CHAR(ch.cert_2_created_date, 'DD-MON-YYYY') as cert_2_created_date,
    TO_CHAR(ch.cert_2_modified_date, 'DD-MON-YYYY') as cert_2_modified_date,
    TO_CHAR(ch.cert_3_created_date, 'DD-MON-YYYY') as cert_3_created_date,
    TO_CHAR(ch.cert_3_modified_date, 'DD-MON-YYYY') as cert_3_modified_date,
    TO_CHAR(ch.cert_4_created_date, 'DD-MON-YYYY') as cert_4_created_date,
    TO_CHAR(ch.cert_4_modified_date, 'DD-MON-YYYY') as cert_4_modified_date,
    TO_CHAR(ch.cert_5_created_date, 'DD-MON-YYYY') as cert_5_created_date,
    TO_CHAR(ch.cert_5_modified_date, 'DD-MON-YYYY') as cert_5_modified_date,
    TO_CHAR(ch.cert_6_created_date, 'DD-MON-YYYY') as cert_6_created_date,
    TO_CHAR(ch.cert_6_modified_date, 'DD-MON-YYYY') as cert_6_modified_date,
    TO_CHAR(ch.cert_7_created_date, 'DD-MON-YYYY') as cert_7_created_date,
    TO_CHAR(ch.cert_7_modified_date, 'DD-MON-YYYY') as cert_7_modified_date,
    TO_CHAR(ch.cert_8_created_date, 'DD-MON-YYYY') as cert_8_created_date,
    TO_CHAR(ch.cert_8_modified_date, 'DD-MON-YYYY') as cert_8_modified_date,
    TO_CHAR(ch.cert_9_created_date, 'DD-MON-YYYY') as cert_9_created_date,
    TO_CHAR(ch.cert_9_modified_date, 'DD-MON-YYYY') as cert_9_modified_date,
    TO_CHAR(ch.cert_10_created_date, 'DD-MON-YYYY') as cert_10_created_date,
    TO_CHAR(ch.cert_10_modified_date, 'DD-MON-YYYY') as cert_10_modified_date,
    TO_CHAR(ch.cert_11_created_date, 'DD-MON-YYYY') as cert_11_created_date,
    TO_CHAR(ch.cert_11_modified_date, 'DD-MON-YYYY') as cert_11_modified_date,
    TO_CHAR(ch.cert_12_created_date, 'DD-MON-YYYY') as cert_12_created_date,
    TO_CHAR(ch.cert_12_modified_date, 'DD-MON-YYYY') as cert_12_modified_date,
    TO_CHAR(ch.cert_13_created_date, 'DD-MON-YYYY') as cert_13_created_date,
    TO_CHAR(ch.cert_13_modified_date, 'DD-MON-YYYY') as cert_13_modified_date,

    u1.email AS created_by_email, u2.email AS modified_by_email
    FROM company_history ch
    LEFT JOIN users u1 ON u1.user_id = ch.created_by
    LEFT JOIN users u2 ON u2.user_id = ch.modified_by
    order by ch.company_history_id ASC;
`, {
        type: sequelize.QueryTypes.SELECT,
        bind: {}
    });
}

// Function to retrieve company roles with Inditex and other miscellaneous roles
const companyRoleWithInditex = async (values) => {
    return await sequelize.query(`
        SELECT crm.company_key_id, c.company_name
        FROM company_roles_mapping crm
        INNER JOIN company c ON c.company_id = crm.company_key_id
        WHERE crm.company_role_id = $companyTypeId 
            AND c.company_name IS NOT NULL 
            AND c.is_deleted = 0 
            AND c.is_active = 1 
            AND crm.company_key_id <> 1636 
            AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')
        UNION
        SELECT inditex_id, inditex_name FROM inditex_brands WHERE is_deleted = 0 
        UNION 
        SELECT '0', 'Others'
        UNION
        SELECT '0', 'Others - Unknown'
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT
    });
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const companyRoleWithInditexDummy = async (values) => {
    return await sequelize.query(`
        SELECT crm.company_key_id, c.company_name
        FROM company_roles_mapping crm
        INNER JOIN company c ON c.company_id = crm.company_key_id
        WHERE crm.company_role_id = $companyTypeId 
            AND c.company_name IS NOT NULL 
            AND c.is_deleted = 0 
            AND c.is_active = 1 
            AND crm.company_key_id <> 1636 
            ${values.isDummy == 'No' ? "AND crm.company_key_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}

        UNION
        SELECT inditex_id, inditex_name FROM inditex_brands WHERE is_deleted = 0 
        UNION 
        SELECT '0', 'Others'
        UNION
        SELECT '0', 'Others - Unknown'
    ORDER BY company_name`, {
        bind: values,
        type: sequelize.QueryTypes.SELECT
    });
};

// Function to retrieve company roles without Inditex and other miscellaneous roles
const companyRoleWithoutInditex = async (values) => {
    return await sequelize.query(`
        SELECT crm.company_key_id, c.company_name
        FROM company_roles_mapping crm
        INNER JOIN company c ON c.company_id = crm.company_key_id
        WHERE crm.company_role_id = $companyTypeId 
            AND c.company_name IS NOT NULL 
            AND c.is_deleted = 0 
            AND c.is_active = 1 
            AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')
        UNION 
        SELECT '0', 'Others'
        UNION
        SELECT '0', 'Others - Unknown'
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT
    });
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const companyRoleWithoutInditexDummy = async (values) => {
    return await sequelize.query(`
        SELECT crm.company_key_id, c.company_name
        FROM company_roles_mapping crm
        INNER JOIN company c ON c.company_id = crm.company_key_id
        WHERE crm.company_role_id = $companyTypeId 
            AND c.company_name IS NOT NULL 
            AND c.is_deleted = 0 
            AND c.is_active = 1 
            ${values.isDummy == 'No' ? "AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}

        UNION 
        SELECT '0', 'Others'
        UNION
        SELECT '0', 'Others - Unknown'
    ORDER BY company_name`, {
        bind: values,
        type: sequelize.QueryTypes.SELECT
    });
};

// Function to create a temporary company table for brand with search criteria
const createTempCompanyTableForBrand = async (rownumber, limitQuery, search_text) => {
    const search = await searchQuery(search_text);
    return await sequelize.query(`
    CREATE TEMPORARY TABLE temp_company_list
    AS
    SELECT ($rownumber + 1) as ID,
        ctm.company_key_id,
        c.company_id,
        c.company_name,
        ct.company_type_id,
        ct.company_type_name,
        c.parent_company_id,
        pc.company_name as parent_company_name,
        c.company_address,
        c.country,
        c.state,
        c.city,
        c.zip,
        c.email_address,
        c.phone_number,
        c.latitude,
        c.longitude,
        c.created_date,
        c.modified_date,
        c.is_active
    FROM company c
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    LEFT JOIN company pc ON pc.company_id = c.parent_company_id
    WHERE c.is_deleted = 0
    AND c.is_active = 1
    AND ct.company_type_id <> 6
    ${search}
    ORDER BY c.company_name ${limitQuery};
    `, {
        bind: {
            rownumber: rownumber,
            limitQuery: sequelize.literal(limitQuery),
        },
        type: sequelize.QueryTypes.SELECT,
    });
}

// Function to create a temporary company table for brand without search criteria
const createTempCompanyTableForBrandWithNoSearch = async (rownumber, limitQuery) => {
    return await sequelize.query(`
        CREATE TEMPORARY TABLE temp_company_list
        AS
        SELECT ($rownumber + 1) as ID,
            ctm.company_key_id,
            c.company_id,
            c.company_name,
            ct.company_type_id,
            ct.company_type_name,
            c.parent_company_id,
            pc.company_name as parent_company_name,
            c.company_address,
            c.country,
            c.state,
            c.city,
            c.zip,
            c.email_address,
            c.phone_number,
            c.latitude,
            c.longitude,
            c.created_date,
            c.modified_date,
            c.is_active
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted = 0
        AND c.is_active = 1
        AND ct.company_type_id <> 6
        ORDER BY c.company_name ${limitQuery};
    `, {
        bind: {
            rownumber: rownumber,
            limitQuery: sequelize.literal(limitQuery),
        },
    });
};


// Function to create a temporary table for partner company types
const createPartnerCompanyTypeTable = async () => {
    return await sequelize.query(`
        CREATE TEMPORARY TABLE tbl_partner_company_type_ids (
            partner_type_id INT,
            partner_role_id INT
        );
    `, {
        type: sequelize.QueryTypes.RAW,
    });
}

// Function to insert data into the temporary table for partner company types
const insertIntoPartnerCompanyTypeTable = async (in_company_key_id) => {
    return await sequelize.query(`
        INSERT INTO tbl_partner_company_type_ids (partner_type_id, partner_role_id)
        SELECT partner_company_type_id, partner_role_id
        FROM vcp_partner_role_type_mapping
        WHERE company_role_id IN (
            SELECT company_role_id 
            FROM company_roles_mapping 
            WHERE company_key_id = $in_company_key_id AND is_deleted = 0
        );
    `, {
        bind: {
            in_company_key_id: in_company_key_id,
        },
        type: sequelize.QueryTypes.RAW,
    });
}

// Function to create a temporary table for VCP companies
const createTempCompanyTableForVCP = async (rownumber, in_company_type, in_country, search_text, limitQuery) => {
    const search = await searchQuery(search_text);

    await sequelize.query(`
        CREATE TEMPORARY TABLE temp_company_list
        AS
        SELECT
            ($rownumber + 1) as ID,
            ctm.company_key_id,
            c.company_id,
            c.company_name,
            ct.company_type_id,
            ct.company_type_name,
            c.parent_company_id,
            pc.company_name as parent_company_name,
            c.company_address,
            c.country,
            c.state,
            c.city,
            c.zip,
            c.email_address,
            CASE 
                WHEN c.country = 'TURKEY' THEN null
                ELSE c.phone_number 
            END AS phone_number,
            c.latitude,
            c.longitude,
            c.created_date,
            c.modified_date,
            c.is_active
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted = 0 AND c.is_active = 1 
            AND crm.company_role_id IN (SELECT partner_type_id FROM tbl_partner_company_type_ids)
            ${search}
            AND ($in_company_type::text IS NULL OR $in_company_type::text = '' OR ct.company_type_name = ANY (string_to_array($in_company_type::text, ',')))
            AND ($in_country::text IS NULL OR $in_country::text = '' OR c.country = ANY (string_to_array($in_country::text, ',')))
        ORDER BY c.company_name
        ${limitQuery};
    `, {
        bind: {
            rownumber: rownumber,
            in_company_type: in_company_type,
            in_country: in_country,
        },
        type: sequelize.QueryTypes.RAW,
    });
}


// Function to fetch partner role types based on company key ID
const partnerRoleType = async (values) => {
    return await sequelize.query(`
        SELECT DISTINCT vprtm.partner_company_type_id as company_type_id, vprtm.partner_role_id, ct.company_type_name
        FROM vcp_partner_role_type_mapping vprtm, company_type ct
        WHERE vprtm.partner_company_type_id = ct.company_type_id
        AND vprtm.is_deleted = 0
        AND vprtm.company_role_id IN (
            SELECT company_role_id
            FROM company_roles_mapping
            WHERE company_key_id = $inCompanyKeyId
            AND is_deleted = 0
        ) ORDER BY company_type_name;
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT,
    })
}

// Function to fetch all buyer companies based on company key ID
const fetchAllBuyerCompanies = async (values) => {
    return await sequelize.query(`
        SELECT DISTINCT vwc.company_key_id, vwc.company_name, vwc.company_type_shortname, vwc.company_type_name 
        FROM vw_companies vwc 
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
        INNER JOIN company c ON c.company_id = vwc.company_key_id
        WHERE crm.company_role_id IN (
            SELECT company_type_id FROM company_type_access_map 
            WHERE access_company_type_id IN (
                SELECT company_role_id FROM company_roles_mapping 
                WHERE company_key_id = $companyId)
        ) AND vwc.is_external = 0 AND vwc.company_key_id <> $companyId
        AND c.is_active = 1 AND vwc.company_key_id <> 1636 
                        
        UNION
        
        SELECT vwc1.company_key_id, vwc1.company_name, vwc1.company_type_shortname, vwc1.company_type_name 
        FROM vw_companies vwc1
        INNER JOIN company_vendor_mapping cvm ON vwc1.company_key_id = cvm.vendor_company_key_id
        WHERE vwc1.is_external = 1 AND cvm.company_key_id = $companyId
        AND vwc1.company_key_id <> $companyId
        ORDER BY company_key_id desc;
    `, {
        bind: values,
        type: sequelize.QueryTypes.SELECT,
    })
}

// Function to fetch all supplier companies based on company Id
const fetchAllSupplierCompanies = async (companyId) => {
    return await sequelize.query(`SELECT DISTINCT vwc.company_key_id,vwc.company_name, vwc.company_type_shortname , vwc.company_type_name 
		FROM vw_companies vwc 
		INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
        INNER JOIN company c ON c.company_id = vwc.company_key_id
		WHERE crm.company_role_id IN (
							
							SELECT access_company_type_id FROM company_type_access_map 
								WHERE company_type_id IN (
									
									SELECT company_role_id FROM company_roles_mapping 
										WHERE company_key_id=$1)
						) 
				AND vwc.company_key_id <> $1 
                AND vwc.company_name is not null 
                AND  c.is_active = 1
			ORDER BY company_name;	`,
        {
            type: QueryTypes.SELECT,
            bind: [companyId]
        })
}

// DAO To Get Company Listing for Brand

const getCompanyListingForBrand = async (values, limitQuery) => {
    const resp = await sequelize.query(`SELECT
    ROW_NUMBER() OVER (ORDER BY c.company_name) AS ID,
    ctm.company_key_id,
    c.company_id,
    c.company_name,
    c.company_logo,
    ct.company_type_id,
    ct.company_type_name,
    c.parent_company_id,
    pc.company_name AS parent_company_name,
    c.company_address,
    c.country,
    c.state,
    c.city,
    c.zip,
    c.email_address,
    c.phone_number,
    c.latitude,
    c.longitude,
    c.created_date,
    c.modified_date,
    c.is_active
FROM company c
INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
LEFT JOIN company pc ON pc.company_id = c.parent_company_id
WHERE c.is_deleted = 0 AND c.is_active = 1 AND ct.company_type_id <> 6
AND (
    $searchText::varchar IS NULL
    OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR c.state ILIKE CONCAT('%', $searchText::varchar, '%')
    OR c.city ILIKE CONCAT('%', $searchText::varchar, '%')
    OR c.email_address ILIKE CONCAT('%', $searchText::varchar, '%')
    OR c.country ILIKE CONCAT('%', $searchText::varchar, '%')
    OR ct.company_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
)
ORDER BY c.company_name ${limitQuery};`, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return resp;
}

// Fetch Total Record Count of Company Listing For Brand
const fetchTotalCompanyCountForBrand = async (values) => {
    const resp = await sequelize.query(`SELECT COUNT(*)
    FROM company c
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    LEFT JOIN company pc ON pc.company_id = c.parent_company_id
    WHERE c.is_deleted = 0 AND c.is_active = 1 AND ct.company_type_id <> 6
    AND (
        $searchText::varchar IS NULL 
        OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
        OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.state ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.city ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.email_address ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.country ILIKE CONCAT('%', $searchText::varchar, '%')
        OR ct.company_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
    )`, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return resp;
}

// DAO to get company listing based on VCP
const getCompanyListingBasedOnVCP = async (values, limitQuery) => {
    const data = await sequelize.query(`SELECT  
    ROW_NUMBER() OVER (ORDER BY c.company_name) AS ID,
    ctm.company_key_id,
    c.company_id,
    c.company_name,
    c.company_logo,
    ct.company_type_id,
    ct.company_type_name,    
    c.parent_company_id,
    pc.company_name as parent_company_name,
    c.company_address,            
    c.country,
    c.state,
    c.city,
    c.zip,
    c.email_address,
    CASE 
        WHEN c.country = 'TURKEY' THEN null
        ELSE c.phone_number 
    END AS  phone_number,
    c.latitude,
    c.longitude,
    c.created_date,
    c.modified_date,
    c.is_active
FROM company c
INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
LEFT JOIN company pc ON pc.company_id = c.parent_company_id
WHERE 
    c.is_deleted = 0 
    AND c.is_active = 1  
    AND crm.company_role_id IN (
        SELECT partner_company_type_id 
        FROM vcp_partner_role_type_mapping 
        WHERE company_role_id IN (
            SELECT company_role_id 
            FROM company_roles_mapping 
            WHERE company_key_id = $inCompanyKeyId AND is_deleted = 0
        )
    )
    AND (
        $searchText::varchar IS NULL 
        OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
        OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.state ILIKE CONCAT('%', $searchText::varchar, '%')
        OR c.city ILIKE CONCAT('%', $searchText::varchar, '%')   
        OR c.email_address ILIKE CONCAT('%', $searchText::varchar, '%') 
        OR c.country ILIKE CONCAT('%', $searchText::varchar, '%') 
        OR ct.company_type_name ILIKE CONCAT('%', $searchText::varchar, '%') 
    )
    AND ($inCompanyType::varchar IS NULL OR $inCompanyType::varchar = '' OR ct.company_type_name = ANY(string_to_array($inCompanyType, ',')))
    AND ($inCountry::varchar IS NULL OR $inCountry::varchar = '' OR c.country = ANY(string_to_array($inCountry, ',')))
    ORDER BY c.company_name ${limitQuery};
 `, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return data;
}

// Fetch Total Record Count of the List of Companies Based on VCP
const fetchCompanyRecordsForVCP = async (values) => {
    const resp = await sequelize.query(`
        SELECT 
            COUNT(*)
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE 
            c.is_deleted = 0 
            AND c.is_active = 1  
            AND crm.company_role_id IN (
                SELECT partner_company_type_id 
                FROM vcp_partner_role_type_mapping 
                WHERE company_role_id IN (
                    SELECT company_role_id 
                    FROM company_roles_mapping 
                    WHERE company_key_id = $inCompanyKeyId AND is_deleted = 0
                )
            )
            AND (
                $searchText::varchar IS NULL 
                OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR c.state ILIKE CONCAT('%', $searchText::varchar, '%')
                OR c.city ILIKE CONCAT('%', $searchText::varchar, '%')   
                OR c.email_address ILIKE CONCAT('%', $searchText::varchar, '%') 
                OR c.country ILIKE CONCAT('%', $searchText::varchar, '%') 
                OR ct.company_type_name ILIKE CONCAT('%', $searchText::varchar, '%') 
            )
            AND ($inCompanyType::varchar IS NULL OR $inCompanyType::varchar = '' OR ct.company_type_name = ANY(string_to_array($inCompanyType, ',')))
            AND ($inCountry::varchar IS NULL OR $inCountry::varchar = '' OR c.country = ANY(string_to_array($inCountry, ',')))
    `, {
        bind: values,
        type: QueryTypes.SELECT
    });
    return resp[0];
}

// DAO to get Company Listing Based on VCP for Admin
const getCompanyListingBasedOnVCPForAdmin = async (values, limitQuery) => {
    const resp = await sequelize.query(`SELECT 
    ROW_NUMBER() OVER (ORDER BY c.company_name) AS ID,
    ctm.company_key_id,
    c.company_id,
    c.company_name,
    c.company_logo,
    ct.company_type_id,
    ct.company_type_name,    
    c.parent_company_id,
    pc.company_name as parent_company_name,
    c.company_address,            
    c.country,
    c.state,
    c.city,
    c.zip,
    c.email_address,
    c.phone_number,
    c.latitude,
    c.longitude,
    c.created_date,
    c.modified_date,
    c.is_active
FROM 
    company c
INNER JOIN 
    company_type_map ctm ON ctm.company_id = c.company_id
INNER JOIN 
    company_type ct ON ct.company_type_id = ctm.company_type_id
LEFT JOIN 
    company pc ON pc.company_id = c.parent_company_id
WHERE 
    c.is_deleted = 0 
    AND c.is_active = 1 
    AND (
        $searchText::varchar IS NULL 
        OR c.company_name ILIKE '%' || $searchText::varchar || '%'
        OR pc.company_name ILIKE '%' || $searchText::varchar || '%'
        OR c.state ILIKE '%' || $searchText::varchar || '%' 
        OR c.city ILIKE '%' || $searchText::varchar || '%'   
        OR c.email_address ILIKE '%' || $searchText::varchar || '%' 
        OR c.country ILIKE '%' || $searchText::varchar || '%' 
        OR ct.company_type_name ILIKE '%' || $searchText::varchar || '%' 
    )
    AND (
        $inCompanyType::varchar IS NULL 
        OR $inCompanyType::varchar = '' 
        OR ct.company_type_name = ANY (string_to_array($inCompanyType, ','))
    )
    AND (
        $inCountry::varchar IS NULL 
        OR $inCountry::varchar = '' 
        OR c.country = ANY (string_to_array($inCountry::varchar, ','))
    )
ORDER BY 
    c.company_name ${limitQuery};
`, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return resp;
}

//DAO to Fetch Total REcord Count of the List of Companies Based on VCP for ADMIN
const fetchCompanyRecordsForVCPInAdmin = async (values) => {
    const resp = await sequelize.query(`SELECT COUNT(*)
FROM 
    company c
INNER JOIN 
    company_type_map ctm ON ctm.company_id = c.company_id
INNER JOIN 
    company_type ct ON ct.company_type_id = ctm.company_type_id
LEFT JOIN 
    company pc ON pc.company_id = c.parent_company_id
WHERE 
    c.is_deleted = 0 
    AND c.is_active = 1 
    AND (
        $searchText::varchar IS NULL 
        OR c.company_name ILIKE '%' || $searchText::varchar || '%'
        OR pc.company_name ILIKE '%' || $searchText::varchar || '%'
        OR c.state ILIKE '%' || $searchText::varchar || '%' 
        OR c.city ILIKE '%' || $searchText::varchar || '%'   
        OR c.email_address ILIKE '%' || $searchText::varchar || '%' 
        OR c.country ILIKE '%' || $searchText::varchar || '%' 
        OR ct.company_type_name ILIKE '%' || $searchText::varchar || '%' 
    )
    AND (
        $inCompanyType::varchar IS NULL 
        OR $inCompanyType::varchar = '' 
        OR ct.company_type_name = ANY (string_to_array($inCompanyType, ','))
    )
    AND (
        $inCountry::varchar IS NULL 
        OR $inCountry::varchar = '' 
        OR c.country = ANY (string_to_array($inCountry::varchar, ','))
    );`, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return resp[0];
}

/*---------------------------DAO'S FOR FETCH---------------------------*/
//DAO to get Concatenated String of Rest of World Countries, i.e. except these: 'India', 'China', 'Turkey', 'Bangladesh', 'United Kingdom', 'Indonesia', 'Vietnam', 'Sri Lanka', 'Korea'
const getRestOftheWorldCountryList = async () => {
    const restOfTheWorldCountries = await sequelize.query(
        `(SELECT string_agg(distinct(country),',') from company where country is not null and country <> '' and country <> '.' and country <> '{{7*7}}'
  and country not in ('India', 'China', 'Turkey', 'Bangladesh', 'United Kingdom', 'Indonesia', 'Vietnam', 'Sri Lanka', 'Korea') and is_deleted=0 and is_active=1)`,
        {
            type: QueryTypes.SELECT,
        }
    );
    return restOfTheWorldCountries;
};
//DAO to get Count of all Active Companies in the portal
const fetchTotalRecordCountOfCompany = async () => {
    await sequelize.query(
        `SELECT COUNT(*) from company where is_deleted = 0 and is_active = 1;`,
        {
            type: QueryTypes.SELECT,
        }
    );
};
//DAO to fetch all (Active/Pending/Rejected) Company Names and ID's List in the portal
const getAllCompanyNamesIds = async () => {
    const companyNamesAndIDlist = sequelize.query(
        `SELECT vwc.company_key_id, vwc.company_name, vwc.company_id FROM vw_companies vwc WHERE vwc.is_deleted = 0;`,
        {
            type: QueryTypes.SELECT,
        }
    );
    return companyNamesAndIDlist;
};
//DAO to get all the active companies  based on serach_text, page_size, page_number, company_type_name, country_name
const getAllActiveCompanies = async (values) => {
    const activecompaniesdata = await sequelize.query(
        `SELECT 
      ctm.company_key_id,
      c.company_id,
			c.company_name,
            c.company_logo,
            c.is_active,
            c.rejected_reason,
			ct.company_type_id,
			ct.company_type_name,    
			c.parent_company_id,
      pc.company_name as parent_company_name,
      c.company_address,            
			c.country,
			c.state,
			c.city,
			c.zip,
			c.email_address,
			c.phone_number,
			c.latitude,
			c.longitude,
			c.created_date,
			c.modified_date,
            rm_users.rm_name,
      c.is_active,
      ARRAY_AGG(crm.company_role_id) AS company_role_id
	FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        LEFT JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id AND crm.is_deleted = 0
        LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
        LEFT JOIN rm_users ON rm_users.rm_id = company_rm_mapping.rm_id 
        WHERE c.is_active = 1 AND c.is_deleted=0
    AND (   $searchText :: varchar is null
            OR c.company_name ILIKE concat('%',  $searchText :: varchar, '%')
            OR pc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR c.state ILIKE concat('%', $searchText :: varchar, '%')
            OR c.city ILIKE concat('%', $searchText :: varchar, '%')
            OR c.email_address ILIKE concat('%', $searchText :: varchar, '%')
            OR c.email_address ILIKE concat('%', $searchText :: varchar, '%')
            OR rm_users.rm_name ILIKE concat('%', $searchText :: varchar, '%') )
    AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
    AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
      GROUP BY ctm.company_key_id, c.company_id, ct.company_type_id, rm_users.rm_name, pc.company_name ORDER BY c.company_id DESC LIMIT $pageSize OFFSET $recordStartCount`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    console.log("ACTIVE COMPANY ", activecompaniesdata)
    return activecompaniesdata;
};

const getAllActiveCompaniesDownload = async (values) => {
    const activecompaniesdata = await sequelize.query(
        `SELECT 
      ctm.company_key_id,
      c.company_id,
			c.company_name,
            c.company_logo,
            c.is_active,
            c.rejected_reason,
			ct.company_type_id,
			ct.company_type_name,    
			c.parent_company_id,
      pc.company_name as parent_company_name,
      c.company_address,            
			c.country,
			c.state,
			c.city,
			c.zip,
			c.email_address,
			c.phone_number,
			c.latitude,
			c.longitude,
			c.created_date,
			c.modified_date,
      c.is_active
	FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_active = 1 AND c.is_deleted=0
    AND (   $searchText :: varchar is null
            OR c.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR pc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR c.state ILIKE concat('%', $searchText :: varchar, '%')
            OR c.city ILIKE concat('%', $searchText :: varchar, '%')
            OR c.email_address ILIKE concat('%', $searchText :: varchar, '%')
            OR c.country ILIKE concat('%', $searchText :: varchar, '%')
             )
    AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
    AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
    ORDER BY c.company_id DESC`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );

    return activecompaniesdata;
};

const getAllActiveCompaniesCount = async (values) => {
    const activecompaniesdata = await sequelize.query(
        `SELECT COUNT(*) FROM (
  SELECT
    ctm.company_key_id
  FROM company c
    INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
    INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
    LEFT JOIN company pc ON pc.company_id = c.parent_company_id
    LEFT JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id AND crm.is_deleted = 0
    LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
    LEFT JOIN rm_users ON rm_users.rm_id = company_rm_mapping.rm_id
  WHERE c.is_active = 1 AND c.is_deleted = 0
    AND (
      $searchText::varchar IS NULL
      OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
      OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
      OR c.state ILIKE CONCAT('%', $searchText::varchar, '%')
      OR c.city ILIKE CONCAT('%', $searchText::varchar, '%')
      OR c.email_address ILIKE CONCAT('%', $searchText::varchar, '%')
      OR rm_users.rm_name ILIKE CONCAT('%', $searchText::varchar, '%')
    )
    AND (
      $companyTypeName::varchar IS NULL
      OR $companyTypeName::varchar = ''
      OR company_type_name = ANY (STRING_TO_ARRAY($companyTypeName::varchar, ','))
    )
    AND (
      $country::varchar IS NULL
      OR $country::varchar = ''
      OR c.country = ANY (STRING_TO_ARRAY($country::varchar, ','))
    )
  GROUP BY ctm.company_key_id, c.company_id, ct.company_type_id, rm_users.rm_name, pc.company_name
) AS filtered_companies;`, {
        type: QueryTypes.SELECT,
        bind: values,
    }
    );

    return activecompaniesdata[0].count;
};
//DAO to get all the pending companies based on serach_text, page_size, page_number, company_type_name, country_name, active_status
const getAllPendingCompanies = async (values) => {
    let query;
    if (values.approvalStatus === 4) {
        query = `c.is_active != 1`
    }
    else {
        query = `c.is_active = ${values.approvalStatus}`
    }
    const pendingcompaniesdata = await sequelize.query(
        `SELECT
            ctm.company_key_id,
            c.company_id,
            c.company_name,
            c.company_logo,
            c.is_active,
            c.rejected_reason,
            ct.company_type_id,
            ct.company_type_name,    
            c.parent_company_id,
            pc.company_name as parent_company_name,
            c.company_address,            
            c.country,
            c.state,
            c.city,
            c.zip,
            c.email_address,
            c.phone_number,
            c.latitude,
            c.longitude,
            c.created_date,
            c.modified_date,
            c.is_active,
            c.awards,
            c.additional_email,
            rm_users.rm_name,
            ARRAY_AGG(crm.company_role_id) AS company_role_id
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        LEFT JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id AND crm.is_deleted = 0
        LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
        LEFT JOIN rm_users ON rm_users.rm_id = company_rm_mapping.rm_id
        WHERE c.is_deleted = 0 
        AND ($searchText :: varchar IS NULL 
            OR c.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR pc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR c.state ILIKE concat('%', $searchText :: varchar, '%')
            OR c.city ILIKE concat('%', $searchText :: varchar, '%')   
            OR c.email_address ILIKE concat('%', $searchText :: varchar, '%') 
            OR c.country ILIKE concat('%', $searchText :: varchar, '%') 
            OR rm_users.rm_name ILIKE concat('%', $searchText :: varchar, '%')
            OR ct.company_type_name ILIKE concat('%', $searchText :: varchar, '%'))
        AND ($companyTypeName :: varchar IS NULL OR $companyTypeName :: varchar = '' OR company_type_name = ANY (String_to_array($companyTypeName :: varchar, ',')))
        AND ($country :: varchar IS NULL OR $country :: varchar = '' OR c.country = ANY (String_to_array($country :: varchar, ',')))
        AND ($approvalStatus :: integer IS NULL OR $approvalStatus :: integer IS NULL OR c.is_active IN (SELECT is_active FROM company AS c WHERE ${query}))         
        GROUP BY ctm.company_key_id, c.company_id, ct.company_type_id, pc.company_name, rm_users.rm_id
        ORDER BY c.company_id DESC LIMIT $pageSize OFFSET $recordStartCount`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata;
};

const getAllPendingCompaniesCount = async (values) => {
    let query;
    if (values.approvalStatus === 4) {
        query = `c.is_active != 1`
    }
    else {
        query = `c.is_active = ${values.approvalStatus}`
    }
    const pendingcompaniesdata = await sequelize.query(
        `SELECT
        COUNT(c.company_id)		
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        LEFT JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id AND crm.is_deleted = 0
        LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
        LEFT JOIN rm_users ON rm_users.rm_id = company_rm_mapping.rm_id
        WHERE c.is_deleted = 0
        AND ($searchText :: varchar is null 
            OR c.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR pc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR c.state ILIKE concat('%', $searchText :: varchar, '%')
            OR c.city ILIKE concat('%', $searchText :: varchar, '%')   
            OR c.email_address ILIKE concat('%', $searchText :: varchar, '%') 
            OR c.country ILIKE concat('%', $searchText :: varchar, '%') 
            OR rm_users.rm_name ILIKE concat('%', $searchText :: varchar, '%')
            OR ct.company_type_name ILIKE concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
        AND ($approvalStatus :: integer is null or $approvalStatus :: integer is null or c.is_active IN (select is_active from company as c where ${query}))`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata[0].count;
};
//DAO to get all the companies of type BRAND
const getAllBrandCompanies = async () => {
    const allBrandCompaniesData = await sequelize.query(
        `SELECT vwc.company_key_id, vwc.company_name, vwc.company_id
  FROM vw_companies vwc 
  WHERE company_type_shortname = 'BR' AND vwc.is_deleted = 0 order by company_name asc;`,
        {
            type: QueryTypes.SELECT,
        }
    );
    return allBrandCompaniesData;
};

//DAO to get certificates details by company key id
const getCertificateDataByCompanyKeyId = async (values) => {
    console.log('1113', values.certificateId)
    if (typeof values.certificateId !== 'undefined') {
        console.log('here', values)
        const certificateData = await sequelize.query(
            `SELECT 
        c.certificate_id,
        c.certificate_list_id,
        cl.certificate_name as certificate_name,
        c.certificate_issuing_body_id,
        cib.certificate_issuing_body_name,
        c.date_of_issue, 
        c.date_of_expiry,
        c.credentials_id,
        c.credentials_url,
        c.certificate_does_not_expire_yn,
        c.certificate_path,
        c.other_cert_name,
        c.company_key_id,
        c.is_active
      FROM certificates c
      INNER JOIN certificate_list cl ON c.certificate_list_id = cl.certificate_id
      INNER JOIN certificate_issuing_body cib ON c.certificate_issuing_body_id = cib.certificate_issuing_body_id
      WHERE c.is_deleted=0 and c.is_active = 1 and c.company_key_id = $companyKeyId and c.certificate_id = $certificateId

      ORDER BY cl.certificate_name `,
            {
                type: QueryTypes.SELECT,
                bind: values,
            }
        );
        return certificateData;
    } else {
        console.log('here2', values)
        const certificateData = await sequelize.query(
            `SELECT 
    c.certificate_id,
    c.certificate_list_id,
    cl.certificate_name as certificate_name,
    c.certificate_issuing_body_id,
    cib.certificate_issuing_body_name,
    c.date_of_issue, 
    c.date_of_expiry,
    c.credentials_id,
    c.credentials_url,
    c.certificate_does_not_expire_yn,
    c.certificate_path,
    c.other_cert_name,
    c.company_key_id,
    c.is_active
  FROM certificates c
  INNER JOIN certificate_list cl ON c.certificate_list_id = cl.certificate_id
  INNER JOIN certificate_issuing_body cib ON c.certificate_issuing_body_id = cib.certificate_issuing_body_id
  WHERE c.is_deleted=0 and c.is_active = 1 and c.company_key_id = $companyKeyId
  AND ( $searchText :: varchar is null 
    OR cib.certificate_issuing_body_name ILIKE concat($searchText, '%')
    OR cl.certificate_name ILIKE concat('%', $searchText :: varchar, '%')
    OR c.other_cert_name ILIKE concat('%', $searchText :: varchar, '%')
    OR c.credentials_url ILIKE concat('%', $searchText :: varchar, '%')   
    OR c.credentials_id ILIKE concat('%', $searchText :: varchar, '%') )
  ORDER BY c.certificate_id DESC `,
            {
                type: QueryTypes.SELECT,
                bind: values,
            }
        );
        return certificateData;
    }
};
//DAO to get all forest documents of respective company by company key id
const getForestDoecumentsByCompanyKeyId = async (values) => {
    const forestDocData = await sequelize.query(
        `SELECT lfd.linked_forest_document_id,
      lfd.company_key_id,
      lfd.document_name,
      lfd.document_file_name,
      lfd.created_date,
      lfd.modified_date
    FROM linked_forest_document lfd
    INNER JOIN vw_companies vc ON vc.company_key_id = lfd.company_key_id AND lfd.is_deleted=0
    WHERE lfd.company_key_id = $companyKeyId;`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return forestDocData;
};

const getExternalCompanyFromCompanyName = async (companyName) => {
    return await sequelize.query(`SELECT is_external from vw_companies 
			                                            WHERE 	company_name = $1 and is_deleted=0;`, {
        type: QueryTypes.SELECT,
        bind: [companyName]
    })
}

const createCompany = async (value, t) => {

    const result = await sequelize.query(`INSERT INTO company ( company_id,company_name, company_address, parent_company_id, company_url, company_desc, company_gst,
    country, state, city, zip, email_address, isd_code,phone_number, referred_name, referred_company_name, referred_email, referred_phone,latitude, longitude, is_external,is_export,is_active, additional_phone,
created_by, created_date,awards,additional_email,additional_isd_code)
VALUES ((select MAX(company_id) from company) + 1, $companyName, $address, $parentCompanyId, $url, $description, $gst, $country, $state, $city, $zip,$emailAddress,$isdCode, $phoneNumber, $referredName, $referredCompanyName, $referredEmail, $referredPhone,
$latitudeNo, $longitudeNo, $isExternal ,$isExport, $isActive, $additionalPhone,$userId, now(),$awards,$additionalEmail,$additionalIsdCode)`,
        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: t
        });
    return result;
};

const updateCompanyAdmin = async (value, transaction) => {
    console.log(value)
    const result = await sequelize.query(`UPDATE  company SET 
                                            company_name = $companyName,
                                            company_address = $address,
                                            company_url = $url,
                                            company_desc = $description,
                                            company_gst = $gst,
                                            country = $country,
                                            state = $state,
                                            city = $city,
                                            zip = $zip,
                                            email_address = $emailAddress,
                                            isd_code = $isdCode,
                                            phone_number = $phoneNumber,
                                            referred_name = $referredName,
                                            referred_company_name = $referredCompanyName,
                                            referred_email = $referredEmail,
                                            referred_phone = $referredPhone,
                                            latitude = $latitude,
                                            longitude = $longitude,
                                            is_external = $isExternal,
                                            is_export = $isExport,
                                            is_active = $isActive,
                                            additional_email = $additionalEmail,
                                            additional_phone = $additionalPhone,
                                            additional_isd_code = $additionalIsdCode,
                                            modified_by = 1,
                                            awards = $awards,
                                            modified_date = now()
                                            WHERE company_id = $companyId;`,

        {
            bind: value,
            type: QueryTypes.UPDATE,
            transaction: transaction
        });
    return result;
};

const createCompanyTypeMap = async (value, transaction) => {
    const result = await sequelize.query(`INSERT INTO company_type_map (company_key_id, company_id, company_type_id) 
  VALUES ($companyId, $companyId, $companyTypeId);`,
        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: transaction
        });
    return result;
};

const updateCompanyTypeMap = async (value, transaction) => {

    const result = await sequelize.query(`
  UPDATE company_type_map
                                                SET company_type_id = $companyTypeId
                                                WHERE company_key_id = $companyKeyId       
                                                        AND company_id = $companyId;`,
        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: transaction
        });
    return result;
};

const createForestProductMap = async (value, transaction) => {
    const result = await sequelize.query(`INSERT INTO forest_product_mapping (forest_product_map_id, forest_company_key_id, product_id) 
  VALUES ((select MAX(forest_product_map_id) from forest_product_mapping) + 1, $companyTypeId, $productId);`,
        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: transaction
        });
    return result;
};

const pulpConversionFactor = async (value, transaction) => {
    const result = await sequelize.query(`INSERT INTO pulp_conversion_factor (conversion_factor_id, company_key_id, conversion_factor) 
  VALUES ((select MAX(conversion_factor_id) from pulp_conversion_factor) + 1, $companyTypeId, $conversionFactor);`,
        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: transaction
        });
    return result;
};

const createCompanyRoles = async (value, transaction) => {

    await sequelize.query(`INSERT INTO company_roles_mapping(company_roles_map_id,company_key_id,
                              company_role_id) VALUES ((select MAX(company_roles_map_id) from company_roles_mapping) + 1,$companyId, $companyRolesValues);`, {
        bind: value,
        query: QueryTypes.INSERT,
        transaction: transaction
    })
}

const deleteCompanyRoles = async (value) => {
    await sequelize.query(`DELETE FROM company_roles_mapping WHERE company_key_id = $companyKeyId`, {
        bind: value,
        query: QueryTypes.DELETE
    })

}

const checkCompanyExists = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM vw_companies 
                                            WHERE LOWER(company_name) = LOWER($companyName) and is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const checkBuCompanyExists = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM company_bu 
                                            WHERE LOWER(company_bu_name) = LOWER($companyName) and is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getCompanyId = async (value) => {
    console.log(value)
    return await sequelize.query(`SELECT company_id FROM vw_companies WHERE company_key_id = $companyId;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getCompanyPerentList = async (values) => {
    console.log(values)
    const data = await sequelize.query(`SELECT              
    ROW_NUMBER() OVER (ORDER BY c.company_name) AS ID,
    ctm.company_key_id,
    c.company_id,
    c.company_name,
    ct.company_type_id,
    ct.company_type_name,    
    c.parent_company_id,
    pc.company_name as parent_company_name,
    c.created_date,
    c.modified_date
FROM company c
INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
LEFT JOIN company pc ON pc.company_id = c.parent_company_id
WHERE c.is_active = 1 AND c.is_deleted = 0 AND company_key_id != $companyKeyId
AND ct.company_type_shortname IN (SELECT company_type_shortname FROM vw_companies WHERE company_key_id = $companyKeyId)
    AND (
        $searchText::varchar IS NULL 
        OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
        OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
       
    )
    ORDER BY c.company_name ASC LIMIT $pageSize OFFSET $recordStartCount;
 `, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return data;
}

const getCompanyPerentCount = async (values) => {
    const data = await sequelize.query(`SELECT COUNT(c.company_id)
        FROM company c
        INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_active = 1 AND c.is_deleted = 0 AND company_key_id != $companyKeyId
        AND ct.company_type_shortname IN (SELECT company_type_shortname FROM vw_companies WHERE company_key_id = $companyKeyId)
            AND (
                $searchText::varchar IS NULL 
                OR c.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
            
            )`, {
        bind: values,
        type: QueryTypes.SELECT
    })
    return data[0].count;
}

const getCompanyType = async (value) => {

    return await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id=companykey_id;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const updatePendingCompanyAdmin = async (value) => {
    console.log(value)
    const result = await sequelize.query(`UPDATE  company SET 
                                            company_name = $companyName,
                                            company_address = $address,
                                            parent_company_id = $parentCompanyId,
                                            company_url = $companyUrl,
                                            company_desc = $description,
                                            company_gst = $gst,
                                            country = $country,
                                            state = $state,
                                            city = $city,
                                            zip = $zip,
                                            awards= $awards,
                                            email_address = $emailAddress,
                                            isd_code = $uIsdCode,
                                            phone_number = $phoneNumber,
                                            referred_name = $referredName,
                                            referred_company_name = $referredCompanyName,
                                            referred_email = $referredEmail,
                                            referred_phone = $phoneNumber,
                                            latitude = $latitude,
                                            longitude = $longitude,
                                            is_external = $isExternal,
                                            is_export = $isExport,
                                            additional_phone = $additionalPhone,
                                            referred_name = $referredName,
                                            referred_company_name = $referredCompanyName,
                                            referred_email = $referredEmail,
                                            referred_phone = $referredPhone,
                                            modified_by = $userId,
                                            modified_date = now()
                                            WHERE company_id = $companyId;`,

        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    return result;
};

const updatePendingCompanyMap = async (value) => {
    console.log(value)
    const result = await sequelize.query(`UPDATE company_type_map
                                            SET company_type_id = $companyTypeId
                                            WHERE company_key_id = $companyKeyId       
                                                    AND company_id = $companyId;`,

        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    return result;
};

const getForestProductMapId = async (value) => {
    const res = await sequelize.query(`SELECT forest_product_map_id FROM forest_product_mapping WHERE forest_company_key_id = $companyId`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res[0].forest_product_map_id
    } else {
        return 0
    }
}

const updateForestProductMap = async (value) => {

    const result = await sequelize.query(`UPDATE forest_product_mapping
    SET product_id = $productId
    WHERE forest_product_map_id = $forestProductMapId;`,

        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    return result;
};

const getpulpConversionFactorId = async (value) => {
    const res = await sequelize.query(`SELECT conversion_factor_id FROM pulp_conversion_factor WHERE company_key_id = $companyId`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res[0].conversion_factor_id
    } else {
        return 0
    }
}

// Updated the below query to select company type name also from the company type table - Changes made on - 24.04.2025
const getUserCompanyDetails = async (value) => {
    const res = await sequelize.query(`SELECT u.user_id, u.email, u.first_name, u.last_name, u.notify_users_email, 
               c.company_name, u.password, ct.company_type_name
        FROM users u
        INNER JOIN company c ON u.company_key_id = c.company_id
        LEFT JOIN company_type_map ctm ON ctm.company_id = c.company_id
        LEFT JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        WHERE u.company_key_id = $companyId
        LIMIT 1`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res[0]
    } else {
        return 0
    }
}

const getUserIdDetails = async (value) => {
    const res = await sequelize.query(`SELECT u.user_id, u.email, u.first_name, u.last_name ,u.notify_users_email, u.password
	FROM users u
	WHERE u.company_key_id = $companyId LIMIT 1`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res[0]
    } else {
        return 0
    }
}

const approveCompany = async (value,transaction) => {
    console.log('here', value)
    const res = await sequelize.query(`UPDATE users 
    SET is_active = $status, password= $hash
    where user_id = $userId;`, {
        type: QueryTypes.UPDATE,
        bind: value,
        transaction: transaction
    })

    const res2 = await sequelize.query(`UPDATE company
     SET is_active = $status,
        rejected_reason = $rejectReason,
        rejected_date = now()
        where  company_id = $companyId;;`, {
        type: QueryTypes.UPDATE,
        bind: value
    })


}

const getCertList = async (value) => {
    const res = await sequelize.query(`SELECT certificate_id,  certificate_name
    FROM certificate_list where is_deleted = 0 ORDER BY certificate_name ASC;`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res
    } else {
        return 0
    }
}

const getCertBodyList = async (value) => {
    const res = await sequelize.query(`SELECT certificate_issuing_body_id,  certificate_issuing_body_name 
    FROM certificate_issuing_body where is_deleted = 0 ORDER BY certificate_issuing_body_name;`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res
    } else {
        return 0
    }
}

const deleteCertificate = async (value) => {

    const res = await sequelize.query(`UPDATE certificates 
    SET is_deleted = 1,
            modified_date = now(),
 modified_by = $userId
WHERE certificate_id = $certificateId;`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    return true
}

const certificateExists = async (value) => {
    const res = await sequelize.query(`SELECT COUNT(*) FROM certificates
    WHERE company_key_id = $companyId AND certificate_list_id = $certificateListId 
            AND is_deleted=0 AND certificate_list_id != 13`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    return res[0].count
}

const getCertificateListId = async (value) => {
    const res = await sequelize.query(`SELECT certificate_list_id FROM certificates
    WHERE company_key_id = $companyId AND certificate_id = $certificateId 
            AND is_deleted=0`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    return res[0].certificate_list_id
}

const addCertificate = async (value) => {
    console.log(value)
    const res = await sequelize.query(`INSERT INTO certificates (certificate_id,company_key_id, certificate_list_id, certificate_issuing_body_id, date_of_issue, date_of_expiry, credentials_id,
    credentials_url,certificate_path, other_cert_name,created_by,certificate_does_not_expire_yn)
    VALUES ((select MAX(certificate_id) from certificates) + 1, $companyId, $certificateListId, $certificateIssuingBodyId, $dateOfIssue, $dateOfExpiry, $credentialsId,
    $credentialsUrl,$certificatePath,$otherCertName, $userId,$certificateDoesNotExpireYn)`, {
        type: QueryTypes.INSERT,
        bind: value
    })

    return true
}

const updateCertificate = async (value) => {
    console.log(value)
    const res = await sequelize.query(`UPDATE certificates SET 
    company_key_id = $companyId,
    certificate_list_id = $certificateListId,
    certificate_issuing_body_id =  $certificateIssuingBodyId,
    date_of_issue = $dateOfIssue,
    date_of_expiry = $dateOfExpiry,
    credentials_id = $credentialsId,
    credentials_url = $credentialsUrl,
    certificate_path = $certificatePath,
    other_cert_name = $otherCertName,
    created_by = $userId,
    certificate_does_not_expire_yn = $certificateDoesNotExpireYn,
    modified_date = now()
    where certificate_id = $certificateId`, {
        type: QueryTypes.INSERT,
        bind: value
    })

    return true
}

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getCompaniesListingBasedOnVcp = async (values) => {
    // Added limit 1 to avoid multiple listing of the same records for IP
    const pendingcompaniesdata = await sequelize.query(
        `SELECT
        ctm.company_key_id,
        c.company_id,
		c.company_name,
        c.company_logo,
        c.is_active,
        c.rejected_reason,
        ct.company_type_id,

        -- Added the company roles where the company type is Integrated Player, for others fetching the company type name directly.
        CASE 
            WHEN ct.company_type_id = 9 THEN 
                CONCAT(
                    'Integrated Player (',
                    (
                        SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                        FROM (
                            SELECT DISTINCT
                                CASE 
                                    WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                    WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                    WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                    WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                    ELSE cr.company_role_shortname
                                END AS label,
                                CASE 
                                    WHEN cr.company_role_shortname = 'SPG' THEN 1
                                    WHEN cr.company_role_shortname = 'GFM' THEN 2
                                    WHEN cr.company_role_shortname = 'FFM' THEN 3
                                    WHEN cr.company_role_shortname = 'Garment' THEN 4
                                    ELSE 5
                                END AS sort_order
                            FROM company_roles_mapping crm
                            JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                            WHERE crm.company_key_id = c.company_id
                        ) AS mapped
                    ),
                    ')'
                )
            ELSE ct.company_type_name
        END AS company_type_name,
        c.parent_company_id,
        pc.company_name as parent_company_name,
        c.company_address,            
		c.country,
		c.state,
		c.city,
		c.zip,
		c.email_address,
		c.phone_number,
		c.latitude,
		c.longitude,
		c.created_date,
		c.modified_date,
        c.is_active,
        c.awards,
        c.additional_email
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted=0 and c.is_active = 1  and crm.company_role_id in (SELECT partner_company_type_id FROM vcp_partner_role_type_mapping where company_role_id in (SELECT company_role_id from company_roles_mapping where company_key_id = $companyId  AND is_deleted = 0)AND is_deleted =0) 
        AND ($searchText :: varchar is null 
            OR c.company_name ilike concat('%', $searchText :: varchar, '%')
            OR pc.company_name ilike concat('%', $searchText :: varchar, '%')
            OR c.state ilike concat('%', $searchText :: varchar, '%')
            OR c.city ilike concat('%', $searchText :: varchar, '%')   
            OR c.email_address ilike concat('%', $searchText :: varchar, '%') 
            OR c.country ilike concat('%', $searchText :: varchar, '%') 
            OR ct.company_type_name ilike concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
        ${values.isDummy == 'No' ? "AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
        ORDER BY c.company_id DESC LIMIT $pageSize OFFSET $recordStartCount`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata;
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getCompaniesListingBasedOnBc = async (values) => {
   // console.log("getting inside")
    // Added limit 1 to avoid multiple listing of the same records for IP
    const pendingcompaniesdata = await sequelize.query(
        `SELECT distinct
        c.company_id,
        ctm.company_key_id,
        
		c.company_name,
        c.company_logo,
        c.is_active,
        c.rejected_reason,
		ct.company_type_id,
		--ct.company_type_name,    
        -- Added the company roles where the company type is Integrated Player, for others fetching the company type name directly.
        CASE 
            WHEN ct.company_type_id = 9 THEN 
                CONCAT(
                    'Integrated Player (',
                    (
                        SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                        FROM (
                            SELECT DISTINCT
                                CASE 
                                    WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                    WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                    WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                    WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                    ELSE cr.company_role_shortname
                                END AS label,
                                CASE 
                                    WHEN cr.company_role_shortname = 'SPG' THEN 1
                                    WHEN cr.company_role_shortname = 'GFM' THEN 2
                                    WHEN cr.company_role_shortname = 'FFM' THEN 3
                                    WHEN cr.company_role_shortname = 'Garment' THEN 4
                                    ELSE 5
                                END AS sort_order
                            FROM company_roles_mapping crm
                            JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                            WHERE crm.company_key_id = c.company_id
                        ) AS mapped
                    ),
                    ')'
                )
            ELSE ct.company_type_name
        END AS company_type_name,
		c.parent_company_id,
        pc.company_name as parent_company_name,
        c.company_address,            
		c.country,
		c.state,
		c.city,
		c.zip,
		c.email_address,
		c.phone_number,
		c.latitude,
		c.longitude,
		c.created_date,
		c.modified_date,
        c.is_active,
        c.awards,
        c.additional_email
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        LEFT JOIN users u on u.company_key_id = c.company_id
        WHERE c.is_deleted=0 and c.is_active = 1 and u.is_dummy = 'No'
        AND ($searchText :: varchar is null 
            OR c.company_name ilike concat('%', $searchText :: varchar, '%')
            OR pc.company_name ilike concat('%', $searchText :: varchar, '%')
            OR c.state ilike concat('%', $searchText :: varchar, '%')
            OR c.city ilike concat('%', $searchText :: varchar, '%')   
            OR c.email_address ilike concat('%', $searchText :: varchar, '%') 
            OR c.country ilike concat('%', $searchText :: varchar, '%') 
            OR ct.company_type_name ilike concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
        ${values.isDummy == 'No' ? "AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
        ORDER BY c.company_id DESC LIMIT $pageSize OFFSET $recordStartCount`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata;
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getCompaniesListingBasedOnVcpCount = async (values) => {
    // Added limit 1 to avoid multiple listing of the same records for IP
    const pendingcompaniesdata = await sequelize.query(
        `SELECT
        COUNT(c.company_id)
		


        
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        WHERE c.is_deleted=0 and c.is_active = 1  and crm.company_role_id in (SELECT partner_company_type_id FROM vcp_partner_role_type_mapping where company_role_id in (SELECT company_role_id from company_roles_mapping where company_key_id = $companyId  AND is_deleted = 0) AND is_deleted =0)
        AND ($searchText :: varchar is null 
            OR c.company_name ilike concat('%', $searchText :: varchar, '%')
            OR pc.company_name ilike concat('%', $searchText :: varchar, '%')
            OR c.state ilike concat('%', $searchText :: varchar, '%')
            OR c.city ilike concat('%', $searchText :: varchar, '%')   
            OR c.email_address ilike concat('%', $searchText :: varchar, '%') 
            OR c.country ilike concat('%', $searchText :: varchar, '%') 
            OR ct.company_type_name ilike concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        ${values.isDummy == 'No' ? "AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata[0].count;
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getCompaniesListingBasedOnBcCount = async (values) => {
    // Added limit 1 to avoid multiple listing of the same records for IP
    const pendingcompaniesdata = await sequelize.query(
        `SELECT
        c.company_id
		
        FROM company c
		INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id
        INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = c.company_id
        LEFT JOIN company pc ON pc.company_id = c.parent_company_id
        LEFT JOIN users u on u.company_key_id = c.company_id
        WHERE c.is_deleted=0 and c.is_active = 1 and u.is_dummy= 'No'
        AND ($searchText :: varchar is null 
            OR c.company_name ilike concat('%', $searchText :: varchar, '%')
            OR pc.company_name ilike concat('%', $searchText :: varchar, '%')
            OR c.state ilike concat('%', $searchText :: varchar, '%')
            OR c.city ilike concat('%', $searchText :: varchar, '%')   
            OR c.email_address ilike concat('%', $searchText :: varchar, '%') 
            OR c.country ilike concat('%', $searchText :: varchar, '%') 
            OR ct.company_type_name ilike concat('%', $searchText :: varchar, '%'))
        AND ( $companyTypeName :: varchar is null or $companyTypeName :: varchar = '' or company_type_name = ANY (String_to_array($companyTypeName :: varchar,',')))
        AND ($country :: varchar is null or $country :: varchar ='' or c.country = ANY (String_to_array($country :: varchar,',')))
        ${values.isDummy == 'No' ? "AND c.company_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
        group by c.company_id`,
        {
            type: QueryTypes.SELECT,
            bind: values,
        }
    );
    return pendingcompaniesdata.length;
};

const getCompanyTypeForExtCompany = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT company_type_id FROM company_type_access_map 
    WHERE access_company_type_id IN (        
        SELECT company_role_id FROM company_roles_mapping 
            WHERE company_key_id=$companyId)
    limit 1`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    if (res.length > 0) {
        return res[0].company_type_id
    } else {
        return 0;
    }
}


const createVendorMapping = async (value) => {
    console.log(value)
    const result = await sequelize.query(`INSERT INTO company_vendor_mapping (company_vendor_mapping_id, company_key_id, vendor_company_key_id, created_by)
    VALUES ((select MAX(company_vendor_mapping_id) from company_vendor_mapping) + 1,$companyId, $vendorCompanyId, $userId)    `,
        {
            bind: value,
            type: QueryTypes.INSERT
        });
    return result;
};

const checkBuCompany = async (value) => {
    const res = await sequelize.query(`SELECT COUNT(*) FROM company_bu where company_bu_id=$companyBuId`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    return res[0].count
}

const updateBuCompany = async (value, t) => {

    const res = await sequelize.query(`UPDATE company_bu
    SET company_bu_name = $companyBuName,
        company_id= $companyId,
        company_bu_address = $address,
        country = $country,
        state = $state,
        city = $city,
        zip = $zip,
        isd_code = $isdCode,
        phone_number = $phoneNumber,
        email_address = $emailAddress,
        modified_date = now(),
        modified_by = 1
    WHERE company_bu_id = $companyBuId`, {
        type: QueryTypes.UPDATE,
        bind: value,
        transaction: t
    })

    return true
}

const createBuCompany = async (value, t) => {
    const res = await sequelize.query(`INSERT INTO company_bu (company_bu_id,company_id,company_bu_name, company_bu_address,
    country, state, city, zip, email_address, isd_code , phone_number,
    created_by, created_date)
VALUES ((select max(company_bu_id) from company_bu) + 1, $companyId, $companyBuName, $address,
    $country, $state, $city, $zip, $emailAddress, $isdCode , $phoneNumber,
    1, now());`, {
        type: QueryTypes.INSERT,
        bind: value,
        transaction: t
    })

    return true
}

const createBuCompanyForCompany = async (value, t) => {
    const res = await sequelize.query(`INSERT INTO company_bu (company_bu_id,company_id,company_bu_name, company_bu_address,
    country, state, city, zip, email_address, isd_code , phone_number,
    created_by, created_date)
VALUES ((select max(company_bu_id) from company_bu) + 1, $companyId, $companyName, $address,
    $country, $state, $city, $zip, $emailAddress, $isdCode , $phoneNumber,
    1, now());`, {
        type: QueryTypes.INSERT,
        bind: value,
        transaction: t
    })

    return true
}

// GET COMPANY STATUS AND ID FROM COMPANY NAME  
const getCompanyStatusAndCompanyIdfromCompanyName = async (companyName) => {
    const res = await sequelize.query(`SELECT company_id, is_active FROM company WHERE company_name = $1 and is_deleted = 0;`,
        {
            bind: [companyName],
            type: QueryTypes.SELECT
        })
    return res
}

// GET COMPANY ID FROM TRF ID
const getCompanyIdFromTrfId = async (trfId) => {
    const res = await sequelize.query(`SELECT company_key_id FROM tracer_trf WHERE trf_id=$1`,
        {
            bind: [trfId],
            type: QueryTypes.SELECT
        }
    )
    return res
}

// Function to get the last login details from user table
const getUserLastLoginDetails = async (value) => {
    const res = await sequelize.query(`SELECT last_login from users where user_id = $userId`, {
        type: QueryTypes.SELECT,
        bind: value
    })

    return res;
}

const insertAuditTrail = async (value,transaction) => {
    await sequelize.query(`INSERT INTO  audit_display_preference  ( audit_display_preference_id,company_key_id ,
        sd_seller_col ,  sd_buyer_col , 
        sd_invoice_number_col ,  sd_MoT_col , sd_country_col ,
        sd_state_col , sd_city_col , sd_buyer_country_col ,
        sd_buyer_state_col , sd_buyer_city_col , sd_shipment_date_col , 
        sd_received_date_col , sd_buyer_po_col , pd_product_col ,  pd_quantity_col , pd_unit_col ,
         pd_description_col ,  tier_brand , tier_garmentor , tier_ffm , tier_gfm , tier_pulp , tier_forest ,
          tier_birla , tier_spinner , tier_trader , tier_integrated_player , tier_buying_house , tier_yarn_dyer ,
        tier_invoice_number_col ,  tier_MoT_col , tier_seller_country_col ,
        tier_seller_state_col , tier_seller_city_col , tier_buyer_country_col ,
        tier_buyer_state_col , tier_buyer_city_col , tier_shipment_date_col , 
        tier_received_date_col ,  tier_product_col ,  tier_quantity_col , tier_unit_col ,
          tier_description_col , tier_buyer_po_col , tier_buyer_col ,
        modified_by ,  modified_date )
VALUES ((Select MAX(audit_display_preference_id) from audit_display_preference)+1, $companyId,
 0, 0, 
       0, 0, 1,
       0,1,1,
       0,1,0,
       0, 0, 1, 0, 0,
       0, 1,0,0,0,0,0,
       1,0,0,0,0,0,
       0, 0,1,
       0,1,1,
       0,1,0,
       0, 1, 0, 0,
       0, 0, 0,
       1, now()
       );`,

        {
            bind: value,
            type: QueryTypes.INSERT,
            transaction: transaction
        }
    );
}


export default {
    createVendorMapping,
    getCompanyTypeForExtCompany,
    updateCertificate,
    addCertificate,
    certificateExists,
    getCertBodyList,
    deleteCertificate,
    getCompanyStatusAndCompanyIdfromCompanyName,
    getCertList,
    getUserCompanyDetails,
    approveCompany,
    getCompanyIdFromTrfId,
    getpulpConversionFactorId,
    updateForestProductMap,
    getForestProductMapId,
    getPendingCompanies,
    getCompaniesByCompanyTypeId,
    getMaxVersionFromCompanyHistoryTable,
    getCompanyTypeIdFromCompanyId,
    getCompanyTypeNameFromCompanyTypeId,
    updateCompanyHistoryService,
    checkCertExists,
    deleteCompany,
    updateCompany,
    checkCompanyExists,
    createCompanyRoles,
    pulpConversionFactor,
    createForestProductMap,
    createCompanyTypeMap,
    createCompany,
    getExternalCompanyFromCompanyName,
    deleteExistingCompanyRoles,
    getCompanyIdByCompanyKeyId,
    updateCompanyToNormal,
    getCompanyRoleIdFromCompanyRolesMapping,
    countryDataRetrieval,
    stringAggregation,
    dropTempCompanyTable,
    createTempCompanyTableForAdmin,
    searchQuery,
    tempCompanyNameCount,
    tempCompanyCount,
    fetchCompanyRecordsForAdmin,
    dropPartnerCompanyTypeTable,
    recordPagination,
    getCompanyDetailsById,
    getCompanyIdFromViewCompanies,
    updateParentCompanyId,
    companyHistory,
    companyRoleWithInditex,
    companyRoleWithoutInditex,
    createTempCompanyTableForBrand,
    createTempCompanyTableForBrandWithNoSearch,
    createPartnerCompanyTypeTable,
    insertIntoPartnerCompanyTypeTable,
    createTempCompanyTableForVCP,
    limitQueryFetch,
    partnerRoleType,
    fetchAllBuyerCompanies,
    getCompanyListingForBrand,
    fetchTotalCompanyCountForBrand,
    getCompanyListingBasedOnVCP,
    fetchCompanyRecordsForVCP,
    getCompanyListingBasedOnVCPForAdmin,
    fetchCompanyRecordsForVCPInAdmin,
    getRestOftheWorldCountryList,
    fetchTotalRecordCountOfCompany,
    getAllActiveCompanies,
    getAllPendingCompanies,
    getAllBrandCompanies,
    getCertificateDataByCompanyKeyId,
    getAllCompanyNamesIds,
    getForestDoecumentsByCompanyKeyId,
    fetchAllSupplierCompanies,
    getPendingCompaniesCount,
    getAllPendingCompaniesCount,
    getAllActiveCompaniesCount,
    updateCompanyAdmin,
    getCompanyId,
    getCompanyPerentList,
    getCompanyType,
    getCompanyPerentCount,
    updatePendingCompanyAdmin,
    updatePendingCompanyMap,
    companyRoleWithoutInditexDummy,
    companyRoleWithInditexDummy,
    getCompaniesListingBasedOnVcp,
    getCompaniesListingBasedOnVcpCount,
    getAllActiveCompaniesDownload,
    updateCompanyTypeMap,
    deleteCompanyRoles,
    checkBuCompany,
    updateBuCompany,
    createBuCompany,
    getUserIdDetails,
    checkBuCompanyExists,
    createBuCompanyForCompany,
    getCertificateListId,
    getUserLastLoginDetails,
    getCompaniesListingBasedOnBc,
    getCompaniesListingBasedOnBcCount,
    getCompanyUsers,
    getChildCompany,
    insertAuditTrail
}