import { getNextIdToInsert } from "../../helpers/commonFunctions.js";
import { COMPANIES } from "../../helpers/commonStrings.js";
import CompanyDTOMapper from "../../utils/dtoMapper/CompanyDTOMapper.js";
import companyDAO from "./companyDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from "http-status";
import sequelize from "../../config/config.js";
import rmDAO from "../rmUser/rmDAO.js";
import rmService from "../rmUser/rmService.js";

// GET LIST OF PENDING COMPANIES WITH USER INFORMATION
const getPendingCompanies = async (result) => {
  const company = await companyDAO.getPendingCompanies(result.companyId);
  return company
};

const getCompanyRolesIdArray = async (result) => {
  result.companyKeyId = result.companyId;
  const res = await companyDAO.getCompanyRoleIdFromCompanyRolesMapping(result);

  const objectsArray = [];
  if (res.length > 0) {
    for (let i = 0; i < res.length; i++) {
      const obj = res[i].company_role_id;

      objectsArray.push(obj);
    }

    // company.push(objectsArray)
  }
  return objectsArray;
};

const getPendingCompaniesCount = async (result) => {
  const company = await companyDAO.getPendingCompaniesCount(result.companyId);
  return company[0].count;
};

// SERVICE TO GET COMPANIES DETAILS BY COMPANY ID
const getCompaniesByCompanyTypeId = async (result) => {
  return companyDAO.getCompaniesByCompanyTypeId(result.companyTypeId);
};

const createCompanyHistory = async (companyId, transaction) => {
  let arr = [];
  let version;

  for (var i = 1; i < 14; i++) {
    // CHECKING IF CERTIFICATE EXIST FOR THE GIVEN COMPANY KEY ID BY ITERATING OVER CERTIFICATE ID
    var [cert_yn, cert_created_date, cert_modified_date] =
      await checkCertExists(companyId, i);
    arr.push(cert_yn);
    arr.push(cert_created_date);
    arr.push(cert_modified_date);
  }
  // GETTING MAX HISTORY VERSION FROM COMPANY HISTORY TABLE
  const _version = await companyDAO.getMaxVersionFromCompanyHistoryTable(
    companyId
  );
  if (_version == null || _version.length == 0) {
    version = 1;
  } else {
    version = _version[0].max + 1;
  }
  // GETTING COMPANY TYPE ID FROM COMPANY ID
  const companyTypeId = await companyDAO.getCompanyTypeIdFromCompanyId(
    companyId
  );
  if (companyTypeId == null) {
    throw new APIError(httpStatus.NOT_FOUND, COMPANIES.TYPE_NOT_FOUND);
  }
  // GETTING COMPANY NAME FROM COMPANY TYPE ID
  const companyTypeName = await companyDAO.getCompanyTypeNameFromCompanyTypeId(
    companyTypeId
  );
  if (companyTypeName == null) {
    throw new APIError(httpStatus.NOT_FOUND, COMPANIES.NAME_NOT_FOUND);
  }
  const id = await getNextIdToInsert("company_history_id", "company_history");

  if (cert_created_date === undefined) {
    cert_created_date = null;
  }

  const arr1 = [version, companyTypeId, companyTypeName, ...arr];
  arr1.push(companyId);
  arr1.push(id);

  // UPDATE THE HISTORY TABLE
  await companyDAO.updateCompanyHistoryService(arr1, transaction);
  return;
};

// SERVICE TO GET CHECK IF CERTIFICATE EXIST
const checkCertExists = async (companyId, certificateId) => {
  var cert_yn = null;
  var cert_created_date = null;
  var cert_modified_date = null;

  // CHECK IF CERT EXISTS FOR THE COMPANY ID
  const temp = await companyDAO.checkCertExists(companyId, certificateId);
  console.log("temp", temp.length);
  if (temp.length == 0) {
    console.log("temp1", temp.length);
    cert_yn = "N";
    cert_created_date = null;
    cert_modified_date = null;
  } else {
    console.log("temp2", temp[0].created_date);
    cert_yn = "Y";
    (cert_created_date = temp[0].created_date),
      (cert_modified_date = temp[0].modified_date);
  }
  return [cert_yn, cert_created_date, cert_modified_date];
};

// DELETE COMPANY
const deleteCompany = async (results) => {
  return await companyDAO.deleteCompany(results);
};

