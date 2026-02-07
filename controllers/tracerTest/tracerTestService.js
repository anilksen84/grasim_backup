import { QueryTypes } from 'sequelize';
import sequelize from '../../config/config.js';
import tracerTestDAO from './tracerTestDAO.js';
import commonFunctions from '../../utils/commonFunctions.js';
import { APIError } from '../../utils/api-error.js';
import httpStatus from 'http-status';

/*---------------------------GET SERVICES---------------------------*/

//Service to check if the TRF exixts
const checkExistTrf = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistTrf({ trf_id: values.trf_id });
  return trfIdExistCount;
};

//Service to check if the TRF is submitted
const checkTrfSubmitted = async (values) => {
  const trfIdSubmitted = await tracerTestDAO.checkTrfSubmitted({ trf_id: values.trf_id });
  return trfIdSubmitted;
};

//Service to check if the document alreday exixts for a particular trf_id
const checkExistsTrfDoc = async (values) => {
  const trfIdExistCount = await tracerTestDAO.checkExistsTrfDoc({ trf_id: values.trf_id, document_name: values.document_name });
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
  if (values.birlaList == '')
    values.birlaList = null;

  const data = await tracerTestDAO.getTrfDetailsInTaggingTeam(values);
  const totalRecords = await tracerTestDAO.fetchTotalRecordCountOfTrfInTagging(values);
  console.log("downloadTrfInTaggingTeam", totalRecords)
  return [totalRecords[0], data];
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
  console.log('we here', values)
  const resp = await tracerTestDAO.getTrfByTracerId(values);
  // resp[0].warp_weft_blend = `Birla Fibre is: ${resp[0].claimed_composition}${resp[0]['claimed_composition_text1'] && `, ${resp[0].other_claimed_composition_text1} : ${resp[0].claimed_composition1}`}${resp[0]['claimed_composition_text2'] && `, ${resp[0].other_claimed_composition_text2} : ${resp[0].claimed_composition2}`}${resp[0]['claimed_composition_text3'] && `, ${resp[0].other_claimed_composition_text3} : ${resp[0].claimed_composition3}`}${resp[0]['claimed_composition_text4'] && `, ${resp[0].other_claimed_composition_text4} : ${resp[0].claimed_composition4}`}`;
  const documentData = await tracerTestDAO.getdocumentByTracerId(values);
 // added the below const to check if the brand is inditex or not
  const inditex_brands = ['Brand India Ltd', 'Inditex - Zara', 'Inditex - Stradivarius', 'Inditex - Bershka', 'Inditex - Pull & Bear', 'Inditex - Oysho', 'Inditex - Massimo Dutti', 'Inditex - Lefties', 'Inditex - Zara Home', 'Inditex - Tempe'];
  values.brandType="Non-Inditex"
  if (inditex_brands.includes(resp[0].brand_name)){
    values.brandType="Inditex"
  }
  const createdDate = new Date(resp[0].created_date);
  const submittedDateInditexBrand = new Date(resp[0].modified_date);
  values.birlaFibreId=resp[0].birla_fibre_id
  values.createdDate= resp[0].created_date
  values.modifiedDate= resp[0].modified_date
  const getMappingdata = await tracerTestDAO.getMapping(values)
  if(getMappingdata.length>0){
 const getMapping = getMappingdata[0] 
    if((submittedDateInditexBrand>=new Date (getMapping.start_date)) || createdDate >= new Date (getMapping.start_date)){
  resp[0].plant_name = getMapping.plant_name
    }
}

//Added code for check existing birla fibre name is not active then prevent to update trf 
if(resp[0].is_submitted === 0) {
  const isBirlaFibreActive = await tracerTestDAO.checkIsBirlaFibreActive(values)

  //console.log('isBirlaFibreActive',isBirlaFibreActive)

  if(isBirlaFibreActive == 0) {

      resp[0].birla_fibre = '' 

  }

}

  return { data: resp, documentData: documentData };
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
    values.searchText = null;
  if (values.fromDate == '')
    values.fromDate = null;
  if (values.toDate == '')
    values.toDate = null;
  if (values.birlaList == '')
    values.birlaList = null;

  const resp = await tracerTestDAO.uspGetDownloadTrfVcp(values);


  const resultArray = []
  for (let i = 0; i < resp.length; i++) {
    let reject_reason_text = resp[i].reject_reason_text != null ? resp[i].reject_reason_text.split(",") : ""

    const objValue = {
      sno: resp[i].sno != null ? resp[i].sno : '',
      courier_id: resp[i].courier_id != null ? resp[i].courier_id : '',
      invoice_number: resp[i].invoice_number != null ? resp[i].invoice_number : " ",
      company_name: resp[i].company_name != null ? resp[i].company_name : "",
      birla_fibre: resp[i].birla_fibre != null ? resp[i].birla_fibre : "",
      reference_courier_id: resp[i].reference_courier_id != null ? resp[i].reference_courier_id : "",
      other_courier_name: resp[i].other_courier_name != null ? resp[i].other_courier_name : "",
      waybill_number: resp[i].waybill_number != null ? resp[i].waybill_number : "",
      applicant_company_name: resp[i].applicant_company_name != null ? resp[i].applicant_company_name : "",
      company_address: resp[i].company_address != null ? resp[i].company_address : "",
      country: resp[i].country != null ? resp[i].country : "",
      sample_batch_no: resp[i].sample_batch_no != null ? resp[i].sample_batch_no : "",
      brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""),
      garmenter: resp[i].garmenter != "Others" ? resp[i].garmenter : ((resp[i].other_brandname != "null") ? resp[i].garmenter + " - " + resp[i].other_brandname : resp[i].garmenter + ""),
      finished_fabric_manufacturer: resp[i].finished_fabric_manufacturer != "Others" ? resp[i].finished_fabric_manufacturer : ((resp[i].other_ffmname != "null") ? resp[i].finished_fabric_manufacturer + " - " + resp[i].other_ffmname : resp[i].finished_fabric_manufacturer + ""),
      // fabric_order_number: resp[i].fabric_order_number != "Others" ? resp[i].fabric_order_number : ((resp[i].other_ffmname != "null") ? resp[i].fabric_order_number + " - " + resp[i].other_ffmname : resp[i].fabric_order_number + ""),
      fabric_order_number: resp[i].fabric_order_number,
      greige_fabric_manufacturer: resp[i].greige_fabric_manufacturer != "Others" ? resp[i].greige_fabric_manufacturer : ((resp[i].other_gfmname != "null") ? resp[i].greige_fabric_manufacturer + " - " + resp[i].other_gfmname : resp[i].greige_fabric_manufacturer + ""),
      spinner: resp[i].spinner != "Others" ? resp[i].spinner : ((resp[i].other_spinnername != "null") ? resp[i].spinner + " - " + resp[i].other_spinnername : resp[i].spinner + ""),
      claimed_composition: resp[i].claimed_composition != null ? resp[i].claimed_composition : "",
      // warp_weft: resp[i].warp_weft != null ? resp[i].warp_weft : "",
      warp_weft: resp[i].product_type_name === "Carpet/ Rugs"
        ? `Upper Pile: ${resp[i].warp_weft || "N/A"} | Bottom Ground: ${resp[i].warp_weft_bottom_ground || "N/A"}`
        : resp[i].warp_weft || "",
      fabric_gsm: resp[i].fabric_gsm != null ? resp[i].fabric_gsm : "",
      test_reference_number: resp[i].test_reference_number != null ? resp[i].test_reference_number : "",
      product_type_name: resp[i].product_type_name != null ? resp[i].product_type_name : "",
      tracer_region: resp[i].tracer_region != null ? resp[i].tracer_region : "",
      created_date: resp[i].created_date != null ? resp[i].created_date : "",
      modified_date: resp[i].modified_date != null ? resp[i].modified_date : "",
      from_date: resp[i].from_date != '' || resp[i].from_date != null ? resp[i].from_date : "",
      production_date: resp[i].production_date != null ? resp[i].production_date : "",
      tested_date: resp[i].tested_date != null ? resp[i].tested_date : "",
      notify_users_email: resp[i].notify_users_email != null ? resp[i].notify_users_email : "",
      reject_reason_text1: (reject_reason_text) ? reject_reason_text[0] : "",
      reject_reason_text2: (reject_reason_text) ? reject_reason_text[1] : "",
      reject_reason_text3: (reject_reason_text) ? reject_reason_text[2] : "",
      reject_remark: resp[i].reject_remark != null ? resp[i].reject_remark : "",
      not_verified_reason_text: resp[i].not_verified_reason_text != null ? resp[i].not_verified_reason_text : "",
      cancelled_trf_reason_text: resp[i].cancelled_trf_reason_text != null ? resp[i].cancelled_trf_reason_text : "",
      sanitized_brandame: resp[i].sanitized_brandame != null ? resp[i].sanitized_brandame : "",
      warp_weft_blend: resp[i].warp_weft_blend != null ? resp[i].warp_weft_blend : "",
      warp_weft_c: resp[i].warp_weft_c != null ? resp[i].warp_weft_c : "",
      warp_weft_width: resp[i].warp_weft_width != null ? resp[i].warp_weft_width : "",
      product_details: resp[i].product_details != null || resp[i].product_details != undefined ? resp[i].product_details : "",
      yarn_type: resp[i].yarn_type != null && resp[i].yarn_type != undefined ? resp[i].yarn_type : "",
      status: resp[i].status != null && resp[i].status != undefined ? resp[i].status : "",
      other_claimed_composition_text1: resp[i].other_claimed_composition_text1 != null && resp[i].other_claimed_composition_text1 != undefined ? resp[i].other_claimed_composition_text1 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      claimed_composition1: resp[i].claimed_composition1 != null && resp[i].claimed_composition1 != undefined ? resp[i].claimed_composition1 : "",
      claimed_composition_text2: resp[i].claimed_composition_text2 != null && resp[i].claimed_composition_text2 != undefined ? resp[i].claimed_composition_text2 : "",
      other_claimed_composition_text2: resp[i].other_claimed_composition_text2 != null && resp[i].other_claimed_composition_text2 != undefined ? resp[i].other_claimed_composition_text2 : "",
      claimed_composition2: resp[i].claimed_composition2 != null && resp[i].claimed_composition2 != undefined ? resp[i].claimed_composition2 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition3: resp[i].claimed_composition3 != null && resp[i].claimed_composition3 != undefined ? resp[i].claimed_composition3 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition_text4: resp[i].claimed_composition_text4 != null && resp[i].claimed_composition_text4 != undefined ? resp[i].claimed_composition_text4 : "",
      other_claimed_composition_text4: resp[i].other_claimed_composition_text4 != null && resp[i].other_claimed_composition_text4 != undefined ? resp[i].other_claimed_composition_text4 : "",
      claimed_composition4: resp[i].claimed_composition4 != null && resp[i].claimed_composition4 != undefined ? resp[i].claimed_composition4 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      // added the below 3 fields to fetch in excel report 
      product_classification: resp[i].product_classification != null ? resp[i].product_classification : "",
      finish_fabric_quantity: resp[i].finish_fabric_quantity != '' || resp[i].finish_fabric_quantity != null ? resp[i].finish_fabric_quantity : "",
      comments: resp[i].comments != null ? resp[i].comments : "",
      carpet_bottom_ground: resp[i].carpet_bottom_ground != null ? resp[i].carpet_bottom_ground : "",
      warp_weft_bottom_ground: resp[i].warp_weft_bottom_ground != null ? resp[i].warp_weft_bottom_ground : "",
      total_blend_composition_carpet_rugs: resp[i].total_blend_composition_carpet_rugs != null ? resp[i].total_blend_composition_carpet_rugs : "",

    }
    resultArray.push(objValue)
  }
  const totalRecords = await tracerTestDAO.uspGetDownloadTrfVcpCount(values);
  return [totalRecords[0], resultArray];

  // const resp = await tracerTestDAO.uspGetDownloadTrfVcp(values);
  // return [fetchTotalRecordCount, resp];

}

