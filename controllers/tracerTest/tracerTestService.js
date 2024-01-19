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

export default {
  checkExistTrf,
  checkExistsTrfDoc,
  createTRFDocument,
  editTRF,
  deleteTRF,
};
