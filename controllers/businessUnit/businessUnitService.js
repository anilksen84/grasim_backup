import businessUnitDAO from "./businessUnitDAO.js"

const getBusinessUnitById = async (results) => {
    return businessUnitDAO.getBusinessUnitById(results.businessUnitId)
}

const deleteBusinessUnit = async (results) => {
    return businessUnitDAO.deleteBusinessUnit(results)
}

const getBusinessUnitByCompanyId = async (results) => {
    return businessUnitDAO.getBusinessUnitByCompanyId(results.companyId)
}



export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnitByCompanyId
}