//Sevice to Download TRF
const downloadTrf = async (values) => {
  // let limitQuery = "";
  // // Calculating pagination parameters
  // let recordEndCount = values.pageNumber * values.pageSize;
  // let recordStartCount = recordEndCount - values.pageSize + 1;
  // limitQuery = await tracerTestDAO.recordPagination(values.pageSize, recordStartCount);
  //Adding Limit Query as a key to the value object
  // values.limitQuery = limitQuery;
  if (values.searchText == '')
    values.searchText = null;
  if (values.fromDate == '')
    values.fromDate = null;
  if (values.toDate == '')
    values.toDate = null;
  if (values.status == '')
    values.status = null;
  if (values.birlaList == '')
    values.birlaList = null;
  if (values.blendPercent == 0)
    values.blendPercent = '';
  if (values.labLocation == '')
    values.labLocation = null;

  // Getting Download Data for TRF
  var resp = await tracerTestDAO.downloadTrf(values);
  const resultArray = []
  for (let i = 0; i < resp.length; i++) {
    let reject_reason_text = resp[i].reject_reason_text != null ? resp[i].reject_reason_text.split(",") : ""
    const objValue = {
      sno: resp[i].sno != null ? resp[i].sno : '',
      courier_id: resp[i].courier_id != null ? resp[i].courier_id : '',
      invoice_number: resp[i].invoice_number != null ? resp[i].invoice_number : " ",
      company_name: resp[i].company_name != null ? resp[i].company_name : "",
      birla_fibre: resp[i].birla_fibre != null ? resp[i].birla_fibre : "",
      reference_courier_id: resp[i].reference_courier_id ? (resp[i].reference_courier_id === "Others" ? `Others - ${resp[i].other_courier_name || ''}` : resp[i].reference_courier_id) + (resp[i].waybill_number ? ` & ${resp[i].waybill_number}` : '') : '',
      other_courier_name: resp[i].other_courier_name != null ? resp[i].other_courier_name : "",
      waybill_number: resp[i].waybill_number != null ? resp[i].waybill_number : "",
      applicant_company_name: resp[i].applicant_company_name != null ? resp[i].applicant_company_name : "",
      company_address: resp[i].company_address != null ? resp[i].company_address : "",
      country: resp[i].country != null ? resp[i].country : "",
      sample_batch_no: resp[i].sample_batch_no != null ? resp[i].sample_batch_no : "",
      brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""),
      garmenter: resp[i].garmenter != "Others" ? resp[i].garmenter : ((resp[i].other_garmentname != "null") ? resp[i].garmenter + " - " + resp[i].other_garmentname : resp[i].garmenter + ""),
      // brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""),
      shortlist_date: resp[i].shortlist_date != null ? resp[i].shortlist_date : "",
      fabric_order_number: resp[i].fabric_order_number,
      finished_fabric_manufacturer: resp[i].finished_fabric_manufacturer != "Others" ? resp[i].finished_fabric_manufacturer : ((resp[i].other_ffmname != "null") ? resp[i].finished_fabric_manufacturer + " - " + resp[i].other_ffmname : resp[i].finished_fabric_manufacturer + ""),
      greige_fabric_manufacturer: resp[i].greige_fabric_manufacturer != "Others" ? resp[i].greige_fabric_manufacturer : ((resp[i].other_gfmname != "null") ? resp[i].greige_fabric_manufacturer + " - " + resp[i].other_gfmname : resp[i].greige_fabric_manufacturer + ""),
      spinner: resp[i].spinner != "Others" ? resp[i].spinner : ((resp[i].other_spinnername != "null") ? resp[i].spinner + " - " + resp[i].other_spinnername : resp[i].spinner + ""),
      claimed_composition: resp[i].claimed_composition != null ? resp[i].claimed_composition : "",
      // warp_weft: resp[i].warp_weft != null ? resp[i].warp_weft : "",
      warp_weft: resp[i].product_type_name === "Carpet/ Rugs"
        ? `Upper Pile: ${resp[i].warp_weft || "N/A"} | Bottom Ground: ${resp[i].warp_weft_bottom_ground || "N/A"}`
        : resp[i].warp_weft || "",
      fabric_gsm: resp[i].fabric_gsm != null ? resp[i].fabric_gsm : "",
      test_reference_number: resp[i].test_reference_number != null ? resp[i].test_reference_number : "",
      product_type_name: resp[i].product_type_name != null ? resp[i].product_type_name : "",
      tracer_region: resp[i].tracer_region != null ? resp[i].tracer_region : "",
      created_date: resp[i].created_date != null ? resp[i].created_date : "",
      modified_date: resp[i].modified_date != null ? resp[i].modified_date : "",
      from_date: resp[i].from_date != '' || resp[i].from_date != null ? resp[i].from_date : "",
      production_date: resp[i].production_date != null ? resp[i].production_date : "",
      tested_date: resp[i].tested_date != null ? resp[i].tested_date : "",
      tested_by: resp[i].tested_by != null ? resp[i].tested_by : "",
      notify_users_email: resp[i].notify_users_email != null ? resp[i].notify_users_email : "",
      reject_reason_text1: (reject_reason_text) ? reject_reason_text[0] : "",
      reject_reason_text2: (reject_reason_text) ? reject_reason_text[1] : "",
      reject_reason_text3: (reject_reason_text) ? reject_reason_text[2] : "",
      reject_remark: resp[i].reject_remark != null ? resp[i].reject_remark : "",
      not_verified_reason_text: resp[i].not_verified_reason_text != null ? resp[i].not_verified_reason_text : "",
      cancelled_trf_reason_text: resp[i].cancelled_trf_reason_text != null ? resp[i].cancelled_trf_reason_text : "",
      sanitized_brandame: resp[i].sanitized_brandame != null ? resp[i].sanitized_brandame : "",
      warp_weft_blend: resp[i].warp_weft_blend != null ? resp[i].warp_weft_blend : "",
      warp_weft_c: resp[i].warp_weft_c != null ? resp[i].warp_weft_c : "",
      warp_weft_width: resp[i].warp_weft_width != null ? resp[i].warp_weft_width : "",
      product_details: resp[i].product_details != null || resp[i].product_details != undefined ? resp[i].product_details : "",
      yarn_type: resp[i].yarn_type != null && resp[i].yarn_type != undefined ? resp[i].yarn_type : "",
      status: resp[i].status != null && resp[i].status != undefined ? resp[i].status : "",
      other_claimed_composition_text1: resp[i].other_claimed_composition_text1 != null && resp[i].other_claimed_composition_text1 != undefined ? resp[i].other_claimed_composition_text1 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      claimed_composition1: resp[i].claimed_composition1 != null && resp[i].claimed_composition1 != undefined ? resp[i].claimed_composition1 : "",
      claimed_composition_text2: resp[i].claimed_composition_text2 != null && resp[i].claimed_composition_text2 != undefined ? resp[i].claimed_composition_text2 : "",
      other_claimed_composition_text2: resp[i].other_claimed_composition_text2 != null && resp[i].other_claimed_composition_text2 != undefined ? resp[i].other_claimed_composition_text2 : "",
      claimed_composition2: resp[i].claimed_composition2 != null && resp[i].claimed_composition2 != undefined ? resp[i].claimed_composition2 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition3: resp[i].claimed_composition3 != null && resp[i].claimed_composition3 != undefined ? resp[i].claimed_composition3 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition_text4: resp[i].claimed_composition_text4 != null && resp[i].claimed_composition_text4 != undefined ? resp[i].claimed_composition_text4 : "",
      other_claimed_composition_text4: resp[i].other_claimed_composition_text4 != null && resp[i].other_claimed_composition_text4 != undefined ? resp[i].other_claimed_composition_text4 : "",
      claimed_composition4: resp[i].claimed_composition4 != null && resp[i].claimed_composition4 != undefined ? resp[i].claimed_composition4 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      // added the below 3 fields to fetch in excel report
      product_classification: resp[i].product_classification != null ? resp[i].product_classification : "",
      finish_fabric_quantity: resp[i].finish_fabric_quantity != '' || resp[i].finish_fabric_quantity != null ? resp[i].finish_fabric_quantity : "",
      comments: resp[i].comments != null ? resp[i].comments : "",
      carpet_bottom_ground: resp[i].carpet_bottom_ground != null ? resp[i].carpet_bottom_ground : "",
      warp_weft_bottom_ground: resp[i].warp_weft_bottom_ground != null ? resp[i].warp_weft_bottom_ground : "",
      total_blend_composition_carpet_rugs: resp[i].total_blend_composition_carpet_rugs != null ? resp[i].total_blend_composition_carpet_rugs : "",
      revert_reason: resp[i].revert_reason != null ? resp[i].revert_reason : "",
      revert_date: resp[i].revert_date !=null ? resp[i].revert_date : "",
      is_dummy_applicant_trf: resp[i].is_dummy_applicant_trf !=null ? resp[i].is_dummy_applicant_trf : "",
    }
    resultArray.push(objValue)
  }
  // console.log("resultArray", resultArray)
  // Fetching Total Record Count
  const totalRecords = await tracerTestDAO.fetchRecordCountOfDownloadTrf(values);
  return [totalRecords[0], resultArray];
}