// UPDATE COMPANY
// Service to track the changes in the company history table when changes were made in the active company module.
const updateCompany = async (results) => {

  if (results.companyLogo == "") {
    // ASSIGNING LOGO AS NULL IF NOT PASSED
    results.companyLogo = null;
  }
  await companyDAO.updateCompany(results);
  return await createCompanyHistory(results.companyId);

};

// Service to update external company to normal
const updateExternalCompanyToNormalService = async (values) => {
  // Calling the DAO function to get companyId by company key ID
  let companyId = await companyDAO.getCompanyIdByCompanyKeyId(values);

  if (!companyId) {
    companyId = values.companyKeyId;
  }

  // Calling the DAO function to update company to normal
  await companyDAO.updateCompanyToNormal(values);

  return values.companyKeyId;
};

// Service to get company role IDs
const getCompanyRoleIdsService = async (values) => {
  // Calling the DAO function to get company role IDs
  const resp = await companyDAO.getCompanyRoleIdFromCompanyRolesMapping(values);
  return resp;
};

// INTERNAL FUNCTION TO CREATE COMPANY ROLES BY PASSING A STRING OF COMPANY ROLE AND COMPANY ID
const createCompanyRoles = async (companyId, companyRoleIds) => {
  await companyDAO.deleteExistingCompanyRoles(companyId);
  const roles = companyRoleIds.split(",");
  for (var i = 0; i < roles.length; i++) {
    const id = await getNextIdToInsert(
      "company_roles_map_id",
      "company_roles_mapping"
    );
    await companyDAO.createCompanyRoles(id, companyId, parseInt(roles[i]));
  }
};

// Service to link parent company
const linkParentCompanyService = async (values) => {
  // Initializing variables
  let bResult;
  let errMesssage = "";
  let updateQuery = "";

  // Calling the DAO function to get company details by company key ID
  const companyId = await companyDAO.getCompanyIdFromViewCompanies(values);

  if (!companyId) {
    // Handling not found error
    throw new APIError(httpStatus.NOT_FOUND, COMPANIES.ERROR_MESSAGE);
  }

  bResult = 1;
  values.companyId = companyId;

  if (values.parentCompanyId === 0) {
    values.parentCompanyId = null;
    // Calling the DAO function to update parent company ID
    updateQuery = await companyDAO.updateParentCompanyId(values);
    bResult = 2;
  } else {
    // Calling the DAO function to update parent company ID
    updateQuery = await companyDAO.updateParentCompanyId(values);
    bResult = 0;
  }

  return { bResult, errMesssage };
};

// Service to get company listing based on VCP for admin
const getCompanyListingBasedOnVCPForAdminService = async (values) => {
  // Initializing variables
  let rownumber;
  let recordStartCount;
  let recordEndCount;
  let rest_of_world = "";
  let limitQuery;

  // Calculating pagination parameters
  recordEndCount = values.pageNo * values.pageSize - 1;
  recordStartCount = recordEndCount - values.pageSize + 1;
  limitQuery = await companyDAO.recordPagination(
    values.pageSize,
    recordStartCount
  );
  rownumber = 0;

  // Handling empty search text
  if (values.searchText == "") {
    values.searchText = null;
  }

  // Handling 'Rest of World' in country parameter
  if (
    values.inCountry !== null &&
    values.inCountry !== "" &&
    values.inCountry.includes("Rest of World")
  ) {
    rest_of_world = await companyDAO.countryDataRetrieval();
    if (values.inCountry.includes(",")) {
      values.inCountry = companyDAO.stringAggregation(
        values.inCountry,
        rest_of_world
      );
    } else {
      values.inCountry = rest_of_world;
    }
  }
  const totalRecordCount = await companyDAO.fetchCompanyRecordsForVCPInAdmin(
    values
  );
  const data = await companyDAO.getCompanyListingBasedOnVCPForAdmin(
    values,
    limitQuery
  );
  return [totalRecordCount, data];
};

// Service to get company details by company key ID
const getCompanyDetailService = async (values) => {
  // Calling the DAO function to get company details by company key ID
  //const lastLoginResponse = await companyDAO.getUserLastLoginDetails(values);
  const companyDetailsResponse = await companyDAO.getCompanyDetailsById(values);
  return companyDetailsResponse
};

// Calling the DAO function to get the details of the users of a company, by company key ID
const getCompanyUsers = async (values) => {
  return await companyDAO.getCompanyUsers(values);
};

