import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

const getForests = async (value) => {
    return await sequelize.query(`SELECT * FROM forest 
        WHERE (	$search :: varchar = '' 
        OR forest_name ILIKE concat('%', $search, '%')
        OR country ILIKE concat('%', $search, '%')
        OR state ILIKE concat('%', $search, '%')
        OR city ILIKE concat('%', $search, '%')
        OR CAST(latitude AS TEXT) ILIKE concat('%', $search, '%')
        OR CAST(longitude AS TEXT) ILIKE concat('%', $search, '%') )
        AND (
        $status::varchar = '' 
        OR (
        CASE 
            WHEN is_deleted = 0 THEN 'Active'
            WHEN is_deleted = 1 THEN 'Inactive'
            ELSE ''
            END
            ILIKE $status
        ) )
        ORDER BY forest_id DESC 
        LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    )
}

const getTotalForests = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
                            FROM forest
                            WHERE 
                            (
                                $search :: varchar = '' 
                                OR forest_name ILIKE concat('%', $search, '%')
                                OR country ILIKE concat('%', $search, '%')
                                OR state ILIKE concat('%', $search, '%')
                                OR city ILIKE concat('%', $search, '%')
                                OR CAST(latitude AS TEXT) ILIKE concat('%', $search, '%')
                                OR CAST(longitude AS TEXT) ILIKE concat('%', $search, '%')
                            )
                            AND (
                                $status::varchar = '' 
                                OR (
                                CASE 
                                    WHEN is_deleted = 0 THEN 'Active'
                                    WHEN is_deleted = 1 THEN 'Inactive'
                                    ELSE ''
                                END ILIKE $status
                                )
                            );
`,
        {
            bind: value,
            type: QueryTypes.SELECT
        })
    return totalrecords[0].count;
}

const createForest = async (value) => {
    return await sequelize.query(`INSERT INTO forest(forest_name, country, state, city, latitude, longitude, is_deleted)
        VALUES($forest_name, $country, $state, $city, $latitude, $longitude, 0)`,
        {
            type: QueryTypes.INSERT,
            bind: value
        })
}

const updateForestStatus = async (value) => {
    return await sequelize.query(`UPDATE forest SET is_deleted = $is_deleted WHERE forest_id = $forest_id;`,
        {
            type: QueryTypes.UPDATE,
            bind: value
        }
    )
}

const getForestPulpMappings = async (value) => {
    return await sequelize.query(`SELECT fpm.forest_id, f.forest_name, fpm.pulp_id, p.pulp_name, fpm.start_date, fpm.end_date, fpm.is_deleted,
        CASE
  WHEN  fpm.start_date - NOW() > INTERVAL '0 day' AND fpm.is_deleted = 0 THEN 'Upcoming'
when fpm.is_deleted = 0 then 'Active'
  ELSE 'Inactive'
END AS status 
    FROM forest_pulp_mapping fpm
    INNER JOIN forest f ON f.forest_id = fpm.forest_id
    INNER JOIN pulp p ON p.pulp_id = fpm.pulp_id WHERE (
    $search::varchar = '' 
    OR f.forest_name ILIKE concat('%', $search, '%') 
    OR p.pulp_name ILIKE concat('%', $search, '%')
    )
    AND (
        $status :: varchar IS NULL OR $status :: varchar = ''
        OR (
          $status :: varchar = 'Active' AND fpm.is_deleted = 0 AND fpm.start_date <= NOW()
        )
        OR (
          $status :: varchar = 'Inactive' AND fpm.is_deleted = 1
        )
        OR (
            $status :: varchar = 'Upcoming' AND fpm.is_deleted = 0 AND fpm.start_date > NOW()
        )
      )
    ORDER BY fpm.forest_pulp_mapping_id desc
    LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            bind: value,
            type: QueryTypes.SELECT,
        })
}

const getTotalForestPulpMappings = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
                            FROM forest_pulp_mapping fpm
                            INNER JOIN forest f ON f.forest_id = fpm.forest_id
                            INNER JOIN pulp p ON p.pulp_id = fpm.pulp_id 
                            WHERE 
                            (
                                $search::varchar = '' 
                                OR f.forest_name ILIKE CONCAT('%', $search, '%')
                                OR p.pulp_name ILIKE CONCAT('%', $search, '%')
                            )
                            AND (
        $status :: varchar IS NULL OR $status :: varchar = ''
        OR (
          $status :: varchar = 'Active' AND fpm.is_deleted = 0 AND fpm.start_date <= NOW()
        )
        OR (
          $status :: varchar = 'Inactive' AND fpm.is_deleted = 1
        )
        OR (
            $status :: varchar = 'Upcoming' AND fpm.is_deleted = 0 AND fpm.start_date > NOW()
        )
      );
`,
        {
            bind: value,
            type: QueryTypes.SELECT
        })
    return totalrecords[0].count;
}

const createForestPulpMapping = async (value) => {
    return await sequelize.query(`INSERT INTO forest_pulp_mapping(forest_id, pulp_id, start_date, is_deleted)
        VALUES($forestId, $pulpId, $startDate, 0)`,
        {
            type: QueryTypes.INSERT,
            bind: value
        })
}

const deleteForestPulpMapping = async (value) => {
    console.log("value ois", value)
    return await sequelize.query(`UPDATE forest_pulp_mapping SET is_deleted = 1, end_date=NOW() WHERE forest_id = $forestId and pulp_id = $pulpId;`,
        {
            type: QueryTypes.UPDATE,
            bind: value
        }
    )
}

export default {
    getForests,
    getTotalForests,
    createForest,
    updateForestStatus,
    getForestPulpMappings,
    getTotalForestPulpMappings,
    createForestPulpMapping,
    deleteForestPulpMapping,
}