// To download TRF for brands
const downloadBrandTrf = async (values) => {
  var resp = await tracerTestDAO.downloadBrandTrf(values)
  if (values.searchText == '')
    values.searchText = null;
  if (values.fromDate == '')
    values.fromDate = null;
  if (values.toDate == '')
    values.toDate = null;
  if (values.trfStatus == '')
    values.trfStatus = null;
  if (values.birlaList == '')
    values.birlaList = null;

  // var resp = await tracerTestDAO.downloadTrf(values);
  const resultArray = []
  for (let i = 0; i < resp.length; i++) {
    let reject_reason_text = resp[i].reject_reason_text != null ? resp[i].reject_reason_text.split(",") : ""

    const objValue = {
      sno: resp[i].sno != null ? resp[i].sno : '',
      courier_id: resp[i].courier_id != null ? resp[i].courier_id : '',
      invoice_number: resp[i].invoice_number != null ? resp[i].invoice_number : " ",
      company_name: resp[i].company_name != null ? resp[i].company_name : "",
      birla_fibre: resp[i].birla_fibre != null ? resp[i].birla_fibre : "",
      reference_courier_id: resp[i].reference_courier_id != null ? resp[i].reference_courier_id : "",
      other_courier_name: resp[i].other_courier_name != null ? resp[i].other_courier_name : "",
      waybill_number: resp[i].waybill_number != null ? resp[i].waybill_number : "",
      applicant_company_name: resp[i].applicant_company_name != null ? resp[i].applicant_company_name : "",
      company_address: resp[i].company_address != null ? resp[i].company_address : "",
      country: resp[i].country != null ? resp[i].country : "",
      sample_batch_no: resp[i].sample_batch_no != null ? resp[i].sample_batch_no : "",
      brand_name: resp[i].brand_name != "Others" ? resp[i].brand_name : ((resp[i].other_brandname != "null") ? resp[i].brand_name + " - " + resp[i].other_brandname : resp[i].brand_name + ""),
      garmenter: resp[i].garmenter != "Others" ? resp[i].garmenter : ((resp[i].other_garmentname != "null") ? resp[i].garmenter + " - " + resp[i].other_garmentname : resp[i].garmenter + ""),
      finished_fabric_manufacturer: resp[i].finished_fabric_manufacturer != "Others" ? resp[i].finished_fabric_manufacturer : ((resp[i].other_ffmname != "null") ? resp[i].finished_fabric_manufacturer + " - " + resp[i].other_ffmname : resp[i].finished_fabric_manufacturer + ""),
      // fabric_order_number: resp[i].fabric_order_number != "Others" ? resp[i].fabric_order_number : ((resp[i].other_ffmname != "null") ? resp[i].fabric_order_number + " - " + resp[i].other_ffmname : resp[i].fabric_order_number + ""),
      fabric_order_number: resp[i].fabric_order_number,
      greige_fabric_manufacturer: resp[i].greige_fabric_manufacturer != "Others" ? resp[i].greige_fabric_manufacturer : ((resp[i].other_gfmname != "null") ? resp[i].greige_fabric_manufacturer + " - " + resp[i].other_gfmname : resp[i].greige_fabric_manufacturer + ""),
      spinner: resp[i].spinner != "Others" ? resp[i].spinner : ((resp[i].other_spinnername != "null") ? resp[i].spinner + " - " + resp[i].other_spinnername : resp[i].spinner + ""),
      claimed_composition: resp[i].claimed_composition != null ? resp[i].claimed_composition : "",
      // warp_weft: resp[i].warp_weft != null ? resp[i].warp_weft : "",
      warp_weft: resp[i].product_type_name === "Carpet/ Rugs"
        ? `Upper Pile: ${resp[i].warp_weft || "N/A"} | Bottom Ground: ${resp[i].warp_weft_bottom_ground || "N/A"}`
        : resp[i].warp_weft || "",
      sanitized_brandame: resp[i].sanitized_brandame != null ? resp[i].sanitized_brandame : '',
      fabric_gsm: resp[i].fabric_gsm != null ? resp[i].fabric_gsm : "",
      test_reference_number: resp[i].test_reference_number != null ? resp[i].test_reference_number : "",
      product_type_name: resp[i].product_type_name != null ? resp[i].product_type_name : "",
      tracer_region: resp[i].tracer_region != null ? resp[i].tracer_region : "",
      created_date: resp[i].created_date != null ? resp[i].created_date : "",
      modified_date: resp[i].modified_date != null ? resp[i].modified_date : "",
      from_date: resp[i].from_date != '' || resp[i].from_date != null ? resp[i].from_date : "",
      production_date: resp[i].production_date != null ? resp[i].production_date : "",
      tested_date: resp[i].tested_date != null ? resp[i].tested_date : "",
      notify_users_email: resp[i].notify_users_email != null ? resp[i].notify_users_email : "",
      reject_reason_text1: (reject_reason_text) ? reject_reason_text[0] : "",
      reject_reason_text2: (reject_reason_text) ? reject_reason_text[1] : "",
      reject_reason_text3: (reject_reason_text) ? reject_reason_text[2] : "",
      reject_remark: resp[i].reject_remark != null ? resp[i].reject_remark : "",
      not_verified_reason_text: resp[i].not_verified_reason_text != null ? resp[i].not_verified_reason_text : "",
      cancelled_trf_reason_text: resp[i].cancelled_trf_reason_text != null ? resp[i].cancelled_trf_reason_text : "",
      sanitized_brandame: resp[i].sanitized_brandame != null ? resp[i].sanitized_brandame : "",
      warp_weft_blend: resp[i].warp_weft_blend != null ? resp[i].warp_weft_blend : "",
      warp_weft_c: resp[i].warp_weft_c != null ? resp[i].warp_weft_c : "",
      warp_weft_width: resp[i].warp_weft_width != null ? resp[i].warp_weft_width : "",
      product_details: resp[i].product_details != null || resp[i].product_details != undefined ? resp[i].product_details : "",
      yarn_type: resp[i].yarn_type != null && resp[i].yarn_type != undefined ? resp[i].yarn_type : "",
      status: resp[i].status != null && resp[i].status != undefined ? resp[i].status : "",
      other_claimed_composition_text1: resp[i].other_claimed_composition_text1 != null && resp[i].other_claimed_composition_text1 != undefined ? resp[i].other_claimed_composition_text1 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      claimed_composition1: resp[i].claimed_composition1 != null && resp[i].claimed_composition1 != undefined ? resp[i].claimed_composition1 : "",
      claimed_composition_text2: resp[i].claimed_composition_text2 != null && resp[i].claimed_composition_text2 != undefined ? resp[i].claimed_composition_text2 : "",
      other_claimed_composition_text2: resp[i].other_claimed_composition_text2 != null && resp[i].other_claimed_composition_text2 != undefined ? resp[i].other_claimed_composition_text2 : "",
      claimed_composition2: resp[i].claimed_composition2 != null && resp[i].claimed_composition2 != undefined ? resp[i].claimed_composition2 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition3: resp[i].claimed_composition3 != null && resp[i].claimed_composition3 != undefined ? resp[i].claimed_composition3 : "",
      claimed_composition_text3: resp[i].claimed_composition_text3 != null && resp[i].claimed_composition_text3 != undefined ? resp[i].claimed_composition_text3 : "",
      other_claimed_composition_text3: resp[i].other_claimed_composition_text3 != null && resp[i].other_claimed_composition_text3 != undefined ? resp[i].other_claimed_composition_text3 : "",
      claimed_composition_text4: resp[i].claimed_composition_text4 != null && resp[i].claimed_composition_text4 != undefined ? resp[i].claimed_composition_text4 : "",
      other_claimed_composition_text4: resp[i].other_claimed_composition_text4 != null && resp[i].other_claimed_composition_text4 != undefined ? resp[i].other_claimed_composition_text4 : "",
      claimed_composition4: resp[i].claimed_composition4 != null && resp[i].claimed_composition4 != undefined ? resp[i].claimed_composition4 : "",
      claimed_composition_text1: resp[i].claimed_composition_text1 != null && resp[i].claimed_composition_text1 != undefined ? resp[i].claimed_composition_text1 : "",
      // added the below 3 fields to fetch in excel report
      product_classification: resp[i].product_classification != null ? resp[i].product_classification : "",
      finish_fabric_quantity: resp[i].finish_fabric_quantity != '' || resp[i].finish_fabric_quantity != null ? resp[i].finish_fabric_quantity : "",
      comments: resp[i].comments != null ? resp[i].comments : "",
      carpet_bottom_ground: resp[i].carpet_bottom_ground != null ? resp[i].carpet_bottom_ground : "",
      warp_weft_bottom_ground: resp[i].warp_weft_bottom_ground != null ? resp[i].warp_weft_bottom_ground : "",
      total_blend_composition_carpet_rugs: resp[i].total_blend_composition_carpet_rugs != null ? resp[i].total_blend_composition_carpet_rugs : "",
    }
    resultArray.push(objValue)
  }
  const totalRecords = await tracerTestDAO.downloadBrandTrfCount(values);
  return [totalRecords[0], resultArray];
}

