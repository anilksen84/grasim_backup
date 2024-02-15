import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"

const getBusinessUnitById = async (businessUnitId) => {
    return await sequelize.query(`SELECT company_bu_id,
                                            company_bu_name,
                                            company_bu_address,
                                            country,
                                            state,
                                            city,
                                            zip,
                                            phone_number,
                                            email_address,
                                            created_date,
                                            created_by
                                            FROM company_bu
                                            WHERE is_deleted = 0 AND company_bu_id = $1 ;`, {
        bind: [businessUnitId],
        type: QueryTypes.SELECT
    })
}

const deleteBusinessUnit = async (results) => {
    return await sequelize.query(`UPDATE company_bu
                                        SET is_deleted = 1,
                                        modified_date = now(),
                                        modified_by = $userId
                                        WHERE company_bu_id = $businessUnitId;`,
        {
            bind: results,
            type: QueryTypes.UPDATE
        })
}

const getBusinessUnitByCompanyId = async (companyId) => {
    return sequelize.query(`SELECT cb.company_bu_id,
			cb.company_bu_name,
			cb.company_bu_address,
			cb.country,
			cb.state,
			cb.city,
			cb.zip,
			cb.phone_number,
			cb.email_address,
			cb.created_date,
			cb.created_by
	FROM company_bu cb
    INNER JOIN company_type_map ctm ON ctm.company_id = cb.company_id
    WHERE cb.is_deleted = 0 AND ctm.company_key_id = $1 ;`,
        {
            type: QueryTypes.SELECT,
            bind: [companyId]
        })
}

const getCompanyIdFromCompanyBUId = async (companyBuId) => {
    return await sequelize.query(`SELECT company_id from company_bu where company_bu_id=$1 limit 1`, {
        type: QueryTypes.SELECT,
        bind: [companyBuId]
    })
}

const checkIfCompanyBUExist = async (companyBUName, companyId, companyBUId) => {
    return await sequelize.query(`SELECT COUNT(*)  FROM company_bu 
                                    WHERE 	company_bu_name = $1 and is_deleted=0 and company_id IN (Select company_id from company where is_active =1 and company_id != 1) 
                                            AND ( $3 = '' OR company_bu_id != $3) `, {
        type: QueryTypes.SELECT,
        bind: [companyBUName, companyId, companyBUId]
    })
}

const insertInCompanyBusinessUnitTable = async (businessUnit) => {
    await sequelize.query(`
        INSERT INTO company_bu (company_bu_id, company_id,company_bu_name, company_bu_address,
            country, state, city, zip, email_address, isd_code , phone_number,
            created_by, created_date)
    VALUES ((SELECT MAX(company_bu_id)+1 from company_bu) ,$company_id, $company_bu_name, $company_bu_address,
            $country, $state, $city, $zip, $email_address, $isd_code , $phone_number,
            $created_by, now());
        `, {
        bind: businessUnit,
        type: QueryTypes.INSERT
    });
}

const checkIfBUExists = async (businessUnitName) => {
    const count = await sequelize.query(` SELECT COUNT(*) FROM company_bu where company_bu_name = $1`, {
        type: QueryTypes.SELECT,
        bind: [businessUnitName]
    })
    return count[0].count == '0'
}

const getMaxBusinessUnitId = async () => {
    return await sequelize.query(`SELECT MAX(company_bu_id) as last_id from company_bu`, {
        type: QueryTypes.SELECT
    });
}

export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnitByCompanyId,
    getCompanyIdFromCompanyBUId,
    checkIfCompanyBUExist,
    insertInCompanyBusinessUnitTable,
    getMaxBusinessUnitId,
    checkIfBUExists
}