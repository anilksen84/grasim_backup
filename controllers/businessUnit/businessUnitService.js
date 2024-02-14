import businessUnitDAO from "./businessUnitDAO.js"
import { APIError } from "../../utils/api-error.js"
import httpStatus from 'http-status'
import { BUSINESS_UNIT } from "../../helpers/commonStrings.js"

const getBusinessUnitById = async (results) => {
    return businessUnitDAO.getBusinessUnitById(results.businessUnitId)
}

const deleteBusinessUnit = async (results) => {
    return businessUnitDAO.deleteBusinessUnit(results)
}

const getBusinessUnitByCompanyId = async (results) => {
    return businessUnitDAO.getBusinessUnitByCompanyId(results.companyId)
}

// SERVICE TO CHECK IF COMPANY BU NAME DUPLICATE
const isCompanyBUNameDuplicate = async (companyBuName, companyBuId) => {
    let companyId;
    const _companyId = await businessUnitDAO.getCompanyIdFromCompanyBUId(companyBuId)

    if (_companyId.length == 0) {
        throw new APIError(httpStatus.NOT_FOUND, BUSINESS_UNIT.NOT_FOUND)
    }
    companyId = _companyId[0].company_id;
    const res = await businessUnitDAO.checkIfCompanyBUExist(companyBuName, companyId, companyBuId)
    return res[0].count > 0 ? 1 : 0
}


export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnitByCompanyId,
    isCompanyBUNameDuplicate
}