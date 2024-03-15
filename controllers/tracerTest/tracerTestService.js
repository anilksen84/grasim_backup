import { QueryTypes } from 'sequelize';
import sequelize from '../../config/config.js';
import tracerTestDAO from './tracerTestDAO.js';
import commonFunctions from '../../utils/commonFunctions.js';

/*---------------------------GET SERVICES---------------------------*/

//Service to check if the TRF exixts
const checkExistTrf = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistTrf({trf_id:values.trf_id});
  return trfIdExistCount;
};

//Service to check if the TRF is submitted
const checkTrfSubmitted = async (values) => {
  const trfIdSubmitted = await tracerTestDAO.checkTrfSubmitted({trf_id:values.trf_id});
  return trfIdSubmitted;
};

//Service to check if the document alreday exixts for a particular trf_id
const checkExistsTrfDoc = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistsTrfDoc({trf_id:values.trf_id,document_name:values.document_name});
  return trfIdExistCount;
};

//Service to get the Emails of the Subscribers
const tracerSubscribersEmails = async (values) => {
  const emails = await tracerTestDAO.subscriberEmails(values);
  return emails;
}

//Service to get the Emails of the Marketing
const tracerMarketingEmails = async (values) => {
  const emails = await tracerTestDAO.marketingEmails(values);
  return emails;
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
  const resp = await tracerTestDAO.fetchTrfDocuments(values);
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
  let recordEndCount = values.pageNumber * values.pageSize;
  let recordStartCount = recordEndCount - values.pageSize + 1;
  limitQuery = await tracerTestDAO.recordPagination(values.pageSize, recordStartCount);
  //Adding Limit Query as a key to the value object
  values.limitQuery = limitQuery;
  if (values.searchText == '')
    values.searchText = null;
  if (values.fromDate == '')
    values.fromDate = null;
  if (values.toDate == '')
    values.toDate = null;

  // Getting Download Data for TRF
  var resp = await tracerTestDAO.downloadTrf(values);
  const resultArray= []
for (let i = 0; i < resp.length; i++){
  let reject_reason_text = resp[i].reject_reason_text != null ? resp[i].reject_reason_text.split(",") : ""
 
  const objValue = {
  courier_id : resp[i].courier_id != null ? resp[i].courier_id : '',
   invoice_number : resp[i].invoice_number != null ? resp[i].invoice_number : " ",
  company_name : resp[i].company_name != null ? resp[i].company_name : "",
  birla_fibre : resp[i].birla_fibre != null ? resp[i].birla_fibre : "",
  reference_courier_id : resp[i].reference_courier_id != null ? resp[i].reference_courier_id : "",
  applicant_company_name : resp[i].applicant_company_name != null ? resp[i].applicant_company_name : "",
  company_address : resp[i].company_address != null ? resp[i].company_address : "",
  country : resp[i].country != null ? resp[i].country : "",
  sample_batch_no : resp[i].sample_batch_no != null ? resp[i].sample_batch_no : "",
  brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""), 
  garmenter: resp[i].garmenter != "Others" ? resp[i].garmenter : ((resp[i].other_brandname != "null") ? resp[i].garmenter + " - " + resp[i].other_brandname : resp[i].garmenter + ""), 
  brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_garmentname != "null") ? resp[i].brand_name + " - " + resp[i].other_garmentname : resp[i].brand_name + ""), 
  brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""), 
  brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""), 
  brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""), 
  birla_fibre : resp[i].birla_fibre != null ? resp[i].birla_fibre : "",
  reject_reason_text1 : (reject_reason_text) ? reject_reason_text[0] : "",
  reject_reason_text2 : (reject_reason_text) ? reject_reason_text[1] : "",
  reject_reason_text3 : (reject_reason_text) ? reject_reason_text[2] : "",
  from_date : resp[i].from_date !='' || resp[i].from_date != null ?  resp[i]?.from_date?.toISOString().split("T")[0] : "" 
}
// courier_id: item.courier_id != null ? item.courier_id : '',
// invoice_number: item.invoice_number != null ? item.invoice_number : " ",
// company_name: item.company_name != null ? item.company_name : "",
// birla_fibre: item.birla_fibre != null ? item.birla_fibre : "",
// reference_courier_id: item.reference_courier_id != null ? item.reference_courier_id : "",
// common_status: item.common_status != null ? item.common_status : "",
// applicant_company_name: item.company_name != null ? item.company_name : "",
// company_address: item.company_address != null ? item.company_address : "",
// country: item.country != null ? item.country : "",
// fabric_order_number: item.fabric_order_number != null ? item.fabric_order_number : "",
// sample_batch_no: item.sample_batch_no != null ? item.sample_batch_no : "",
// brand_name: item.brand_name != "Others" ? item.brand_name : ((item.other_brandname != "null") ? item.brand_name + " - " + item.other_brandname : item.brand_name + ""),
// garmenter: item.garmenter != "Others" ? item.garmenter : ((item.other_garmentname != "null") ? item.garmenter + " - " + item.other_garmentname : item.garmenter + " "),
// finished_fabric_manufacturer: item.finished_fabric_manufacturer != "Others" ? item.finished_fabric_manufacturer : ((item.other_ffmname != "null") ? item.finished_fabric_manufacturer + " - " + item.other_ffmname : item.finished_fabric_manufacturer + " "),
// greige_fabric_manufacturer: item.greige_fabric_manufacturer != "Others" ? item.greige_fabric_manufacturer : ((item.other_gfmname != "null") ? item.greige_fabric_manufacturer + " - " + item.other_gfmname : item.greige_fabric_manufacturer + " "),
// spinner: item.spinner != "Others" ? item.spinner : ((item.other_spinnername != "null") ? item.spinner + " - " + item.other_spinnername : item.spinner + " "),
// claimed_composition: item.claimed_composition != null ? item.claimed_composition : "",
// warp_weft: temp_wrap_weft != null ? temp_wrap_weft : "",
// fabric_gsm: item.fabric_gsm != null ? item.fabric_gsm : "",
  resultArray.push(objValue)
}
console.log("resultArray", resultArray)
  // Fetching Total Record Count
  const totalRecords = await tracerTestDAO.fetchRecordCountOfDownloadTrf(values);
  return [totalRecords[0], resultArray];
}

