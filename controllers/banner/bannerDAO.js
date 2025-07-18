import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"


// ADDED A CONDITION IN THE QUERY TO ORDER THE BANNER ON THE BASIS OF STATUS AS FIRST ( LIVE FIRST AND CLOSED SECOND),
// PRIORITY SECOND AND BANNER ID AS THIRD.
const getAllBanners = async (searchText, pageSize, recordStartCount, bannerStatus) => {
    return await sequelize.query(`SELECT *
                                FROM (
                                    SELECT  
                                        banner_id,
                                        banner_header,
                                        banner_text,
                                        banner_image_path,
                                        start_time, 
                                        end_time,
                                        is_visible_to_all,
                                        banner_priority,
                                        CASE 
                                            WHEN DATE(NOW() + INTERVAL '5 hours 30 minutes') BETWEEN start_time AND end_time THEN 'LIVE'
                                            WHEN DATE(NOW() + INTERVAL '5 hours 30 minutes') < start_time THEN 'UPCOMING'
                                            ELSE 'CLOSED'
                                        END AS banner_status
                                    FROM banner
                                    WHERE is_deleted = 0  
                                    AND banner_header ILIKE CONCAT('%', $1::varchar, '%')
                                ) AS subquery
                                WHERE 
                                    ($4::varchar IS NULL 
                                    OR $4::varchar = '' 
                                    OR banner_status = $4::varchar)
                                ORDER BY 
                                    CASE banner_status
                                        WHEN 'LIVE' THEN 1
                                        WHEN 'UPCOMING' THEN 2
                                        WHEN 'CLOSED' THEN 3
                                        ELSE 4
                                    END,
                                    CAST(SUBSTRING(banner_priority FROM 2) AS INTEGER),
                                    start_time ASC
                                LIMIT $2 OFFSET $3;
                                `, {
        bind: [searchText, pageSize, recordStartCount, bannerStatus],
        type: QueryTypes.SELECT
    })
}

const getTotalBannersCount = async (searchText, bannerStatus) => {
    return sequelize.query(`SELECT count(*) FROM (
                                    SELECT  banner_id,
                                            banner_header,
                                            banner_text,
                                            banner_image_path,
                                            start_time, 
                                            end_time,
                                            is_visible_to_all,
                                            CASE 
                                                WHEN DATE(now()+ interval '5 hours 30 minutes') between start_time AND end_time
                                                then 'LIVE'
                                                ELSE 'CLOSED'
                                            END AS bannerStatus
                                            FROM banner
                                            WHERE is_deleted = 0  
                                            AND banner_header ILIKE concat('%', $1::varchar, '%')
                                            ORDER BY banner_id DESC
                                           ) as subquery
                                            where 
                                            ($2::varchar IS NULL 
                                            OR $2::varchar = '' 
                                            OR bannerStatus = $2::varchar)`,
        {
            bind: [searchText, bannerStatus],
            type: QueryTypes.SELECT
        })
}


// ADDED A FIELD TO GET THE BANNER PRIORITY IN THE QUERY
const getBannerById = async (bannerId) => {
    return await sequelize.query(`SELECT
                                           b.banner_id,
                                            b.banner_header,
                                            b.banner_text,
                                            b.banner_image_path,
                                            b.is_visible_to_all,
                                            (SELECT string_agg(company_type_id::character varying, ',') as company_types from banner_company_type_map where banner_id = $1) as company_types,
                                            b.start_time,
                                            b.end_time,
                                            b.banner_priority
                                            FROM banner b
                                            WHERE b.banner_id = $1;`, {
        bind: [bannerId],
        type: QueryTypes.SELECT
    })
}

// TODO : TO PASS IN A ENTITY
const addBanner = async (results, transaction) => {
    return await sequelize.query(`INSERT INTO banner (banner_id, banner_header, banner_text, start_time, end_time,
                                is_visible_to_all,banner_image_path,created_by, banner_priority)
                                VALUES ($banner_id, $banner_header, $banner_text, $start_time,
                                $end_time,$is_visible_to_all,$banner_image_path, $created_by, $banner_priority);`, {
        bind: results,
        type: QueryTypes.INSERT,
        transaction: transaction
    })
}

const updateBannerCompanyProductMap = async (id, company_type_id, user_id, transaction) => {
    return await sequelize.query(`INSERT INTO banner_company_type_map (banner_id, company_type_id,created_by)
									VALUES ($1, $2,$3);`, {
        bind: [id, company_type_id, user_id],
        type: QueryTypes.INSERT,
        transaction: transaction
    })
}

const deleteBanner = async (bannerId, userId) => {
    return await sequelize.query(`UPDATE banner 
                                        SET is_deleted = 1,
                                        modified_date = now(),
                                        modified_by = $2
                                        WHERE banner_id = $1;`, {
        bind: [bannerId, userId],
        type: QueryTypes.UPDATE
    })

}

