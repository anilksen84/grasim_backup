import { QueryTypes } from 'sequelize';
import sequelize from '../../config/config.js';
import tracerTestDAO from './tracerTestDAO.js';

/*---------------------------GET SERVICES---------------------------*/

//Service to check if the TRF exixts
const checkExistTrf = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistTrf(values);
  return trfIdExistCount;
};

//Service to check if the document alreday exixts for a particular trf_id
const checkExistsTrfDoc = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistsTrfDoc(values);
  return trfIdExistCount;
};

//Service to get the Emails of the Subscribers
const tracerSubscribersEmails = async (values) => {
  const emails = await tracerTestDAO.subscriberEmails(values);
  return emails[0];
}

//Service to get the Emails of the Marketing
const tracerMarketingEmails = async (values) => {
  const emails = await tracerTestDAO.marketingEmails(values);
  return emails[0];
}

//Service to get the Emails of the Rejected Lab Users
const rejectedLabUsersEmails = async (values) => {
  const emails = await tracerTestDAO.rejectedLabEmails(values);
  return emails;
}

//Service to get the Emails of the Lab Users
const labUsersEmails = async (values) => {
  const emails = await tracerTestDAO.labEmails(values);
  return emails;
}

// this code is not working, needs to check this with anil sir
const downloadTrfInTaggingTeam = async (values) => {
  var companyid;
  if (values.searchText == '') {
    values.searchText = null;
  }
  if (values.fromDate == '') {
    values.fromDate = null;
  }
  if (values.toDate == '') {
    values.toDate = null;
  }

  const data = await tracerTestDAO.getTrfDetailsInTaggingTeam(values);
  const totalRecords = await tracerTestDAO.fetchTotalRecordCountOfTrfInTagging(values);
  return [totalRecords, data];
}


//Service to get Trf Documents
const trfDocuments = async (values) => {
  const resp = tracerTestDAO.fetchTrfDocuments(values);
  return resp;
}

//Service to get TRF by courier id
const trfByCourierId = async (values) => {
  const resp = tracerTestDAO.getTrfByCourierId(values);
  return resp;
}

//Service to get TRF by tracer id
const trfByTracerId = async (values) => {
  const resp = tracerTestDAO.getTrfByTracerId(values);
  return resp;
}

//Service to get tracer trf courier
const getTrfCourierIds = async (values) => {
  const fetchRecordCountOfCourierIds = await tracerTestDAO.fetchRecordCountOfCourierIds(values);
  const resp = await tracerTestDAO.getTrfCourier(values);  // needs to cheeck
  return [fetchRecordCountOfCourierIds, resp];
}

//Service to download TRF VCP
const downloadTrfVcp = async (values) => {
  if (values.searchText == '')
    values.searchText = NULL;
  if (values.fromDate == '')
    values.fromDate = NULL;
  if (values.toDate == '')
    values.toDate = NULL;

  const fetchTotalRecordCount = await tracerTestDAO.fetchTotalRecordCount(values);

  const resp = await tracerTestDAO.uspGetDownloadTrfVcp(values);
  return [fetchTotalRecordCount, resp];
}

//Sevice to Download TRF
const downloadTrf = async (values) => {
  let limitQuery = "";
  // Calculating pagination parameters
  let recordEndCount = values.pageNo * values.pageSize;
  let recordStartCount = recordEndCount - values.pageSize + 1;
  limitQuery = await tracerTestDAO.recordPagination(values.pageSize, recordStartCount);
  //Adding Limit Query as a key to the value object
  values.limitQuery = limitQuery;
  if (values.searchText == '')
    values.searchText = NULL;
  if (values.fromDate == '')
    values.fromDate = NULL;
  if (values.toDate == '')
    values.toDate = NULL;

  // Getting Download Data for TRF
  const resp = await tracerTestDAO.downloadTrf(values);
  // Fetching Total Record Count
  const totalRecords = await tracerTestDAO.fetchRecordCountOfDownloadTrf(values);
  return [totalRecords, resp];
}

/*---------------------------POST SERVICES---------------------------*/