// Calling the DAO function to get child company details of a company, by company key ID
const getChildCompany = async (values) => {
 // return await companyDAO.getChildCompany(values);

  const res =  await companyDAO.getChildCompany(values);
   return res


};

// Service to get VCP partner company types
const getVcpPartnerCompanyTypesService = async (values) => {
  // Calling the DAO function to get VCP partner company types
  return await companyDAO.partnerRoleType(values);
};

// Service to get company history
const getCompanyHistoryService = async () => {
  // Fetching company history using companyHistory function from the DAO
  let get_result = await companyDAO.companyHistory();
  return get_result;
};

// Service to get company listing for brand
const getCompanyListingForBrandService = async (values) => {
  // Initializing variables
  let recordStartCount;
  let recordEndCount;
  var limitQuery = "";
  recordEndCount = values.pageNo * values.pageSize - 1;
  recordStartCount = recordEndCount - values.pageSize + 1;
  limitQuery = await companyDAO.recordPagination(
    values.pageSize,
    recordStartCount
  );
  const totalRecordCount = await companyDAO.fetchTotalCompanyCountForBrand(
    values
  );
  const data = await companyDAO.getCompanyListingForBrand(values, limitQuery);
  return [totalRecordCount, data];
};

// Service to get companies by role
const getCompanyByRoleService = async (values) => {
  // Checking company type ID

  // if (values.companyTypeId == 6) {
  //     // Calling the DAO function to get companies with Inditex role
  //     return companyDAO.companyRoleWithInditex(values);
  // } else {
  //     // Calling the DAO function to get companies without Inditex role
  //     return companyDAO.companyRoleWithoutInditex(values);
  // }
  if (values.companyTypeId == 6) {
    // Calling the DAO function to get companies with Inditex role
    return companyDAO.companyRoleWithInditexDummy(values);
  } else {
    // Calling the DAO function to get companies without Inditex role
    return companyDAO.companyRoleWithoutInditexDummy(values);
  }
};

const getCompanyByRoleDummyService = async (values) => {
  // Checking company type ID
  if (values.companyTypeId == 6) {
    // Calling the DAO function to get companies with Inditex role
    return companyDAO.companyRoleWithInditexDummy(values);
  } else {
    // Calling the DAO function to get companies without Inditex role
    return companyDAO.companyRoleWithoutInditexDummy(values);
  }
};
// Service to get company listing based on VCP - To take query from Anil sir
const getCompanyListingBasedOnVCPService = async (values) => {
  // Initializing variables
  let rownumber;
  let recordStartCount;
  let recordEndCount;
  let rest_of_world = "";
  let limitQuery;

  // Calculating pagination parameters
  recordEndCount = values.pageNo * values.pageSize - 1;
  recordStartCount = recordEndCount - values.pageSize + 1;
  limitQuery = await companyDAO.recordPagination(
    values.pageSize,
    recordStartCount
  );
  rownumber = 0;

  // Handling empty search text
  if (values.searchText == "") {
    values.searchText = null;
  }

  // Handling 'Rest of World' in country parameter
  if (
    values.inCountry !== null &&
    values.inCountry !== "" &&
    values.inCountry.includes("Rest of World")
  ) {
    rest_of_world = await companyDAO.countryDataRetrieval();
    if (values.inCountry.includes(",")) {
      values.inCountry = companyDAO.stringAggregation(
        values.inCountry,
        rest_of_world
      );
    } else {
      values.inCountry = rest_of_world;
    }
  }
  const totalRecordCount = await companyDAO.fetchCompanyRecordsForVCP(values);
  const data = await companyDAO.getCompanyListingBasedOnVCP(values, limitQuery);
  return [totalRecordCount, data];
};

// Service to get buyer companies
const getBuyerCompaniesService = async (values) => {
  // Calling the DAO function to fetch all buyer companies
  return await companyDAO.fetchAllBuyerCompanies(values);
};

// Service to get buyer companies
const getSupplierCompanies = async (values) => {
  // Calling the DAO function to fetch all buyer companies
  return await companyDAO.fetchAllSupplierCompanies(values.companyId);
};

