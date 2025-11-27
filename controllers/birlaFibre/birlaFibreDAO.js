import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

const getBirlaFibres = async (value) => {
    return await sequelize.query(`SELECT * FROM birla_fibre_names 
        WHERE (	$search :: varchar = '' 
        OR birla_fibre_name ILIKE concat('%', $search, '%')  )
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
        ORDER BY id DESC 
        LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    )
}

const getTotalBirlaFibres = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
        FROM birla_fibre_names
        WHERE 
            (
                $search::varchar = '' 
                OR birla_fibre_name ILIKE concat('%', $search, '%')  
            )
            AND (
                $status::varchar = '' 
                OR (
                    CASE 
                        WHEN is_deleted = 0 THEN 'Active'
                        WHEN is_deleted = 1 THEN 'Inactive'
                        ELSE ''
                    END
                    ILIKE $status
                )
            )
`,
        {
            bind: value,
            type: QueryTypes.SELECT
        })
    return totalrecords[0].count;
}

const createBirlaFibre = async (value) => {
    return await sequelize.query(`INSERT INTO birla_fibre_names(id, birla_fibre_name, is_deleted)
        VALUES ($id, $birla_fibre_name, 0)`,
        {
            type: QueryTypes.INSERT,
            bind: value
        })
}

const updateBirlaFibreStatus = async (value) => {
    return await sequelize.query(`UPDATE birla_fibre_names SET is_deleted = $is_deleted WHERE id = $id;`,
        {
            type: QueryTypes.UPDATE,
            bind: value
        }
    )
}


const getFibrePulpMappings = async (value) => {
    return await sequelize.query(`SELECT fpm.fibre_id, f.birla_fibre_name, fpm.pulp_id, p.pulp_name, fpm.start_date, fpm.end_date, fpm.is_deleted 
    FROM fibre_pulp_mapping fpm
    INNER JOIN birla_fibre_names f ON f.id = fpm.fibre_id
    INNER JOIN pulp p ON p.pulp_id = fpm.pulp_id 
    WHERE (	$search :: varchar = '' 
        OR p.pulp_name ILIKE concat('%', $search, '%') 
        OR f.birla_fibre_name ILIKE concat('%', $search, '%')  )
        AND (
        $status::varchar = '' 
        OR (
        CASE 
            WHEN fpm.is_deleted = 0 THEN 'Active'
            WHEN fpm.is_deleted = 1 THEN 'Inactive'
            ELSE ''
            END
            ILIKE $status
        ) ) AND
        fpm.is_deleted = 0 ORDER BY fpm.fibre_pulp_mapping_id desc
        LIMIT $pageSize OFFSET $recordStartCount;`,
        {
            bind: value,
            type: QueryTypes.SELECT,
        })
}

const getTotalFibrePulpMappings = async (value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) 
                            FROM fibre_pulp_mapping fpm
                            INNER JOIN birla_fibre_names f ON f.id = fpm.fibre_id
                            INNER JOIN pulp p ON p.pulp_id = fpm.pulp_id 
                            WHERE 
                            (
                                $search::varchar = '' 
                                OR p.pulp_name ILIKE CONCAT('%', $search, '%')
                                OR f.birla_fibre_name ILIKE CONCAT('%', $search, '%')
                            )
                            AND (
                                $status::varchar = '' 
                                OR (
                                CASE 
                                    WHEN fpm.is_deleted = 0 THEN 'Active'
                                    WHEN fpm.is_deleted = 1 THEN 'Inactive'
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

export default {
    getBirlaFibres,
    getTotalBirlaFibres,
    createBirlaFibre,
    updateBirlaFibreStatus,
    getFibrePulpMappings,
    getTotalFibrePulpMappings,
}