// To download TRF for brands
const downloadBrandTrf = async(values) => {
  return await tracerTestDAO.downloadBrandTrf(values)
}

//Service to get all Tracer TRF (Marketing and Lab Team)
const getAllTracerTRF = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const allTracerTRFData = await tracerTestDAO.getAllTracerTRF(values);
  const allTracerTRFCount =  await tracerTestDAO.getRecordCountAllTracerTRF(values);
  return [allTracerTRFData,allTracerTRFCount];
};

//Service to get List of TRF and details by a company key Id (VCP Other than Brand)
const getTracerTRFListForNonBrand = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const trfListForNonBrand = await tracerTestDAO.getTracerTRFListForNonBrand(values);
  const trfCountForNonBrand = await tracerTestDAO.getTracerTRFCountForNonBrand(values);
  return [trfListForNonBrand,trfCountForNonBrand];
}

/*---------------------------POST SERVICES---------------------------*/

//DAO to INSERT an new trf document
const createTRF = async (values) => {
  //Variable Decleration
  const trfId = await commonFunctions.getNewIdToInsert({ id_column_name: `trf_id`, table_name: `tracer_trf` });
  const referenceNo = await commonFunctions.getNewIdToInsert({ id_column_name: `reference_no`, table_name: `tracer_trf` });
  const companyName = await commonFunctions.getCompanyNameFromCompanyKeyId({ company_key_id: values.company_key_id });
  var checkBrandNameExists = 0;
  var checkOtherBrandNameExists = 0;
  var updatedSanitizedBrandName = "";

  values.trf_id = (trfId[0].max) + 1;
  values.reference_no = (referenceNo[0].max) + 1;
  values.company_name = companyName[0].company_name;
  //check if the brand Name Exists
  if (values.brand_name !== "Others")
    checkBrandNameExists = await tracerTestDAO.checkExistsBrandName({
      brand_name: values.brand_name,
    });
  //check if the Other brand Name Exists
  else
    checkOtherBrandNameExists = await tracerTestDAO.checkExistsOtherBrandName({
      other_brand_name: values.other_brand_name,
    });
  if (checkBrandNameExists > 0)// IF the brand Name Exists get it's Sanitized Brand Name
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedBrandName({
      brand_name: values.brand_name,
    });
  else if (checkOtherBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedOtherBrandName({
      other_brand_name: values.other_brand_name,
    });
  else if (values.brand_name == "Others" && values.other_brand_name != "")
    updatedSanitizedBrandName = values.other_brand_name;
  else if (values.brand_name == "Nitro Clothing, Delhi")
    updatedSanitizedBrandName = "Nitro Clothing";
  else if (values.brand_name == "John Lewis Partnership")
    updatedSanitizedBrandName = "John Lewis & Partners";
  else if (values.brand_name == "'Otto International, Istanbul - SHEEGO")
    updatedSanitizedBrandName = "Otto International - SHEEGO";
  else if (values.brand_name == "'O''Neill Europe B.V.")
    updatedSanitizedBrandName = "O''Neill - La Jolla Group";
  else if (values.brand_name == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brand_name == "Carrefour")
    updatedSanitizedBrandName = "Carrefour Global Sourcing Asia Ltd. (Hong Kong)";
  else if (values.brand_name == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brand_name == "Carrefour Global Sourcing Asia Ltd. (Bangladesh)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brand_name == "Carrefour Global Sourcing Asia Ltd. (Hong Kong)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brand_name == "Marks and Spencer (Sri Lanka)")
    updatedSanitizedBrandName = "M&S";
  else if (values.brand_name == "KappAhl Far East Ltd. Shangahi Rep. office")
    updatedSanitizedBrandName = "KAPPAHL";
  else if (values.brand_name == "Others - Unknown")
    updatedSanitizedBrandName = "Unknown";
  else
    updatedSanitizedBrandName = values.brand_name;

  values.sanitized_brandame = updatedSanitizedBrandName;

  //call DAO to create TRF
  await tracerTestDAO.createTRF(values);
  // await tracerTestDAO.createTRFDocument({trf_id:values.trf_id,document_name:values.document_name,document_file_name:values.document_file_name,user_id:values.user_id});
  return values.trf_id;
}

//Service to create TRF Document based on trf_id with document_file_name and document_name
const createTRFDocument = async (values) => {
  console.log("values: ",values)
  await tracerTestDAO.createTRFDocument(values);
};

/*---------------------------PUT SERVICES---------------------------*/

//Service to UPDATE a TRF details
const editTRF = async (values) => {
  var checkBrandNameExists = 0;
  var checkOtherBrandNameExists = 0;
  var updatedSanitizedBrandName = "";
  //check if the brand Name Exists
  if (values.brand_name !== "Others")
    checkBrandNameExists = await tracerTestDAO.checkExistsBrandName({
      brand_name: values.brand_name,
    });
  //check if the Other brand Name Exists
  else
    checkOtherBrandNameExists = await tracerTestDAO.checkExistsOtherBrandName({
      other_brand_name: values.other_brand_name,
    });
  if (checkBrandNameExists > 0)// IF the brand Name Exists get it's Sanitized Brand Name
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedBrandName({
      brand_name: values.brand_name,
    });
  else if (checkOtherBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedOtherBrandName({
      other_brand_name: values.other_brand_name,
    });
  else if (values.brand_name == "Others" && values.other_brand_name != "")
    updatedSanitizedBrandName = values.other_brand_name;
  else if (values.brand_name == "Nitro Clothing, Delhi")
    updatedSanitizedBrandName = "Nitro Clothing";
  else if (values.brand_name == "John Lewis Partnership")
    updatedSanitizedBrandName = "John Lewis & Partners";
  else if (values.brand_name == "'Otto International, Istanbul - SHEEGO")
    updatedSanitizedBrandName = "Otto International - SHEEGO";
  else if (values.brand_name == "'O''Neill Europe B.V.")
    updatedSanitizedBrandName = "O''Neill - La Jolla Group";
  else if (values.brand_name == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brand_name == "Carrefour")
    updatedSanitizedBrandName = "Carrefour Global Sourcing Asia Ltd. (Hong Kong)";
  else if (values.brand_name == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brand_name == "Carrefour Global Sourcing Asia Ltd. (Bangladesh)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brand_name == "Carrefour Global Sourcing Asia Ltd. (Hong Kong)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brand_name == "Marks and Spencer (Sri Lanka)")
    updatedSanitizedBrandName = "M&S";
  else if (values.brand_name == "KappAhl Far East Ltd. Shangahi Rep. office")
    updatedSanitizedBrandName = "KAPPAHL";
  else if (values.brand_name == "Others - Unknown")
    updatedSanitizedBrandName = "Unknown";
  else
    updatedSanitizedBrandName = values.brand_name;

  values.sanitized_brandame = updatedSanitizedBrandName;

  values.sanitizedBrandName = updatedSanitizedBrandName;

  //call DAO to edit TRF
  await tracerTestDAO.editTRF(values);
  // await tracerTestDAO.editTRFDocument({documentName:values.documentName,documentFileName:values.documentFileName,userId:values.userId,trfId:values.trfId});
};

//Service to Edit TRF Document based on trf_id with document_file_name and document_name
const editTRFDocument = async (values) => {
  await tracerTestDAO.editTRFDocument(values);
};

/*---------------------------PATCH SERVICES---------------------------*/

//Service for Reject TRF (Done by Lab Team)
const rejectTracerTRF = async (values) => {
  await tracerTestDAO.rejectTracerTRF({trf_id:values.trf_id,modified_by:values.modified_by,reject_reason_text:values.reject_reason_text,reject_remark:values.reject_remark});
  const trfRejectEmailData = await tracerTestDAO.getTrfEmailData({trf_id:values.trf_id});
  return trfRejectEmailData;
};

//Service for Shortlist TRF (Done by Tracer Marketing Team)
const shortlistTracerTRF = async (values) => {
  await tracerTestDAO.shortlistTracerTRF(values);
  const trfShortlistEmailData = await tracerTestDAO.getTrfEmailData({trf_id:values.trf_id});
  return trfShortlistEmailData;
};

//Service for UnShortlist TRF (Done by Tracer Marketing Team)
const unshortlistTracerTRF =  async (values) => {
  await tracerTestDAO.unshortlistTracerTRF({trf_id:values.trf_id,modified_by:values.modified_by});
};

//Service for Submitting TRF (Done by VCP)
const submitTracerTRF = async (values) => {
  let todaysDate = new Date(); //get today's date
  let randomValue = (Math.floor(10000 * Math.random())).toString(); //generating random value

  let courier_id = `${todaysDate.getDate()}${todaysDate.getMonth() + 1}${todaysDate.getFullYear()}/${randomValue.padStart(4, "0000")}`; //creating a unique courier id of length 12 characters using current date and randmon numbers generator.

  const courierIdCount = await tracerTestDAO.checkExistsTRFCourierId({ courierId: courier_id }) // check if the generated courier_id alreday exists.
  if (courierIdCount > 0) // If the generated courier_id alreday exists then generate a new one.
  {
    randomValue = (Math.floor(99999 * Math.random())).toString(); //generating random value
    courier_id = `${todaysDate.getDate()}${todaysDate.getMonth() + 1}${todaysDate.getFullYear()}/${randomValue.padStart(4, "0000")}`; //creating a unique courier id of length 12 characters using current date and randmon numbers generator.
  }

  values.courier_id = courier_id; //appending courier Id to the varible list
  await tracerTestDAO.submitTracerTRF({trf_id:values.trf_id,courier_id:values.courier_id,modified_by:values.modified_by}); //calling submit TRF DAO
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({trf_id:values.trf_id}); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
};

//Service for udating the reference courier Id of TRF (Done by VCP)
const upadteReferenceCourierId = async (values) => {
  await tracerTestDAO.upadteReferenceCourierId({reference_courier_id:values.reference_courier_id,modified_by:values.modified_by,trf_id:values.trf_id});
};

//Service for Marking TRF as Not Verified (Done by Lab Team)
const notVerifyTracerTRF =  async (values) => {
  const tracerTRFRegion =   await tracerTestDAO.getTracerTRFRegion({trf_id:values.trf_id,company_key_id:values.company_key_id}); //get tracer Region
  const referenceNo =   await tracerTestDAO.getTRFReferenceNumber({trf_id:values.trf_id,company_key_id:values.company_key_id}); //get tracer Region
  let todaysDate = new Date(); //get today's date
  let todaysDateTemp = todaysDate.toISOString().split('T')
  const testReferenceNumber = `${tracerTRFRegion[0].tracer_region}/${todaysDateTemp[0].substring(8)}${todaysDateTemp[0].substring(5,7)}${todaysDateTemp[0].substring(2,4)}/${referenceNo[0].reference_no}`;
  values.test_reference_number=testReferenceNumber;
  await tracerTestDAO.notVerifyTracerTRF({not_verified_reason_text:values.not_verified_reason_text,test_reference_number:values.test_reference_number,tested_by:values.tested_by,modified_by:values.modified_by,trf_id:values.trf_id,company_key_id:values.company_key_id});
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({trf_id:values.trf_id}); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
}

/*---------------------------DELETE SERVICES---------------------------*/

//Service to delete TRF based on trf_id
const deleteTRF = async (values) => {
  await tracerTestDAO.deleteTRF({modified_by:values.modified_by,trf_id:values.trf_id});
};

/*----------------------------PATCH SERVICES---------------------------*/

// Service to verify TRF
const verifyTrf = async (values) => {
  const resp = await tracerTestDAO.verifyTrf(values);
  return resp;
}
//Service to Verify a TRF
const trfVerify = async (value) => {
  console.log("HERE IN", value)
  let nowDate = new Date(); 
  let date = nowDate.getDate()+''+(nowDate.getMonth()+1)+''+nowDate.getFullYear();
  value.date = date
  const courierId = await tracerTestDAO.getCourierIdByTrfId(value);
  value.courierId = courierId[0].courier_id
   await tracerTestDAO.updateVerifiedByTrfId(value)
  const isVerified = await tracerTestDAO.getIsVerified(value);
  value.isVerified = isVerified[0].count
  const isShortlisted = await tracerTestDAO.getIsShortlisted(value);
  value.isShortlisted = isShortlisted[0].count
  const tracerRegion = await tracerTestDAO.getTracerRegion(value)
  value.tracerRegion = tracerRegion[0].tracer_region
  const referenceNo = await tracerTestDAO.getReferenceNO(value)
  value.referenceNo = referenceNo[0].reference_no
  const testReferenceNo = (value.tracerRegion+"/"+value.date+"/"+value.referenceNo);
  value.testReferenceNo = testReferenceNo
  await tracerTestDAO.updateTestReferenceNo(value)
  if(value.isVerified != value.isShortlisted){
    await tracerTestDAO.updateShortlistedStatus(value)
  }
};

export default {
  checkExistTrf,
  checkTrfSubmitted,
  checkExistsTrfDoc,
  getAllTracerTRF,
  getTracerTRFListForNonBrand,
  createTRF,
  createTRFDocument,
  editTRF,
  editTRFDocument,
  rejectTracerTRF,
  shortlistTracerTRF,
  unshortlistTracerTRF,
  submitTracerTRF,
  upadteReferenceCourierId,
  notVerifyTracerTRF,
  deleteTRF,
  tracerSubscribersEmails,
  tracerMarketingEmails,
  rejectedLabUsersEmails,
  labUsersEmails,
  downloadTrfInTaggingTeam,
  trfDocuments,
  trfByCourierId,
  trfByTracerId,
  verifyTrf,
  getTrfCourierIds,
  downloadTrfVcp,
  downloadTrf,
  trfVerify,
  downloadBrandTrf
}