// ADDED A QUERY TO ORDER THE BANNERS ACCORDING TO THE PRIORITY FOR IPs
const getBannersForIntegratedPlayer = async (companyId) => {
    return await sequelize.query(`SELECT * FROM (
    SELECT 
        banner_id, 
        banner_header, 
        banner_text, 
        banner_image_path, 
        company_type_id, 
        start_time, 
        end_time, 
        is_visible_to_all, 
        is_deleted, 
        created_date, 
        created_by, 
        modified_date, 
        modified_by, 
        banner_priority
    FROM 
        banner
    WHERE 
        DATE(now() + interval '5 hours 30 minutes') BETWEEN start_time AND end_time
        AND is_deleted = 0
        AND is_visible_to_all = 1

    UNION

    SELECT 
        b.banner_id, 
        b.banner_header, 
        b.banner_text, 
        b.banner_image_path, 
        b.company_type_id, 
        b.start_time, 
        b.end_time, 
        b.is_visible_to_all, 
        b.is_deleted, 
        b.created_date, 
        b.created_by, 
        b.modified_date, 
        b.modified_by, 
        b.banner_priority
    FROM 
        banner b
    JOIN 
        banner_company_type_map bctm ON b.banner_id = bctm.banner_id
    WHERE 
        DATE(now() + interval '5 hours 30 minutes') BETWEEN b.start_time AND b.end_time
        AND bctm.is_deleted = 0
        AND b.is_deleted = 0
        AND bctm.company_type_id IN (
            SELECT crm.company_role_id 
            FROM company_roles_mapping crm 
            WHERE crm.company_key_id = $1
        )
) AS combined_banners
ORDER BY 
    CAST(SUBSTRING(banner_priority FROM 2) AS INTEGER);
`,
        {
            bind: [companyId],
            type: QueryTypes.SELECT
        })
}

// ADDED A QUERY TO ORDER THE BANNERS ACCORDING TO THE PRIORITY FOR VCPs
const getBannersByCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT * FROM (
    SELECT 
        banner_id, 
        banner_header, 
        banner_text, 
        banner_image_path, 
        company_type_id, 
        start_time, 
        end_time, 
        is_visible_to_all, 
        is_deleted, 
        created_date, 
        created_by, 
        modified_date, 
        modified_by, 
        banner_priority
    FROM 
        banner
    WHERE 
        DATE(now() + interval '5 hours 30 minutes') BETWEEN start_time AND end_time
        AND is_deleted = 0
        AND is_visible_to_all = 1

    UNION

    SELECT 
        b.banner_id, 
        b.banner_header, 
        b.banner_text, 
        b.banner_image_path, 
        b.company_type_id, 
        b.start_time, 
        b.end_time, 
        b.is_visible_to_all, 
        b.is_deleted, 
        b.created_date, 
        b.created_by, 
        b.modified_date, 
        b.modified_by, 
        b.banner_priority
    FROM 
        banner b
    JOIN 
        banner_company_type_map bctm ON b.banner_id = bctm.banner_id
    WHERE 
        DATE(now() + interval '5 hours 30 minutes') BETWEEN b.start_time AND b.end_time
        AND bctm.is_deleted = 0
        AND b.is_deleted = 0
        AND bctm.company_type_id = $1
) AS combined_banners
ORDER BY 
    CAST(SUBSTRING(banner_priority FROM 2) AS INTEGER);
;`,
        {
            bind: [companyId],
            type: QueryTypes.SELECT
        })
}


// ADDED A FIELD TO ALSO ADD THE BANNER PRIORITY IN THE UPDATED BANNER
const updateBannerByBannerId = async (value, t) => {
    await sequelize.query(`UPDATE banner
    SET
      banner_header = $banner_header,
      banner_text = $banner_text,
      banner_image_path = COALESCE(NULLIF($banner_image_path, ''), banner_image_path),
      start_time = $start_time,
      end_time = $end_time,
      is_visible_to_all = $is_visible_to_all,
      modified_by = $modified_by,
      banner_priority = $banner_priority,
      modified_date = now()
    WHERE
      banner_id = $banner_id`, {
        bind: value,
        type: QueryTypes.UPDATE,
        transaction: t
    })
    await sequelize.query(`DELETE FROM banner_company_type_map where banner_id = $banner_id`, {
        bind: value,
        type: QueryTypes.DELETE,
        transaction: t
    })

}

const insertBannerCompanyTypeMap = async (value, t) => {
    await sequelize.query(
        'INSERT INTO banner_company_type_map (banner_company_type_map_id, banner_id, company_type_id, created_by) VALUES ($banner_company_type_map_id, $banner_id, $company_type_id, $created_by)', {
        bind: value,
        type: QueryTypes.INSERT,
        transaction: t
    })
}

// QUERY TO FIND BANNER WITH THE SAME PRIORITY AND COVERING ALL THE OVERLAPS
const getBannerWithSamePriorityAndEndDate = async (banner_priority, start_time, end_time) => {
    return await sequelize.query('SELECT * FROM banner WHERE banner_priority = $1 AND is_deleted = 0 AND NOT ($3 < start_time OR $2 > end_time);', {
        bind: [banner_priority, start_time, end_time],
        type: QueryTypes.SELECT
    })
}


export default {
    getBannerById,
    getAllBanners,
    addBanner,
    updateBannerCompanyProductMap,
    deleteBanner,
    getTotalBannersCount,
    getBannersByCompanyId,
    getBannersForIntegratedPlayer,
    updateBannerByBannerId,
    insertBannerCompanyTypeMap,
    getBannerWithSamePriorityAndEndDate
}