/*---------------------------GET SERVICES---------------------------*/
//Service to fetch all (Active/Pending/Rejected) Company Names and ID's List in the portal
const getAllCompanyNamesIds = async () => {
  const companyNamesAndIDlist = companyDAO.getAllCompanyNamesIds();
  return companyNamesAndIDlist;
};
//Service to get all the avtive companies based on serach_text, page_size, page_number, company_type_name, country_name
const getAllActiveCompanies = async (values) => {
  if (values.pageSize != 0) {
    const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
    const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
    values.recordEndCount = record_end_count;
    values.recordStartCount = record_start_count;
    var restOfTheWorldCountryList =
      await companyDAO.getRestOftheWorldCountryList();
    if (values.country !== "") {
      var temp_restOfWorld = "";
      if (values.country.indexOf("Rest of World") >= 0) {
        if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
          temp_restOfWorld =
            values.country + "," + restOfTheWorldCountryList[0].string_agg;
          temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
        } else {
          temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
          temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
        }
        values.country = temp_restOfWorld;
      }
    }
    const activeCompaniesData = await companyDAO.getAllActiveCompanies(values);
    return activeCompaniesData;
  } else {
    console.log("hereee");
    var restOfTheWorldCountryList =
      await companyDAO.getRestOftheWorldCountryList();
    if (values.country !== "") {
      var temp_restOfWorld = "";
      if (values.country.indexOf("Rest of World") >= 0) {
        if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
          temp_restOfWorld =
            values.country + "," + restOfTheWorldCountryList[0].string_agg;
          temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
        } else {
          temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
          temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
        }
        values.country = temp_restOfWorld;
      }
    }
    const activeCompaniesData = await companyDAO.getAllActiveCompaniesDownload(
      values
    );
    return activeCompaniesData;
  }
};

const getAllActiveCompaniesCount = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;
  var restOfTheWorldCountryList =
    await companyDAO.getRestOftheWorldCountryList();
  if (values.country !== "") {
    var temp_restOfWorld = "";
    if (values.country.indexOf("Rest of World") >= 0) {
      if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
        temp_restOfWorld =
          values.country + "," + restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      } else {
        temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      }
      values.country = temp_restOfWorld;
    }
  }
  const activeCompaniesData = await companyDAO.getAllActiveCompaniesCount(
    values
  );
  return activeCompaniesData;
};
//Service to get all the pending companies based on serach_text, page_size, page_number, company_type_name, country_name, active_status
const getAllPendingCompanies = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;
  var restOfTheWorldCountryList =
    await companyDAO.getRestOftheWorldCountryList();
  if (values.country !== "") {
    var temp_restOfWorld = "";
    if (values.country.indexOf("Rest of World") >= 0) {
      if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
        temp_restOfWorld =
          values.country + "," + restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      } else {
        temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      }
      values.country = temp_restOfWorld;
    }
  }
  const pendingCompaniesData = await companyDAO.getAllPendingCompanies(values);
  return pendingCompaniesData;
};

const getAllPendingCompaniesCount = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;
  var restOfTheWorldCountryList =
    await companyDAO.getRestOftheWorldCountryList();
  if (values.country !== "") {
    var temp_restOfWorld = "";
    if (values.country.indexOf("Rest of World") >= 0) {
      if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
        temp_restOfWorld =
          values.country + "," + restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      } else {
        temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      }
      values.country = temp_restOfWorld;
    }
  }
  const pendingCompaniesData = await companyDAO.getAllPendingCompaniesCount(
    values
  );
  return pendingCompaniesData;
};
//Service to get all the BRAND companies
const getAllBrandCompanies = async () => {
  const allBrandCompaniesData = await companyDAO.getAllBrandCompanies();
  return allBrandCompaniesData;
};
//Service to get certificates details by company key id
const getCertificateDataByCompanyKeyId = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const certificateData = await companyDAO.getCertificateDataByCompanyKeyId(
    values
  );
  return certificateData;
};
//Service to get all forest documents of respective company by company key id
const getForestDoecumentsByCompanyKeyId = async (values) => {
  const forestDocData = await companyDAO.getForestDoecumentsByCompanyKeyId(
    values
  );
  return forestDocData;
};

