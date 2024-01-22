import businessUnitDAO from "./businessUnitDAO.js"

const getBusinessUnitById = async (results) => {
    return businessUnitDAO.getBusinessUnitById(results.businessUnitId)
}

const deleteBusinessUnit = async (results) => {
    return businessUnitDAO.deleteBusinessUnit(results)
}



export default {
    getBusinessUnitById,
    deleteBusinessUnit
}