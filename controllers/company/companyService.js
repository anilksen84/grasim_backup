import { getNextIdToInsert } from '../../helpers/commonFunctions.js'
import { COMPANIES } from '../../helpers/commonStrings.js'
import CompanyDTOMapper from '../../utils/dtoMapper/CompanyDTOMapper.js'
import companyDAO from './companyDAO.js'

// TODO : USE ENTITY AND DTO

// GET LIST OF PENDING COMPANIES WITH USER INFORMATION
const getPendingCompanies = async (result) => {
    const company = await companyDAO.getPendingCompanies(result.companyId)
    return company.map((company) => new CompanyDTOMapper().map(company))
}

// SERVICE TO GET COMPANIES DETAILS BY COMPANY ID
const getCompaniesByCompanyTypeId = async (result) => {
    return companyDAO.getCompaniesByCompanyTypeId(result.companyTypeId);
}

const createCompanyHistory = async (companyId) => {
    let arr = []
    let version;

    for (var i = 1; i < 14; i++) {
        // CHECKING IF CERTIFICATE EXIST FOR THE GIVEN COMPANY KEY ID BY ITERATING OVER CERTIFICATE ID
        var [cert_yn, cert_created_date, cert_modified_date] = await checkCertExists(companyId, i)
        arr.push(cert_yn)
        arr.push(cert_created_date)
        arr.push(cert_modified_date)
    }
    // GETTING MAX HISTORY VERSION FROM COMPANY HISTORY TABLE
    const _version = await companyDAO.getMaxVersionFromCompanyHistoryTable(companyId)
    if (_version == null || _version.length == 0) { version = 1; }
    else { version = _version[0].max + 1; }
    // GETTING COMPANY TYPE ID FROM COMPANY ID
    const companyTypeId = await companyDAO.getCompanyTypeIdFromCompanyId(companyId)
    if (companyTypeId == null) {
        throw new APIError(httpStatus.NOT_FOUND, COMPANIES.TYPE_NOT_FOUND)
    }
    // GETTING COMPANY NAME FROM COMPANY TYPE ID
    const companyTypeName = await companyDAO.getCompanyTypeNameFromCompanyTypeId(companyTypeId)
    if (companyTypeName == null) {
        throw new APIError(httpStatus.NOT_FOUND, COMPANIES.NAME_NOT_FOUND)
    }
    const id = await getNextIdToInsert("company_history_id", "company_history")

    const arr1 = [version, companyTypeId, companyTypeName, ...arr]
    arr1.push(companyId)
    arr1.push(id)

    // UPDATE THE HISTORY TABLE
    await companyDAO.updateCompanyHistoryService(arr1)
    return
}

// SERVICE TO GET CHECK IF CERTIFICATE EXIST
const checkCertExists = async (companyId, certificateId) => {
    var cert_yn = null
    var cert_created_date = null
    var cert_modified_date = null

    // CHECK IF CERT EXISTS FOR THE COMPANY ID
    const temp = await companyDAO.checkCertExists(companyId, certificateId)
    if (temp.length == 0 || temp.certId == 0) {
        cert_yn = 'N';
    }
    else {
        cert_yn = 'Y';
        cert_created_date = temp.cert_created_date,
            cert_modified_date = temp.cert_modified_date
    }
    return [cert_yn, cert_created_date, cert_modified_date]
}

// DELETE COMPANY
const deleteCompany = async (results) => {
    return await companyDAO.deleteCompany(results)
}

// UPDATE COMPANY
const updateCompany = async (results) => {
    await createCompanyHistory(results.companyId)
    if (results.companyLogo == '') {
        // ASSIGNING LOGO AS NULL IF NOT PASSED
        results.companyLogo = null
    }
    return await companyDAO.updateCompany(results)
}


export default {
    getPendingCompanies,
    getCompaniesByCompanyTypeId,
    createCompanyHistory,
    deleteCompany,
    updateCompany
}