const createExtCompany = async (value) => {
  console.log("value", value);
  var isExternalCompany = await companyDAO.checkCompanyExists(value);
  if (isExternalCompany[0].count > 0) {
    throw new APIError(httpStatus.CONFLICT, COMPANIES.ALREADY_EXISTS);
  }
  const companyTypeId = await companyDAO.getCompanyTypeForExtCompany(value);
  // value.parentCompanyId = 0
  // value.latitudeNo = 0
  // value.longitudeNo = 0
  // value.isExternal = 0

  //TODO: TO MARK isExternal as 1 instead of isExport
  await createCompany({
    companyName: value.companyName,
    companyRolesIds: "",
    productId: 0,
    companyTypeId: companyTypeId,
    address: "",
    url: "",
    description: "",
    gst: "",
    country: "",
    city: "",
    state: "",
    isExternal: 1,
    isExport: 0,
    zip: "",
    emailAddress: "",
    isdCode: "",
    awards: "",
    phoneNumber: "",
    referredName: "",
    referredCompanyName: "",
    referredEmail: "",
    referredPhone: "",
    additionalPhone: "",
    additionalEmail: "",
    additionalIsdCode: "",
    userId: value.userId,
    companyId: value.companyId,
  });

  const data = await sequelize.query(
    `SELECT MAX(company_id) as company_id FROM company`
  );

  const companyVendorId = data[0][0].company_id;

  await companyDAO.createVendorMapping({
    companyId: value.companyId,
    vendorCompanyId: companyVendorId,
    userId: value.userId,
  });

  return companyVendorId;
};

const createCompany = async (value) => {
  value.isActive = 1;
  if (value.companyRolesIds == "") {
    value.companyRolesIds = value.companyTypeId;
  }
  value.parentCompanyId = 0;
  value.latitudeNo = 0;
  value.longitudeNo = 0;
  value.isExternal = value.isExternal === 1 ? 1 : 0;

  value.isActive = 1;
  // if (value.companyRolesIds == '') {
  //     value.companyRolesIds = value.companyTypeId;
  // }

  if (value.companyRolesIds == "") {
    if (value.companyTypeId == 9) {
      throw new APIError(
        httpStatus.CONFLICT,
        "Please select atleast 2 VCPs for IP"
      );
    }
    var singleVal = value.companyTypeId;
    var rolesIds = [singleVal];
  } else {
    rolesIds = value.companyRolesIds;
  }
  value.parentCompanyId = 0;
  value.latitudeNo = 0;
  value.longitudeNo = 0;
  value.isExternal = 0;

  //// const t = await sequelize.transaction();
  // await sequelize.query(`BEGIN`);
  try {
    await sequelize.transaction(async (t) => {
      await companyDAO.createCompany(value, t);

      const data = await sequelize.query(
        `SELECT MAX(company_id) as company_id FROM company`
      );

      const companyId = data[0][0].company_id;

      value.companyId = companyId + 1;

      await companyDAO.createCompanyTypeMap(value, t);

      const data2 = await sequelize.query(
        `SELECT MAX(company_key_id) as company_key_id FROM company_type_map`
      );
      //         const data = await sequelize.query(`SELECT MAX(company_id) as company_id FROM company`);
      // // Need to check
      //         const companyId = data[0][0].company_id + 1

      const companyKeyId = data2[0][0].company_key_id;

      value.companyKeyId = companyKeyId;

      if (value.companyTypeId == 11) {
        await companyDAO.createForestProductMap(value, t);
      }

      if (value.companyTypeId == 10) {
        await companyDAO.pulpConversionFactor(value, t);
      }

      //insert audit_display_preference Entry when company created

      if (value.companyTypeId == 6) {
        await companyDAO.insertAuditTrail(value, t);
      }

      var rolesIds = value.companyRolesIds + ",";
      var array = new Array();

      array = rolesIds.split(",");

      if (array.length > 0) {
        for (var i = 0; i < array.length; i++) {
          if (array[i] != "") {
            value.companyRolesValues = array[i];

            await companyDAO.createCompanyRoles(value, t);
          }
        }
      }
    });

    // console.log(companyKeyId)
    // await sequelize.query(`COMMIT`);
  } catch (error) {
    // await sequelize.query(`ROLLBACK`);
    throw new APIError(httpStatus.CONFLICT, error);
  }
};