//Service to get all Tracer TRF (Marketing and Lab Team)
const getAllTracerTRF = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  if (values.blendPercent == 0) {
    values.blendPercent = ''
  }
  let docData = []
  const allTracerTRFData = await tracerTestDAO.getAllTracerTRF(values);
  const inditex_brands = [
    'Brand India Ltd', 'Inditex - Zara', 'Inditex - Stradivarius',
    'Inditex - Bershka', 'Inditex - Pull & Bear', 'Inditex - Oysho',
    'Inditex - Massimo Dutti', 'Inditex - Lefties', 'Inditex - Zara Home',
    'Inditex - Tempe'
  ];
  
  const updatedRecords = await Promise.all(
    allTracerTRFData.map(async (record) => {
      const values = {}; 
      values.brandType = inditex_brands.includes(record.brand_name) ? "Inditex" : "Non-Inditex";
      values.birlaFibreId = record.birla_fibre_id;
      values.createdDate = record.created_date;
      values.modifiedDate = record.modified_date;
      const createdDate = new Date(record.created_date);
      const submittedDateInditexBrand = new Date(record.modified_date);
      const getMappingdata = await tracerTestDAO.getMapping(values);
      let plant_name = null;
      if (getMappingdata.length > 0) {
        const getMapping = getMappingdata[0];
        const startDate = new Date(getMapping.start_date);
        if (submittedDateInditexBrand >= startDate || createdDate >= startDate) {
          plant_name = getMapping.plant_name;
        }
      }
      return {
        ...record,
        plant_name
      };
    })
  );
  updatedRecords.forEach(async object => {
    var documentData1 = await tracerTestDAO.getdocumentByTracerId({ id: object.trf_id })
    // console.log("documentData1", documentData1, "object", object)
    object.documentData = documentData1[0];
    docData.push(object)

  });
  //console.log('DATA11',docData)
  const allTracerTRFCount = await tracerTestDAO.getRecordCountAllTracerTRF(values);
  return [updatedRecords, allTracerTRFCount];
};