//Service to create TRF Document based on trf_id with document_file_name and document_name
const createTRFDocument = async (values) => {
  await tracerTestDAO.createTRFDocument(values);
};

/*---------------------------POST SERVICES---------------------------*/

//Service to UPDATE a TRF details
const editTRF = async (values) => {
  var checkBrandNameExists = 0;
  var checkOtherBrandNameExists = 0;
  var updatedSanitizedBrandName = "";
  if (values.brandName !== "Others")
    checkBrandNameExists = await tracerTestDAO.checkExistsBrandName({
      brandName: values.brandName,
    });
  // get count of
  else
    checkOtherBrandNameExists = await tracerTestDAO.checkExistsOtherBrandName({
      otherBrandName: values.otherBrandName,
    });
  if (checkBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedBrandName({
      brandName: values.brandName,
    });
  else if (checkOtherBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedOtherBrandName({
      otherBrandName: values.otherBrandName,
    });
  else if (values.brandName = "Others" && values.otherBrandName != "")
    updatedSanitizedBrandName = values.otherBrandName;
  else if (values.brandName = "Nitro Clothing, Delhi")
    updatedSanitizedBrandName = "Nitro Clothing";
  else if (values.brandName = "John Lewis Partnership")
    updatedSanitizedBrandName = "John Lewis & Partners";
  else if (values.brandName = "'Otto International, Istanbul - SHEEGO")
    updatedSanitizedBrandName = "Otto International - SHEEGO";
  else if (values.brandName = "'O''Neill Europe B.V.")
    updatedSanitizedBrandName = "O''Neill - La Jolla Group";
  else if (values.brandName = "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brandName = "Carrefour")
    updatedSanitizedBrandName = "Carrefour Global Sourcing Asia Ltd. (Hong Kong)";
  else if (values.brandName = "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brandName = "Carrefour Global Sourcing Asia Ltd. (Bangladesh)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brandName = "Carrefour Global Sourcing Asia Ltd. (Hong Kong)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brandName = "Marks and Spencer (Sri Lanka)")
    updatedSanitizedBrandName = "M&S";
  else if (values.brandName = "KappAhl Far East Ltd. Shangahi Rep. office")
    updatedSanitizedBrandName = "KAPPAHL";
  else if (values.brandName = "Others - Unknown")
    updatedSanitizedBrandName = "Unknown";
  else
    updatedSanitizedBrandName = values.brandName;

  values.sanitizedBrandName = updatedSanitizedBrandName;
  await tracerTestDAO.editTRF(values);
  await tracerTestDAO.editTRFDocument({ documentName: values.documentName, documentFileName: values.documentFileName, userId: values.userId, trfId: values.trfId });
};
/*---------------------------DELETE SERVICES---------------------------*/

//Service to delete TRF based on trf_id
const deleteTRF = async (values) => {
  await tracerTestDAO.deleteTRF(values);
};

/*----------------------------PATCH SERVICES---------------------------*/
// Service to update Tracer Test Report Number
const updateTracerReportNumber = async (values) => {
  const resp = await tracerTestDAO.updateReportNumber(values);
  return resp;
}

// Service to verify TRF
const verifyTrf = async (values) => {
  const resp = await tracerTestDAO.verifyTrf(values);
  return resp;
}

// Service to update the Tracer Certificate name in the tagging table
const updateTracerCertificateName = async (values) => {
  const resp = await tracerTestDAO.updateTracerCertificateName(values);
  return resp;
}

export default {
  checkExistTrf,
  checkExistsTrfDoc,
  createTRFDocument,
  editTRF,
  deleteTRF,
  tracerSubscribersEmails,
  tracerMarketingEmails,
  rejectedLabUsersEmails,
  labUsersEmails,
  downloadTrfInTaggingTeam,
  trfDocuments,
  updateTracerReportNumber,
  trfByCourierId,
  trfByTracerId,
  verifyTrf,
  updateTracerCertificateName,
  getTrfCourierIds,
  downloadTrfVcp,
  downloadTrf
}