const updateCompanyAdmin = async (value) => {
  value.isActive = 1;
  if (value.companyRolesIds == "") {
    if (value.companyTypeId == 9) {
      throw new APIError(
        httpStatus.CONFLICT,
        "Please select atleast 2 VCPs for IP"
      );
    }
    var singleVal = value.companyTypeId;
    var rolesIds = [singleVal];
  } else {
    rolesIds = value.companyRolesIds;
  }

  if (value.companyTypeId == 9) {
    if (value.companyRolesIds.length < 2) {
      throw new APIError(
        httpStatus.CONFLICT,
        "Please select atleast 2 VCPs for IP"
      );
    }
  } else {
    var singleVal = value.companyTypeId;
    var rolesIds = [singleVal];
  }

  value.parentCompanyId = 0;
  value.latitudeNo = 0;
  value.longitudeNo = 0;
  value.isExternal = 0;

  if (value.isExport == "") {
    value.isExport = 0;
  }

  value.parentCompanyId = 0;
  value.latitudeNo = 0;
  value.longitudeNo = 0;
  value.isExternal = 0;

  if (value.isExport == "") {
    value.isExport = 0;
  }

  //const t = await sequelize.transaction();
  //await sequelize.query(`BEGIN`);
  try {
    const data = await companyDAO.getCompanyId(value);
    if (data.length > 0) {
      //console.log('data',data)

      const companyId = data[0].company_id;

      // console.log("companyKeyId", companyId);

      value.companyKeyId = value.companyId;

      value.companyId = companyId;

      await sequelize.transaction(async (t) => {
        await companyDAO.updateCompanyAdmin(value, t);

        await companyDAO.updateCompanyTypeMap(value, t);

        // const data2 = await sequelize.query(`SELECT MAX(company_key_id) as company_key_id FROM company_type_map`);

        // const companyKeyId = data2[0][0].company_key_id

        // value.companyKeyId = companyKeyId

        // if (value.companyTypeId == 11) {

        //     await companyDAO.createForestProductMap(value);

        // }

        // if (value.companyTypeId == 10) {

        //     await companyDAO.pulpConversionFactor(value);


        // }

        // UPDATE THE RM DETAILS IN THE MAPPER TABLE
        await rmService.updateCompanyRmMapperTable(value, t)

        await companyDAO.deleteCompanyRoles(value);

        // var rolesIds = value.companyRolesIds
        // var array = new Array();

        // array = rolesIds.split(',');

        // console.log("dfdgfdgg", rolesIds.length);

        if (rolesIds.length > 0) {
          for (var i = 0; i < rolesIds.length; i++) {
            if (rolesIds[i] != "") {
              value.companyRolesValues = rolesIds[i];

              await companyDAO.createCompanyRoles(value, t);
            }
          }
        }

       
      });
      await createCompanyHistory(value.companyId);
    } else {
      throw new APIError(httpStatus.CONFLICT, "Company Id not Exists");
    }
    // console.log(companyKeyId)
    // await sequelize.query(`COMMIT`);
  } catch (error) {
    // await sequelize.query(`ROLLBACK`);
    throw new APIError(httpStatus.CONFLICT, error);
  }
};

const isCompanyNameDuplicateService = async (value) => {
  var isExternalCompany = await companyDAO.checkCompanyExists(value);
  var data = [];
  if (isExternalCompany[0].count > 0) {
    data = [{ exists: "Yes" }];
    return data;
  } else {
    data = [{ exists: "No" }];
    return data;
  }
};

const getCompanyPerentService = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;

  return await companyDAO.getCompanyPerentList(values);
};

const getCompanyPerentCountService = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;

  return await companyDAO.getCompanyPerentCount(values);
};