//Service to get List of TRF and details by a company key Id (VCP Other than Brand)
const getTracerTRFListForNonBrand = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const trfListForNonBrand = await tracerTestDAO.getTracerTRFListForNonBrand(values);
  // added the below const to check if the brand is inditex or not
  const inditex_brands = [
    'Brand India Ltd', 'Inditex - Zara', 'Inditex - Stradivarius',
    'Inditex - Bershka', 'Inditex - Pull & Bear', 'Inditex - Oysho',
    'Inditex - Massimo Dutti', 'Inditex - Lefties', 'Inditex - Zara Home',
    'Inditex - Tempe'
  ];
  
  const updatedRecords = await Promise.all(
    trfListForNonBrand.map(async (record) => {
      const values = {}; 
      values.brandType = inditex_brands.includes(record.brand_name) ? "Inditex" : "Non-Inditex";
      values.birlaFibreId = record.birla_fibre_id;
      values.createdDate = record.created_date;
      values.modifiedDate = record.modified_date;
  
      const createdDate = new Date(record.created_date);
      const submittedDateInditexBrand = new Date(record.modified_date);
  
      const getMappingdata = await tracerTestDAO.getMapping(values);
      let plant_name = null;
      if (getMappingdata.length > 0) {
        const getMapping = getMappingdata[0];
        const startDate = new Date(getMapping.start_date);
        if (submittedDateInditexBrand >= startDate || createdDate >= startDate) {
          plant_name = getMapping.plant_name;
        }
      }
  
      return {
        ...record,
        plant_name
      };
    })
  );
  let docData = []

  updatedRecords.forEach(async object => {
    var documentData1 = await tracerTestDAO.getdocumentByTracerId({ id: object.trf_id })
    // console.log("documentData1", documentData1, "object", object)
    object.documentData = documentData1[0];
    docData.push(object)

  });
  const trfCountForNonBrand = await tracerTestDAO.getTracerTRFCountForNonBrand(values);
  return [updatedRecords, trfCountForNonBrand];
}

