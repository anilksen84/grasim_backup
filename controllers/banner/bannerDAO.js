import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"

const getAllBanners = async (searchText, pageSize, recordStartCount,bannerStatus) => {
    return await sequelize.query(`SELECT * FROM (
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
                                            ($4::varchar IS NULL 
                                            OR $4::varchar = '' 
                                            OR bannerStatus = $4::varchar) LIMIT $2 OFFSET $3 `, {
        bind: [searchText, pageSize, recordStartCount,bannerStatus],
        type: QueryTypes.SELECT
    })
}

const getTotalBannersCount = async (searchText,bannerStatus) => {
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
        bind: [searchText,bannerStatus],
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
    return await sequelize.query(`SELECT * from banner where DATE(now()+ interval '5 hours 30 minutes') between start_time AND end_time
                                                 and is_deleted = 0 and is_visible_to_all = 1
                                UNION
SELECT b.* from banner b, banner_company_type_map bctm WHERE b.banner_id = bctm.banner_id and DATE(now()+ interval '5 hours 30 minutes') between start_time AND end_time
                                      and bctm.is_deleted = 0 and b.is_deleted = 0 and bctm.company_type_id in (select crm.company_role_id from company_roles_mapping crm where crm.company_key_id = $1) order by banner_id DESC;`,
        {
            bind: [companyId],
            type: QueryTypes.SELECT
        })
}

const getBannersByCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT * from banner where DATE(now()+ interval '5 hours 30 minutes') between start_time AND end_time and is_deleted = 0 and is_visible_to_all = 1
                                UNION
SELECT b.* from banner b, banner_company_type_map bctm WHERE b.banner_id = bctm.banner_id and DATE(now()+ interval '5 hours 30 minutes') between start_time AND end_time
                                      and bctm.is_deleted = 0 and b.is_deleted = 0 and bctm.company_type_id = $1 order by banner_id DESC;`,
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