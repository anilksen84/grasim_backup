import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"

const getAllBanners = async (searchText, pageSize, recordStartCount) => {
    return await sequelize.query(`SELECT banner_id,
                                            banner_header,
                                            banner_text,
                                            banner_image_path,
                                            start_time, 
                                            end_time,
                                            is_visible_to_all,
                                            CASE 
                                               -- WHEN ( EXTRACT(EPOCH FROM start_time - CURRENT_TIMESTAMP ) <= 0 )
                                                --    and (end_time is Null or (EXTRACT(EPOCH FROM end_time - CURRENT_TIMESTAMP) >= 0))
                                                WHEN (DATE_PART('day', start_time - current_date) <= 0)
                                                and (DATE_PART('day', end_time - current_date) >= 0)
                                                then 'LIVE'
                                                ELSE 'CLOSED'
                                            END AS banner_status
                                            FROM banner
                                            WHERE is_deleted = 0  
                                            AND LOWER(banner_header) like concat('%', $1::varchar, '%')
                                            ORDER BY banner_id DESC
                                            LIMIT $2 OFFSET $3`, {
        bind: [searchText, pageSize, recordStartCount],
        type: QueryTypes.SELECT
    })
}

const getTotalBannersCount = async (searchText) => {
    return sequelize.query(`SELECT COUNT(*)
                                            FROM banner
                                            WHERE is_deleted = 0  
                                            AND LOWER(banner_header) like concat('%', $1::varchar, '%')`, {
        bind: [searchText],
        type: QueryTypes.SELECT
    })
}

const getBannerById = async (bannerId) => {
    return await sequelize.query(`SELECT
                                           b.banner_id,
                                            b.banner_header,
                                            b.banner_text,
                                            b.banner_image_path,
                                            b.is_visible_to_all,
                                            (SELECT string_agg(company_type_id::character varying, ',') as company_types from banner_company_type_map where banner_id = $1) as company_types,
                                            b.start_time,
                                            b.end_time
                                            FROM banner b
                                            WHERE b.banner_id = $1;`, {
        bind: [bannerId],
        type: QueryTypes.SELECT
    })
}

// TODO : TO PASS IN A ENTITY
const addBanner = async (results, transaction) => {
    return await sequelize.query(`INSERT INTO banner (banner_id, banner_header, banner_text, start_time, end_time,
                                is_visible_to_all,banner_image_path,created_by)
                                VALUES ($banner_id, $banner_header, $banner_text, $start_time,
                                $end_time,$is_visible_to_all,$banner_image_path, $created_by);`, {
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

const getBannersForIntegratedPlayer = async (companyId) => {
    return await sequelize.query(`SELECT * from banner where ( (EXTRACT(EPOCH FROM start_time - CURRENT_TIMESTAMP )) <= 0) and       
                                    (end_time is null or ((EXTRACT(EPOCH FROM end_time - CURRENT_TIMESTAMP )) >= 0)) and is_deleted = 0 and is_visible_to_all = 1
                                UNION
SELECT b.* from banner b, banner_company_type_map bctm WHERE b.banner_id = bctm.banner_id and ((EXTRACT(EPOCH FROM start_time - CURRENT_TIMESTAMP )) <= 0) and (end_time is null or (EXTRACT(EPOCH FROM end_time - CURRENT_TIMESTAMP) ) >= 0)
                                      and bctm.is_deleted = 0 and b.is_deleted = 0 and bctm.company_type_id in (select crm.company_role_id from company_roles_mapping crm where crm.company_key_id = $1);`,
        {
            bind: [companyId],
            type: QueryTypes.SELECT
        })
}

const getBannersByCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT * from banner where ( (EXTRACT(EPOCH FROM start_time - CURRENT_TIMESTAMP )) <= 0) and       
                                    (end_time is null or ((EXTRACT(EPOCH FROM end_time - CURRENT_TIMESTAMP )) >= 0)) and is_deleted = 0 and is_visible_to_all = 1
                                UNION
SELECT b.* from banner b, banner_company_type_map bctm WHERE b.banner_id = bctm.banner_id and ((EXTRACT(EPOCH FROM start_time - CURRENT_TIMESTAMP )) <= 0) and (end_time is null or (EXTRACT(EPOCH FROM end_time - CURRENT_TIMESTAMP) ) >= 0)
                                      and bctm.is_deleted = 0 and b.is_deleted = 0 and bctm.company_type_id = $1;`,
        {
            bind: [companyId],
            type: QueryTypes.SELECT
        })
}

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
    insertBannerCompanyTypeMap
}