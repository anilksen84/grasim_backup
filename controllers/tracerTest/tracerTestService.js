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
const tracerSubscribersEmails = async(values) => {
  const emails = await tracerTestDAO.subsciberEmails(values);
  return emails[0];
}

//Service to get the Emails of the MArketing
const tracerMarketingEmails = async(values) => {
  const emails = await tracerTestDAO.marketingEmails(values);
  return emails[0];
}

//
const rejectedLabUsersEmails = async(values) => {
  const emails = await tracerTestDAO.rejecteLabEmails(values);
  return emails;
}

//
const labUsersEmails = async(values) => {
  const emails = await tracerTestDAO.labEmails(values);
  return emails;
}

// this code is not working, needs to check this with anil sir
const downloadTrfInTaggingTeam = async(values) => {
  var companyid;
  if(values.searchText == ''){
    values.searchText = null;
  }
  if(values.fromDate == ''){
    values.fromDate = null;
  }
  if(values.toDate == ''){
    values.toDate = null;
  }

  const data1 = await tracerTestDAO.getTrfDetailsInTaggingTeam(values);
  const recordsCount = data1.length
  
  return [recordsCount,data1];

}


//
const trfDocuments = async(values) => {
  const resp = tracerTestDAO.fetchTrfDocuments(values);
  return resp;
}

//To get TRF by courier id
const trfByCourierId = async(values) => {
  const resp = tracerTestDAO.getTrfByCourierId(values);
  return resp;
}
  
//To get TRF by tracer id
const trfByTracerId = async(values) => {
  const resp = tracerTestDAO.getTrfByTracerId(values);
  return resp;
}

// To get tracer trf courier
const getTrfCourierIds = async(values) => {
  let recordStartCount;
  let recordEndCount;
  recordEndCount = values.pageNo * values.pageSize;
  recordStartCount = recordEndCount - values.pageSize + 1;

  const fetchRecordCountOfCourierIds = await tracerTestDAO.fetchRecordCountOfCourierIds(values);
  const resp = await tracerTestDAO.getTrfCourier(values);  // needs to cheeck
  return [fetchRecordCountOfCourierIds, resp];
  // return resp;
}

// To download TRF VCP
const downloadTrfVcp = async(values) => {
  if(values.searchText == '') 
    values.searchText = NULL;
  if(values.fromDate == '')
    values.fromDate = NULL;
  if(values.toDate == '')
    values.toDate = NULL;

  const fetchTotalRecordCount = await tracerTestDAO.fetchTotalRecordCount(values);

  const resp = await tracerTestDAO.uspGetDownloadTrfVcp(values);
  return [fetchTotalRecordCount, resp];
}

// To Download TRF
const downloadTrf = async(values) => {
  if(values.searchText == '') 
    values.searchText = NULL;
  if(values.fromDate == '')
    values.fromDate = NULL;
  if(values.toDate == '')
    values.toDate = NULL;

    const resp = await tracerTestDAO.downloadTrf(values);
    const recordCount = resp.length;
    console.log('Length is ', recordCount);
    const totalRecords = await sequelize.query(`SELECT COUNT(courier_id)
    FROM tracer_trf ttf
    INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
    WHERE
        ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
        AND ($searchText::varchar IS NULL OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%'))
        AND (
            $fromDate::date IS NULL
            OR ttf.created_date >= CAST($fromDate::date AS DATE)  
            AND ttf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
        )
        AND (
            $pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) AND
            ttf.tracer_region = (SELECT country FROM company WHERE company_id = $pCompanyId)
            OR ttf.tracer_region IS NOT NULL
        );`,{
          bind:values,
          type:QueryTypes.SELECT
        })
    return [totalRecords,resp];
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
  await tracerTestDAO.editTRFDocument({documentName:values.documentName,documentFileName:values.documentFileName,userId:values.userId,trfId:values.trfId});
};
/*---------------------------DELETE SERVICES---------------------------*/

//Service to delete TRF based on trf_id
const deleteTRF = async (values) => {
  await tracerTestDAO.deleteTRF(values);
};

/*----------------------------PATCH SERVICES---------------------------*/
// Service to update Tracer Test Report Number
const updateTracerReportNumber = async(values) =>{ 
  const resp = await tracerTestDAO.updateReportNumber(values);
  return resp;
}

// Service to verify TRF
const verifyTrf = async(values) => {
  const resp = await tracerTestDAO.verifyTrf(values);
  return resp;
}

// Service to update the Tracer Certificate name in the tagging table
const updateTracerCertificateName = async(values) => {
  console.log('Inside services')
  const resp = await tracerTestDAO.updateTracerCertificateName(values);
  return values.tagId; // needs to confirm this with Anil sir, whether to return tagId or not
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
