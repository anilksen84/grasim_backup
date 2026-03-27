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

export default {
    getBirlaFibres,
    getTotalBirlaFibres,
    createBirlaFibre,
    updateBirlaFibreStatus,
}