const getTracerTRFListForBrand = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const trfListForNonBrand = await tracerTestDAO.getTracerTRFListForBrand(values);
  const inditex_brands = [
    'Brand India Ltd', 'Inditex - Zara', 'Inditex - Stradivarius',
    'Inditex - Bershka', 'Inditex - Pull & Bear', 'Inditex - Oysho',
    'Inditex - Massimo Dutti', 'Inditex - Lefties', 'Inditex - Zara Home',
    'Inditex - Tempe'
  ];
  
  const updatedRecords = await Promise.all(
    trfListForNonBrand.map(async (record) => {
      const values = {};
      values.brandType = inditex_brands.includes(record.brand_name) ? "Inditex" : "Non-Inditex";
      values.birlaFibreId = record.birla_fibre_id;
      values.createdDate = record.created_date;
      values.modifiedDate = record.modified_date;
  
      const createdDate = new Date(record.created_date);
      const submittedDateInditexBrand = new Date(record.modified_date);
  
      const getMappingdata = await tracerTestDAO.getMapping(values);
      let plant_name = null;
      if (getMappingdata.length > 0) {
        const getMapping = getMappingdata[0];
        const startDate = new Date(getMapping.start_date);
        if (submittedDateInditexBrand >= startDate || createdDate >= startDate) {
          plant_name = getMapping.plant_name;
        }
      }
  
      return {
        ...record,
        plant_name
      };
    })
  );

  let docData = []

  updatedRecords.forEach(async object => {
    var documentData1 = await tracerTestDAO.getdocumentByTracerId({ id: object.trf_id })
    // console.log("documentData1", documentData1, "object", object)
    object.documentData = documentData1[0];
    docData.push(object)

  });
  const trfCountForNonBrand = await tracerTestDAO.downloadBrandTrfCount(values);
  return [updatedRecords, trfCountForNonBrand];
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
      other_brandname: values.other_brandname,
    });
  if (checkBrandNameExists > 0)// IF the brand Name Exists get it's Sanitized Brand Name
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedBrandName({
      brand_name: values.brand_name,
    });
  else if (checkOtherBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedOtherBrandName({
      other_brandname: values.other_brandname,
    });
  else if (values.brand_name == "Others" && values.other_brandname != "")
    updatedSanitizedBrandName = values.other_brandname;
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

  if ((values.brand_name === 'Walmart Global Sourcing India Pvt Ltd' || values.brand_name.toUpperCase().includes('WALMART') || values.other_brandname.toUpperCase().includes('WALMART')) && values.company_key_id === 318) {
    if (!values.notify_users_email) {
      values.notify_users_email = 'ajay.kushwah@adityabirla.com';
    } else {
      // values.notify_users_email = values.notify_users_email + ', ajay.kushwah@adityabirla.com';
      if (!values.notify_users_email.includes("ajay.kushwah@adityabirla.com")) {
        values.notify_users_email = values.notify_users_email + ', ajay.kushwah@adityabirla.com';
      }
    }
  }

  //call DAO to create TRF
  await tracerTestDAO.createTRF(values);
  // await tracerTestDAO.createTRFDocument({trf_id:values.trf_id,document_name:values.document_name,document_file_name:values.document_file_name,user_id:values.user_id});
  return values.trf_id;
}

//Service to create TRF Document based on trf_id with document_file_name and document_name
const createTRFDocument = async (values) => {
  console.log("values: ", values)
  await tracerTestDAO.createTRFDocument(values);
};

//Service to duplicate TRF based on trf_id
const duplicateTrf = async (values) => {
  // Getting a new refernce as it was creating duplicacy while duplicating TRF
  const referenceNo = await commonFunctions.getNewIdToInsert({ id_column_name: `reference_no`, table_name: `tracer_trf` });
  values.referenceNo = (referenceNo[0].max) + 1;
  await tracerTestDAO.duplicateTrf({ trf_id: values.trf_id , referenceNo:values.referenceNo });
  const trfId = await commonFunctions.getNewIdToInsert({ id_column_name: `trf_id`, table_name: `tracer_trf` });
  values.d_trf_id = (trfId[0].max);
  await tracerTestDAO.captureDuplicateTRF({ trf_id: values.trf_id, d_trf_id: values.d_trf_id })
  return values.d_trf_id;
};

/*---------------------------PUT SERVICES---------------------------*/

