import tracerTestDAO from './tracerTestDAO.js';
import commonFunctions from '../../utils/commonFunctions.js';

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

//Service to get all Tracer TRF (Marketing and Lab Team)
const getAllTracerTRF = async (values) =>{
  const record_end_count = values.pageNumber * values.pageSize - 1; //to set record end index
  const record_start_count = record_end_count - values.pageSize + 1; //to set record start index
  values.recordStartCount = record_start_count;
  const allTracerTRFData = await tracerTestDAO.getAllTracerTRF(values);
  // console.log("allTracerTRFData",allTracerTRFData,"\nvalues: ",values)
  return allTracerTRFData;
};

//Service to get List of TRF and details by a company key Id (VCP Other than Brand)
const getTracerTRFListForNonBrand = async (values) => {
  const trfListForNonBrand = await tracerTestDAO.getTracerTRFListForNonBrand(values);
  return trfListForNonBrand;
}

/*---------------------------POST SERVICES---------------------------*/

//DAO to INSERT an new trf document
const createTRF = async (values) => {
  //Variable Decleration
  const trfId = await commonFunctions.getNewIdToInsert({id_column_name:`trf_id`,table_name:`tracer_trf`});
  const referenceNo = await commonFunctions.getNewIdToInsert({id_column_name:`reference_no`,table_name:`tracer_trf`});
  const companyName = await commonFunctions.getCompanyNameFromCompanyKeyId({company_key_id: values.company_key_id});
  var checkBrandNameExists = 0;
  var checkOtherBrandNameExists = 0;
  var updatedSanitizedBrandName = "";

  values.trf_id = (trfId[0].max)+ 1;
  values.reference_no = (referenceNo[0].max)+ 1;
  values.company_name = companyName[0].company_name;
  if (values.brand_name !== "Others")
    checkBrandNameExists = await tracerTestDAO.checkExistsBrandName({
      brand_name: values.brand_name,
    });
  // get count of
  else
    checkOtherBrandNameExists = await tracerTestDAO.checkExistsOtherBrandName({
      other_brand_name: values.other_brand_name,
    });
  if (checkBrandNameExists > 0)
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

  values.sanitized_brand_name = updatedSanitizedBrandName;
  console.log("\nValues",values,"\n")
  await tracerTestDAO.createTRF(values);
  console.log("\n ------------------ Excuted Create ------------------\n",values.trf_id);
  // await tracerTestDAO.createTRFDocument({trf_id:values.trf_id,document_name:values.document_name,document_file_name:values.document_file_name,user_id:values.user_id});
  return values.trf_id;
  
}

//Service to create TRF Document based on trf_id with document_file_name and document_name
const createTRFDocument = async (values) => {
  await tracerTestDAO.createTRFDocument(values);
};

/*---------------------------PUT SERVICES---------------------------*/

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
  else if (values.brandName == "Others" && values.otherBrandName != "")
    updatedSanitizedBrandName = values.otherBrandName;
  else if (values.brandName == "Nitro Clothing, Delhi")
    updatedSanitizedBrandName = "Nitro Clothing";
  else if (values.brandName == "John Lewis Partnership")
    updatedSanitizedBrandName = "John Lewis & Partners";
  else if (values.brandName == "'Otto International, Istanbul - SHEEGO")
    updatedSanitizedBrandName = "Otto International - SHEEGO";
  else if (values.brandName == "'O''Neill Europe B.V.")
    updatedSanitizedBrandName = "O''Neill - La Jolla Group";
  else if (values.brandName == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brandName == "Carrefour")
    updatedSanitizedBrandName = "Carrefour Global Sourcing Asia Ltd. (Hong Kong)";
  else if (values.brandName == "Braveheart International Ltd, T/A Aligne")
    updatedSanitizedBrandName = "Braveheart International";
  else if (values.brandName == "Carrefour Global Sourcing Asia Ltd. (Bangladesh)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brandName == "Carrefour Global Sourcing Asia Ltd. (Hong Kong)")
    updatedSanitizedBrandName = "Carrefour";
  else if (values.brandName == "Marks and Spencer (Sri Lanka)")
    updatedSanitizedBrandName = "M&S";
  else if (values.brandName == "KappAhl Far East Ltd. Shangahi Rep. office")
    updatedSanitizedBrandName = "KAPPAHL";
  else if (values.brandName == "Others - Unknown")
    updatedSanitizedBrandName = "Unknown";
  else
    updatedSanitizedBrandName = values.brandName;

  values.sanitizedBrandName = updatedSanitizedBrandName;
  await tracerTestDAO.editTRF(values);
  await tracerTestDAO.editTRFDocument({documentName:values.documentName,documentFileName:values.documentFileName,userId:values.userId,trfId:values.trfId});
};