const updatePendingCompanyAdmin = async (value) => {
  //value.isActive = 2;
  if (value.companyRolesIds == "") {
    if (value.companyTypeId == 9) {
      throw new APIError(
        httpStatus.CONFLICT,
        "Please select atleast 2 VCPs for IP"
      );
    }

    var singleVal = value.companyTypeId;
    var rolesIds = [singleVal];
  } else {
    rolesIds = value.companyRolesIds;
  }

  if (value.companyTypeId == 9) {
    if (value.companyRolesIds.length < 2) {
      throw new APIError(
        httpStatus.CONFLICT,
        "Please select atleast 2 VCPs for IP"
      );
    }
  } else {
    var singleVal = value.companyTypeId;
    var rolesIds = [singleVal];
  }

  //  const t = await sequelize.transaction();
  //await sequelize.query(`BEGIN`);
  try {
    const data = await companyDAO.getCompanyId(value);

    //console.log('data', data)

    const companyId = data[0].company_id;

    //  console.log('companyKeyId', companyId)

    value.companyKeyId = value.companyId;

    value.companyId = companyId;

    const result = await sequelize.transaction(async (t) => {
      await companyDAO.updateCompanyAdmin(value, t);

      //console.log('here')

      await companyDAO.updateCompanyTypeMap(value, t);

      const forestProductMapId = await companyDAO.getForestProductMapId(value);

      if (value.companyTypeId == 11) {
        if (forestProductMapId == 0) {
          await companyDAO.createForestProductMap(value, t);
        } else {
          value.forestProductMapId = forestProductMapId;
          await companyDAO.updateForestProductMap(value, t);
        }
      }

      // UPDATE THE RM DETAILS IN THE MAPPER TABLE
      await rmService.updateCompanyRmMapperTable(value, t)

      const pulpConversionFactorId = await companyDAO.getpulpConversionFactorId(
        value
      );

      if (pulpConversionFactorId == 10) {
        await companyDAO.pulpConversionFactor(value);
      } else {
      }

      await companyDAO.deleteCompanyRoles(value);

      // var rolesIds = value.companyRolesIds
      // var array = new Array();

      // array = rolesIds.split(',');

      if (rolesIds.length > 0) {
        for (var i = 0; i < rolesIds.length; i++) {
          if (rolesIds[i] != "") {
            value.companyRolesValues = rolesIds[i];

            await companyDAO.createCompanyRoles(value, t);
          }
        }
      }

      var checkBuCompany = await companyDAO.checkBuCompany(value);

      if (checkBuCompany > 0) {
        await companyDAO.updateBuCompany(value, t);
      } else {
        var isExternalCompany = await companyDAO.checkCompanyExists(value, t);

        if (isExternalCompany[0].count > 0) {
          throw new APIError(
            httpStatus.CONFLICT,
            "Duplicate company business unit name"
          );
        }
        await companyDAO.createBuCompany(value, t);
      }
    });

    // await sequelize.query(`COMMIT`);
  } catch (error) {
    // await sequelize.query(`ROLLBACK`);
    throw new APIError(httpStatus.CONFLICT, error);
  }
};

//insert audit_display_preference Entry when company approved
const approveCompany = async (value) => {
  
  const user = await companyDAO.getUserCompanyDetails(value);
  if (user == 0) {
    throw new APIError(httpStatus.CONFLICT, "No User Found");
  } else {
    await sequelize.transaction(async (t) => {
    value.userId = user.user_id;

    if (value.rejectReason == "") {
      value.rejectReason = null;
    }

    await companyDAO.approveCompany(value,t);

    const companyTypeId = await companyDAO.getCompanyTypeIdFromCompanyId(value.companyId)

    if(companyTypeId == 6){
      await companyDAO.insertAuditTrail(value,t)
    }

   
  
});
return user;
}
};

const getCertList = async () => {
  return await companyDAO.getCertList();
};

const getCertBodyList = async () => {
  return await companyDAO.getCertBodyList();
};

const deleteCertificate = async (values) => {
  return await companyDAO.deleteCertificate(values);
};

const uploadCertificate = async (values) => {
  const checkExist = await companyDAO.certificateExists(values);
  if (checkExist > 0) {
    throw new APIError(httpStatus.CONFLICT, COMPANIES.CERTIFICATES_ERROR);
  } else {
    //company History
    if (values.dateOfExpiry === "") {
      values.dateOfExpiry = null;
    }
    if (values.certificateDoesNotExpireYn == "1") {
      values.dateOfExpiry = null;
    }
    await companyDAO.addCertificate(values);
  }
};

const updateCertificate = async (values) => {
  let checkExist = 0;
  const certificateIdFetching = await companyDAO.getCertificateListId(values);
  console.log('112', certificateIdFetching)
  if (certificateIdFetching != values.certificateListId) {
    checkExist = await companyDAO.certificateExists(values);
  }
  console.log('11', checkExist)
  if (checkExist > 0) {
    throw new APIError(httpStatus.NOT_FOUND, COMPANIES.CERTIFICATES_ERROR);
  } else {
    //company History
    if (values.dateOfExpiry == "") {
      values.dateOfExpiry = null;
    }
    if (values.certificateDoesNotExpireYn == "1") {
      values.dateOfExpiry = null;
    }
    await companyDAO.updateCertificate(values);
  }
};