//Service to UPDATE a TRF details
const editTRF = async (values) => {
  //console.log('errorCheck',values)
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
      other_brandname: values.other_brandname,
    });
  if (checkBrandNameExists > 0)// IF the brand Name Exists get it's Sanitized Brand Name
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedBrandName({
      brand_name: values.brand_name,
    });
  else if (checkOtherBrandNameExists > 0)
    updatedSanitizedBrandName = await tracerTestDAO.getSanitizedOtherBrandName({
      other_brandname: values.other_brandname,
    });
  else if (values.brand_name == "Others" && values.other_brandname != "")
    updatedSanitizedBrandName = values.other_brandname;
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

  if ((values.brand_name === 'Walmart Global Sourcing India Pvt Ltd' || values.brand_name.toUpperCase().includes('WALMART') || values.other_brandname.toUpperCase().includes('WALMART')) && values.company_key_id === 318) {
    if (!values.notify_users_email) {
      values.notify_users_email = 'ajay.kushwah@adityabirla.com';
    } else {
      if (!values.notify_users_email.includes("ajay.kushwah@adityabirla.com")) {
        values.notify_users_email = values.notify_users_email + ', ajay.kushwah@adityabirla.com';
      }
    }

  }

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
  await tracerTestDAO.rejectTracerTRF({ trf_id: values.trf_id, modified_by: values.modified_by, reject_reason_text: values.reject_reason_text, reject_remark: values.reject_remark });
  const trfRejectEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id });
  return trfRejectEmailData;
};

//Service for Shortlist TRF (Done by Tracer Marketing Team)
const shortlistTracerTRF = async (values) => {
  await tracerTestDAO.shortlistTracerTRF(values);
  const trfShortlistEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id });
  return trfShortlistEmailData;
};

//Service for UnShortlist TRF (Done by Tracer Marketing Team)
const unshortlistTracerTRF = async (values) => {
  await tracerTestDAO.unshortlistTracerTRF({ trf_id: values.trf_id, modified_by: values.modified_by });
};

//Service for Submitting TRF (Done by VCP)
const submitTracerTRF = async (values) => {
 
  values.id = values.trf_id
  const resp = await tracerTestDAO.getTrfByTracerId(values);
  console.log('we here',values)
  values.birlaFibreId=resp[0].birla_fibre_id
  if(resp[0].is_submitted === 0) {
    const isBirlaFibreActive = await tracerTestDAO.checkIsBirlaFibreActive(values)
  
    if(isBirlaFibreActive == 0) {
  
      throw new APIError(httpStatus.CONFLICT, "The selected Birla Fibre name is currently inactive or deleted. Please update it with an active fibre name and resubmit the form.");
  
    }
  
  }

  await tracerTestDAO.submitTracerTRF({ trf_id: values.trf_id, courier_id: values.courier_id, modified_by: values.modified_by }); //calling submit TRF DAO
  
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id }); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
};

//Service for udating the reference courier Id of TRF (Done by VCP)
const upadteReferenceCourierId = async (values) => {
  return await tracerTestDAO.upadteReferenceCourierId({ reference_courier_id: values.reference_courier_id, other_courier_name: values.other_courier_name, waybill_number: values.waybill_number, modified_by: values.modified_by, trf_id: values.trf_id });
};

//Service for Marking TRF as Not Verified (Done by Lab Team)
const notVerifyTracerTRF = async (values) => {
  const tracerTRFRegion = await tracerTestDAO.getTracerTRFRegion({ trf_id: values.trf_id, company_key_id: values.company_key_id }); //get tracer Region
  const referenceNo = await tracerTestDAO.getTRFReferenceNumber({ trf_id: values.trf_id, company_key_id: values.company_key_id }); //get tracer Region
  let todaysDate = new Date(); //get today's date
  let todaysDateTemp = todaysDate.toISOString().split('T')
  const testReferenceNumber = `${tracerTRFRegion[0].tracer_region}/${todaysDateTemp[0].substring(8)}${todaysDateTemp[0].substring(5, 7)}${todaysDateTemp[0].substring(0, 4)}/${referenceNo[0].reference_no}`;
  values.test_reference_number = testReferenceNumber;
  await tracerTestDAO.notVerifyTracerTRF({ not_verified_reason_text: values.not_verified_reason_text, test_reference_number: values.test_reference_number, tested_by: values.tested_by, modified_by: values.modified_by, trf_id: values.trf_id, company_key_id: values.company_key_id });
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id }); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
}

//Service for Marking TRF as Cancelled (Done by VCP itself)
const cancelTRF = async (values) => {
  await tracerTestDAO.cancelTRF({ cancelled_trf_reason_text: values.cancelled_trf_reason_text, modified_by: values.modified_by, trf_id: values.trf_id, company_key_id: values.company_key_id });
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id }); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
}

//Service for Marking TRF as Acknowledged (Done by Lab Team)
const acknowledgeTracerTRF = async (values) => {
  await tracerTestDAO.acknowledgeTracerTRF({ comments: values.comments, trfId: values.trf_id });
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id }); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
}

/*---------------------------DELETE SERVICES---------------------------*/

//Service to delete TRF based on trf_id
const deleteTRF = async (values) => {
  await tracerTestDAO.deleteTRF({ modified_by: values.modified_by, trf_id: values.trf_id });
};

//Service to delete Save as Draft TRF based on trf_id
const deleteSaveAsDraftTRF = async (values) => {
  await tracerTestDAO.deleteSaveAsDraftTRF({ modified_by: values.modified_by, trf_id: values.trf_id });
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
  // let nowDate = new Date();
  // let date = nowDate.getDate() + '' + (nowDate.getMonth() + 1) + '' + nowDate.getFullYear();
  // value.date = date
  const tracerTRFRegion = await tracerTestDAO.getTracerTRFRegion({ trf_id: value.trfId, company_key_id: value.companyKeyId }); //get tracer Region
  const referenceNo = await tracerTestDAO.getTRFReferenceNumber({ trf_id: value.trfId, company_key_id: value.companyKeyId }); //get tracer Region
  let todaysDate = new Date(); //get today's date
  let todaysDateTemp = todaysDate.toISOString().split('T')
  const courierId = await tracerTestDAO.getCourierIdByTrfId(value);
  value.courierId = courierId[0].courier_id
  await tracerTestDAO.updateVerifiedByTrfId(value)
  const isVerified = await tracerTestDAO.getIsVerified(value);
  value.isVerified = isVerified[0].count
  const isShortlisted = await tracerTestDAO.getIsShortlisted(value);
  value.isShortlisted = isShortlisted[0].count
  const tracerRegion = await tracerTestDAO.getTracerRegion(value)
  value.tracerRegion = tracerRegion[0].tracer_region
  // const referenceNo = await tracerTestDAO.getReferenceNO(value)
  // value.referenceNo = referenceNo[0].reference_no
  // const testReferenceNo = (value.tracerRegion + "/" + value.date + "/" + value.referenceNo);
  const testReferenceNumber = `${tracerTRFRegion[0].tracer_region}/${todaysDateTemp[0].substring(8)}${todaysDateTemp[0].substring(5, 7)}${todaysDateTemp[0].substring(0, 4)}/${referenceNo[0].reference_no}`;
  value.testReferenceNo = testReferenceNumber;
  // value.testReferenceNo = testReferenceNo
  await tracerTestDAO.updateTestReferenceNo(value)
  if (value.isVerified != value.isShortlisted) {
    await tracerTestDAO.updateShortlistedStatus(value)
  }
  console.log("courierId :", courierId, "isShortlisted : ", isShortlisted, "tracerRegion :", tracerRegion, "referenceNo", referenceNo)
};
//Service for Reverting the TRF
const revertTracerTRF = async (values) => {
   let todaysDate = new Date(); //get today's date
  let todaysDateTemp = todaysDate.toISOString().split('T')
  console.log("KHANS In service", values)
  await tracerTestDAO.revertTracerTRF({ revert_reason: values.revert_reason,previous_status:values.previous_status ,trf_id: values.trf_id, company_key_id: values.company_key_id });
  //const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({ trf_id: values.trf_id }); //get  Email Data requied after sbmitting of TRF
 // return trfSubmitEmailData;
 return true;
}

