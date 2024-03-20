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

// SERVICE TO CREATE COMPANY BU

const createCompanyBusinessUnitService = async (businessUnit) => {
    if (!await businessUnitDAO.checkIfBUExists(businessUnit.company_bu_name)) {
        throw new APIError(httpStatus.CONFLICT, "BU ALREADY EXISTS")
    }
    await businessUnitDAO.insertInCompanyBusinessUnitTable(businessUnit);
    const lastInsertedId = await businessUnitDAO.getMaxBusinessUnitId(); // Access the returned ID
    return lastInsertedId[0].last_id;
}

const updateCompanyBusinessUnitService = async (businessUnit) => {
    
    const oldBuName = await businessUnitDAO.getCompanyBuName(businessUnit)
console.log('oldBuName',oldBuName)
    if(oldBuName != businessUnit.company_bu_name) {
            if (!await businessUnitDAO.checkIfBUExists(businessUnit.company_bu_name)) {
                throw new APIError(httpStatus.CONFLICT, "BU ALREADY EXISTS")
            }
    }
    await businessUnitDAO.updateInCompanyBusinessUnitTable(businessUnit);
    const lastInsertedId = await businessUnitDAO.getMaxBusinessUnitId(); // Access the returned ID
    return lastInsertedId[0].last_id;
}

const getAllBusniessUnitsList = async (values) => {
    if(values.pageSize != 0){
    const record_end_count = values.pageNumber * values.pageSize-1 //to set record end index
    const record_start_count = record_end_count - values.pageSize+1; //to set record start index
    values.recordStartCount = record_start_count;
    const businessUnitList = await businessUnitDAO.getAllBusniessUnitsList(values);
    return businessUnitList;
    }else{
    const businessUnitList = await businessUnitDAO.getAllBusniessUnitsListDownload(values);
    return businessUnitList;
    }
  };

const getAllBusniessUnitsListCount = async (values) => {
    const record_end_count = values.pageNumber * values.pageSize-1 //to set record end index
    const record_start_count = record_end_count - values.pageSize+1; //to set record start index
    values.recordStartCount = record_start_count;
    const businessUnitList = await businessUnitDAO.getAllBusniessUnitsListCount(values);
    return businessUnitList;
  };

const getBusniessUnitDetailsbyID = async (values) => {
  const businessUnitDetailsData = await businessUnitDAO.getBusniessUnitDetailsbyID(values);
  return businessUnitDetailsData;
}



export default {
    getBusinessUnitById,
    deleteBusinessUnit,
    getBusinessUnitByCompanyId,
    isCompanyBUNameDuplicate,
    createCompanyBusinessUnitService,
    getAllBusniessUnitsList,
    getAllBusniessUnitsListCount,
    getBusniessUnitDetailsbyID,
    updateCompanyBusinessUnitService
}