const getCompaniesListingBasedOnVcp = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;
  var restOfTheWorldCountryList =
    await companyDAO.getRestOftheWorldCountryList();
  if (values.country !== "") {
    var temp_restOfWorld = "";
    if (values.country.indexOf("Rest of World") >= 0) {
      if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
        temp_restOfWorld =
          values.country + "," + restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      } else {
        temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      }
      values.country = temp_restOfWorld;
    }
  }
  //   if (values.companyTypeId === 1 || [728, 3635, 734, 733, 732, 1625, 1631, 1626, 1632, 1616].includes(values.userId)) {
  //     // Your logic here
  // }

  if (values.companyTypeId === 1 || [728, 3635, 734, 733, 732, 1625, 1631, 1626, 1632, 1616].includes(values.userId)) {
    var pendingCompaniesData = await companyDAO.getCompaniesListingBasedOnBc(
      values
    );
  } else {
    var pendingCompaniesData = await companyDAO.getCompaniesListingBasedOnVcp(
      values
    );
  }


  return pendingCompaniesData;
};

const getCompaniesListingBasedOnVcpCount = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; // to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; // to set record start index
  values.recordEndCount = record_end_count;
  values.recordStartCount = record_start_count;
  var restOfTheWorldCountryList =
    await companyDAO.getRestOftheWorldCountryList();
  if (values.country !== "") {
    var temp_restOfWorld = "";
    if (values.country.indexOf("Rest of World") >= 0) {
      if (restOfTheWorldCountryList[0].string_agg.indexOf(",") >= 0) {
        temp_restOfWorld =
          values.country + "," + restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      } else {
        temp_restOfWorld = restOfTheWorldCountryList[0].string_agg;
        temp_restOfWorld = temp_restOfWorld.replace("Rest of World,", "");
      }
      values.country = temp_restOfWorld;
    }
  }
  // console.log("Type of values.userId:", typeof values.userId);
  // console.log("Type of values.companyTypeId:", typeof values.companyTypeId);
  // [728, 3635, 734, 733, 732, 1625, 1631, 1626, 1632, 1616].includes(values.userId)

  if (values.companyTypeId === 1 || [728, 3635, 734, 733, 732, 1625, 1631, 1626, 1632, 1616].includes(values.userId)) {
    var pendingCompaniesData =
      await companyDAO.getCompaniesListingBasedOnBcCount(values);
  } else {
    var pendingCompaniesData =
      await companyDAO.getCompaniesListingBasedOnVcpCount(values);
  }

  return pendingCompaniesData;
};

const checkBucompany = async (values) => {
  var isExternalCompany = await companyDAO.checkBuCompanyExists(values);
  var data = [];
  if (isExternalCompany[0].count > 0) {
    data = [{ exists: "Yes" }];
    return data;
  } else {
    data = [{ exists: "No" }];
    return data;
  }
};

export default {
  createExtCompany,
  updateCertificate,
  uploadCertificate,
  getCertBodyList,
  deleteCertificate,
  getCertList,
  approveCompany,
  getPendingCompaniesCount,
  getPendingCompanies,
  getCompaniesByCompanyTypeId,
  createCompanyHistory,
  deleteCompany,
  updateCompany,
  getSupplierCompanies,
  updateExternalCompanyToNormalService,
  getCompanyRoleIdsService,
  isCompanyNameDuplicateService,
  createCompany,
  createCompanyRoles,
  linkParentCompanyService,
  getCompanyListingBasedOnVCPForAdminService,
  getCompanyDetailService,
  getVcpPartnerCompanyTypesService,
  getCompanyHistoryService,
  getCompanyListingForBrandService,
  getCompanyByRoleService,
  getCompanyListingBasedOnVCPService,
  getBuyerCompaniesService,
  getAllCompanyNamesIds,
  getAllActiveCompanies,
  getAllPendingCompanies,
  getAllBrandCompanies,
  getCertificateDataByCompanyKeyId,
  getForestDoecumentsByCompanyKeyId,
  getAllPendingCompaniesCount,
  getAllActiveCompaniesCount,
  updateCompanyAdmin,
  getCompanyPerentService,
  getCompanyPerentCountService,
  updatePendingCompanyAdmin,
  getCompanyByRoleDummyService,
  getCompaniesListingBasedOnVcp,
  getCompaniesListingBasedOnVcpCount,
  getCompanyRolesIdArray,
  checkBucompany,
  getChildCompany,
  getCompanyUsers
};