/*---------------------------PATCH SERVICES---------------------------*/

//Service for Reject TRF (Done by Lab Team)
const rejectTracerTRF = async (values) => {
  await tracerTestDAO.rejectTracerTRF(values);
  const trfRejectEmailData = await tracerTestDAO.getTrfEmailData({trfId:values.trfId});
  return trfRejectEmailData;
};

//Service for Shortlist TRF (Done by Tracer Marketing Team)
const shortlistTracerTRF =  async (values) => {
  await tracerTestDAO.shortlistTracerTRF(values);
  const trfShortlistEmailData = await tracerTestDAO.getTrfEmailData({trfId:values.trfId});
  return trfShortlistEmailData;
};

//Service for UnShortlist TRF (Done by Tracer Marketing Team)
const unshortlistTracerTRF =  async (values) => {
  await tracerTestDAO.unshortlistTracerTRF(values);
};

//Service for Submitting TRF (Done by VCP)
const submitTracerTRF =  async (values) => {
  let todaysDate = new Date(); //get today's date
  let randomValue = (Math.floor(10000*Math.random())).toString(); //generating random value

  let courier_id = `${todaysDate.getDate()}${todaysDate.getMonth()+1}${todaysDate.getFullYear()}/${randomValue.padStart(4, "0000")}`; //creating a unique courier id of length 12 characters using current date and randmon numbers generator.
  
  const courierIdCount = await tracerTestDAO.checkExistsTRFCourierId({courierId:courier_id}) // check if the generated courier_id alreday exists.
  if(courierIdCount > 0) // If the generated courier_id alreday exists then generate a new one.
  {
    randomValue = (Math.floor(99999*Math.random())).toString(); //generating random value
    courier_id = `${todaysDate.getDate()}${todaysDate.getMonth()+1}${todaysDate.getFullYear()}/${randomValue.padStart(4, "0000")}`; //creating a unique courier id of length 12 characters using current date and randmon numbers generator.
  }

  values.courierId = courier_id; //appending courier Id to the varible list
  await tracerTestDAO.submitTracerTRF(values); //calling submit TRF DAO
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({trfId:values.trfId}); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
};

//Service for udating the reference courier Id of TRF (Done by VCP)
const upadteReferenceCourierId = async (values) => {
  await tracerTestDAO.upadteReferenceCourierId(values);
};

//Service for Marking TRF as Not Verified (Done by Lab Team)
const notVerifyTracerTRF =  async (values) => {
  const tracerTRFRegion =   await tracerTestDAO.getTracerTRFRegion({trfId:values.trfId,companyKeyId:values.companyKeyId}); //get tracer Region
  const referenceNo =   await tracerTestDAO.getTRFReferenceNumber({trfId:values.trfId,companyKeyId:values.companyKeyId}); //get tracer Region
  let todaysDate = new Date(); //get today's date
  let todaysDateTemp = todaysDate.toISOString().split('T')
  const testReferenceNumber = `${tracerTRFRegion[0].tracer_region}/${todaysDateTemp[0].substring(8)}${todaysDateTemp[0].substring(5,7)}${todaysDateTemp[0].substring(2,4)}/${referenceNo[0].reference_no}`;
  values.testReferenceNumber=testReferenceNumber;
  await tracerTestDAO.notVerifyTracerTRF(values);
  const trfSubmitEmailData = await tracerTestDAO.getTrfEmailData({trfId:values.trfId}); //get  Email Data requied after sbmitting of TRF
  return trfSubmitEmailData;
}

/*---------------------------DELETE SERVICES---------------------------*/

//Service to delete TRF based on trf_id
const deleteTRF = async (values) => {
  await tracerTestDAO.deleteTRF(values);
};

export default {
  checkExistTrf,
  checkExistsTrfDoc,
  getAllTracerTRF,
  getTracerTRFListForNonBrand,
  createTRF,
  createTRFDocument,
  editTRF,
  rejectTracerTRF,
  shortlistTracerTRF,
  unshortlistTracerTRF,
  submitTracerTRF,
  upadteReferenceCourierId,
  notVerifyTracerTRF,
  deleteTRF,
};
