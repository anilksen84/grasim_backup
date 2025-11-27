import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

const getPulps = async (value) => {
    return await sequelize.query(`SELECT * FROM pulp 
        WHERE (	$search :: varchar = '' 
        OR pulp_name ILIKE concat('%', $search, '%')
        OR country ILIKE concat('%', $search, '%')
        OR state ILIKE concat('%', $search, '%')
        OR city ILIKE concat('%', $search, '%')
        OR CAST(latitude AS TEXT) ILIKE concat('%', $search, '%')
        OR CAST(longitude AS TEXT) ILIKE concat('%', $search, '%')
        OR entity_type ILIKE concat('%', $search, '%') )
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
        ORDER BY pulp_id DESC 
        LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    )
}

const getActivePulps = async (value) => {
    return await sequelize.query(`SELECT * FROM pulp 
        WHERE is_deleted=0 AND entity_type=$entityType
        ORDER BY pulp_id DESC 
        LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    )
}

const getTotalPulps = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
                            FROM pulp
                            WHERE 
                            (
                                $search :: varchar = '' 
                                OR pulp_name ILIKE concat('%', $search, '%')
                                OR country ILIKE concat('%', $search, '%')
                                OR state ILIKE concat('%', $search, '%')
                                OR city ILIKE concat('%', $search, '%')
                                OR CAST(latitude AS TEXT) ILIKE concat('%', $search, '%')
                                OR CAST(longitude AS TEXT) ILIKE concat('%', $search, '%')
                                OR entity_type ILIKE concat('%', $search, '%')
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

const createPulp = async (value) => {
    return await sequelize.query(`INSERT INTO pulp(pulp_name, country, state, city, latitude, longitude, entity_type, is_deleted)
        VALUES($pulp_name, $country, $state, $city, $latitude, $longitude, $entity_type, 0)`,
        {
            type: QueryTypes.INSERT,
            bind: value
        })
}

const updatePulpStatus = async (value) => {
    return await sequelize.query(`UPDATE pulp SET is_deleted = $is_deleted WHERE pulp_id = $pulp_id;`,
        {
            type: QueryTypes.UPDATE,
            bind: value
        }
    )
}

const getPulpFibreMappings = async (value) => {
    return await sequelize.query(`SELECT pfm.pulp_id, p.pulp_name, pfm.fibre_id, f.birla_fibre_name, pfm.start_date, pfm.end_date, pfm.is_deleted,
        CASE
  WHEN  pfm.start_date - NOW() > INTERVAL '0 day' AND pfm.is_deleted = 0 THEN 'Upcoming'
when pfm.is_deleted = 0 then 'Active'
  ELSE 'Inactive'
END AS status 
    FROM pulp_fibre_mapping pfm
    INNER JOIN pulp p ON p.pulp_id = pfm.pulp_id  
    INNER JOIN birla_fibre_names f ON f.id = pfm.fibre_id WHERE
    (	$search :: varchar = '' 
        OR p.pulp_name ILIKE concat('%', $search, '%')  
        OR f.birla_fibre_name ILIKE concat('%', $search, '%')  )
        AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND pfm.is_deleted = 0 AND pfm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND pfm.is_deleted = 1
            )
            OR (
              $status :: varchar = 'Upcoming' AND pfm.is_deleted = 0 AND pfm.start_date > NOW()
            )
          )   ORDER BY pfm.pulp_fibre_mapping_id desc
    LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            bind: value,
            type: QueryTypes.SELECT,
        })
}

const getTotalPulpFibreMappings = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
                            FROM pulp_fibre_mapping pfm
                            INNER JOIN pulp p ON p.pulp_id = pfm.pulp_id 
                            INNER JOIN birla_fibre_names f ON f.id = pfm.fibre_id
                            WHERE 
                            (
                                $search::varchar = '' 
                                OR p.pulp_name ILIKE CONCAT('%', $search, '%')
                                OR f.birla_fibre_name ILIKE CONCAT('%', $search, '%')
                            )
                            AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND pfm.is_deleted = 0 AND pfm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND pfm.is_deleted = 1
            )
            OR (
              $status :: varchar = 'Upcoming' AND pfm.is_deleted = 0 AND pfm.start_date > NOW()
            )
          );
`,
        {
            bind: value,
            type: QueryTypes.SELECT
        })
    return totalrecords[0].count;
}

const createPulpFibreMapping = async (value) => {
    return await sequelize.query(`INSERT INTO pulp_fibre_mapping(pulp_id, fibre_id, start_date, is_deleted)
        VALUES($pulpId, $fibreId, $startDate, 0)`,
        {
            type: QueryTypes.INSERT,
            bind: value
        })
}

const deletePulpFibreMapping = async (value) => {
    return await sequelize.query(`UPDATE pulp_fibre_mapping SET is_deleted = 1, end_date=NOW() WHERE pulp_id = $pulpId and fibre_id = $fibreId;`,
        {
            type: QueryTypes.UPDATE,
            bind: value
        }
    )
}

export default {
    getPulps,
    getTotalPulps,
    getActivePulps,
    createPulp,
    updatePulpStatus,
    getPulpFibreMappings,
    getTotalPulpFibreMappings,
    createPulpFibreMapping,
    deletePulpFibreMapping,
}