const getRmEmailByCompanyId = async (values) => {
  const resp = tracerTestDAO.getRmEmailByCompanyId(values);
  return resp;
}


// Service to the call the plant name
const getBirlaFibreList = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  if (values.search == '')
    values.search = null;
  const birlaFibre = await tracerTestDAO.getBirlaFibreList(values);
  const countbirlaFibre = await tracerTestDAO.getRecordCountBirlaFibreList(values)
  return [birlaFibre, countbirlaFibre];
}

// Service to the call the plant name
const getPlantName = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  if (values.search == '')
    values.search = null;
  const plantName = await tracerTestDAO.getPlantName(values);
  // const countplantName = await tracerTestDAO.getRecordCountPlantName(values)
  // console.log("IN SERVICE countplantName", countplantName)
   return plantName;
  //return plantName
}
// Service to the call the plant name
const getPlantNameCount = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  if (values.search == '')
    values.search = null;
  const countplantName = await tracerTestDAO.getRecordCountPlantName(values)
   return countplantName;
  //return plantName
}
// Service to the call the fibre plant name
const getFibrePlantName = async (values) => {
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  if (values.search == '')
    values.search = null;
    if (values.fromDate == '')
    values.fromDate = null;
  const fibrePlantName = await tracerTestDAO.getFibrePlantMapping(values);
  const countFibrePlantName = await tracerTestDAO.getRecordCountFibrePlantMapping(values)
  return [fibrePlantName, countFibrePlantName];
}

// Service to download the birla fibre list
const downloadBirlaFibreList = async (values) => {

  if (values.search == '')
    values.search = null;
    if (values.status == '')
    values.status = null;
  const fibrePlantName = await tracerTestDAO.downloadBirlaFibreList(values);
  const countFibrePlantName = await tracerTestDAO.downloadRecordCountBirlaFibreList(values)
  return [fibrePlantName, countFibrePlantName];
}
// Service to download the plant name list
const downloadPlantNameList = async (values) => {

  if (values.search == '')
    values.search = null;
    if (values.status == '')
    values.status = null;
  const plantName = await tracerTestDAO.downloadPlantName(values);
  const plantNameCount = await tracerTestDAO.downloadRecordCountBirlaFibreList(values)
  return [plantName, plantNameCount];
}
// Service to download the fibre plant mapping list
const downloadFibrePlantMappingList = async (values) => {

  if (values.search == '')
    values.search = null;
    if (values.status == '')
    values.status = null;
    if (values.fromDate == '')
    values.fromDate = null;
  const plantName = await tracerTestDAO.getFibrePlantMappingDownload(values);
  const plantNameCount = await tracerTestDAO.getFibrePlantMappingRecordCountDownload(values)
  return [plantName, plantNameCount];
}
// Service to add the birla fibre
const addBirlaFibre = async (values)=>{
  const checkDuplicateBirlaFibre = await tracerTestDAO.checkBirlaFibreName(values)
  if(checkDuplicateBirlaFibre){
    throw new APIError(httpStatus.CONFLICT, "Birla Fibre name already Exists");
  }
  const addBirlaFibre = await tracerTestDAO.addBirlaFibre(values);
  return addBirlaFibre
}
// Service to add the plant name
const addPlantName = async (values)=>{
  const checkDuplicateBirlaFibre = await tracerTestDAO.checkPlanteName(values)
  if(checkDuplicateBirlaFibre){
    throw new APIError(httpStatus.CONFLICT, "Plant name already Exists");
  }
  const addPlantName =await tracerTestDAO.addPlantName(values);
  return addPlantName
}
// service to add the fibre plant mapping
const addFibrePlantMapping = async (values)=>{
  const checkDuplicateFibrePlant = await tracerTestDAO.checkFibrePlantMappingExists(values)
  if(checkDuplicateFibrePlant[0].count>0){
    throw new APIError(httpStatus.CONFLICT, "Mapping Already Exists");
  }
  const addPlantName = await tracerTestDAO.addFibrePlantMapping(values);
  return addPlantName
}
// service to revert the birla Fibre status
const birlaFibreStatus = async (values)=>{
  const birlaFibre = await tracerTestDAO.birlaFibreStatus(values);
  return birlaFibre
}
// service to revert the plant name status
const plantNameStatus = async (values)=>{
  const birlaFibre = await tracerTestDAO.plantNameStatus(values);
  return birlaFibre
}
// service to revert the fibre plant status
const fibrePlantStatus = async (values)=>{
  const birlaFibre = await tracerTestDAO.plantFibreStatus(values);
  return birlaFibre
}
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
  deleteSaveAsDraftTRF,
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
  downloadBrandTrf,
  getTracerTRFListForBrand,
  duplicateTrf,
  acknowledgeTracerTRF,
  getPlantName,
  getFibrePlantName,
  getBirlaFibreList,
  addBirlaFibre,
  downloadBirlaFibreList,
  getPlantNameCount,
  downloadPlantNameList,
  addPlantName,
  birlaFibreStatus,
  plantNameStatus,
  downloadFibrePlantMappingList,
  addFibrePlantMapping,
  fibrePlantStatus,
  revertTracerTRF,
  cancelTRF
}
