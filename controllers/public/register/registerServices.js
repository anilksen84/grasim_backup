import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize';
import registerDAO from "./registerDAO.js";
import httpStatus from "http-status";
import { APIError } from "../../../utils/api-error.js"

const register = async (value) => {

    if (value.latitudeNo == '') {
        value.latitudeNo = 0;
    }

    if (value.longitudeNo == '') {
        value.longitudeNo = 0;
    }


    value.isActive = 2
    if(value.additionalIsdCode == ''){
        value.additionalIsdCode = null
    }
    if (value.companyRolesIds == '') {
        var singleVal = value.companyTypeId;
        var rolesIds = [singleVal]
    } else {
        rolesIds = value.companyRolesIds;
    }
    value.parentCompanyId = 0
    value.userId = 1

    const t = await sequelize.transaction();
    await sequelize.query(`BEGIN`);

    try {

        await registerDAO.createCompany(value);

        const data = await sequelize.query(`SELECT MAX(company_id) as company_id FROM company`);

        const companyId = data[0][0].company_id

        value.companyId = companyId

        await registerDAO.createCompanyTypeMap(value);

        const data2 = await sequelize.query(`SELECT MAX(company_key_id) as company_key_id FROM company_type_map`);

        const companyKeyId = data2[0][0].company_key_id

        value.companyKeyId = companyKeyId


        if (value.companyTypeId == 11) {

            await registerDAO.createForestProductMap(value);

        }

        if (value.companyTypeId == 10) {

            await registerDAO.pulpConversionFactor(value);

        }

        // var rolesIds = value.companyRolesIds 
        //var array = new Array();
        console.log('meHere2', rolesIds)
        //array = rolesIds.split(',');

        if (rolesIds.length > 0) {

            for (var i = 0; i < rolesIds.length; i++) {

                if (rolesIds[i] != '') {

                    value.companyRolesValues = rolesIds[i]

                    await registerDAO.createCompanyRoles(value);

                }
            }

        }

        await registerDAO.createUser(value);

        const isCompanyBuNameExists = await isCompanyBuNameDuplicateService({ companyName: value.companyName })

        if (isCompanyBuNameExists == 1) {

            throw new APIError(httpStatus.CONFLICT, "Duplicate company business unit name");

        } else {
            await registerDAO.createCompanyBu(value);
        }

        await sequelize.query(`COMMIT`);
        return true;

    } catch (error) {

        await sequelize.query(`ROLLBACK`);
        throw new APIError(httpStatus.CONFLICT, error);
        //console.log('error',error)

    }
};

const isCompanyBuNameDuplicateService = async (value) => {

    var isExternalCompany = await registerDAO.checkCompanyBuExists(value)

    if (isExternalCompany[0].count > 0) {

        return 1;
    } else {

        return 0;
    }

}

const isCompanyNameDuplicateService = async (value) => {
    var isExternalCompany = await registerDAO.checkCompanyExists(value)

    if (isExternalCompany[0].count > 0) {
        var data = []
        data = [{ "exists": "Yes" }]
        return data;
    } else {
        var data = []
        data = [{ "exists": "No" }]
        return data;
    }

}

const checkUser = async (value) => {
    console.log('here', value)
    var isUser = await registerDAO.checkUser(value)
    if (isUser[0].count > 0) {
        var data = []
        data = [{ "exists": "Yes" }]
        return data;
    } else {
        var data = []
        data = [{ "exists": "No" }]
        return data;
    }

}

export default { register, isCompanyNameDuplicateService, checkUser, isCompanyBuNameDuplicateService }