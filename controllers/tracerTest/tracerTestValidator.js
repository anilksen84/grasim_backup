import JoiBase from 'joi';
import JoiDate from "@joi/date"
const Joi = JoiBase.extend(JoiDate);


// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRFDocument SERVICE
const validateForCreateTRFDoc = Joi.object().keys({
  trfId: Joi.number().required(),
  documentName: Joi.string().required(), // allowing empty string to be passed
  documentFileName: Joi.string().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRFDocument SERVICE
const validateForEditTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  invoiceNumber: Joi.string().required(),
  birlaFibre: Joi.string().required(),
  companyAddress: Joi.string(),
  productTypeId: Joi.number().required(),
  fabricOrderNumber: Joi.string().required(),
  brandName: Joi.string().required(),
  otherBrandName: Joi.string().allow("").default(""),
  sampleBatchNumber: Joi.string().allow("").default(""),
  garmenterName: Joi.string().required(),
  otherGarmenter: Joi.string().allow("").default(""),
  finishedFabricManufacturer: Joi.string().required(),
  otherFinishedFabricManufacturer: Joi.string().allow("").default(""),
  greigeFabricManufacturer: Joi.string().required(),
  otherGreigeFabricManufacturer: Joi.string().allow("").default(""),
  spinnerName: Joi.string().required(),
  otherSpinner: Joi.string().allow("").default(""),
  claimedComposition: Joi.string().required(),
  warpWeft: Joi.string().required(),
  warpWeftBlend: Joi.string().required(),
  warpWeftConstruction: Joi.string().required(),
  warpWeftWidth: Joi.string().required(),
  fabricGsm: Joi.number().required(),
  companyKeyId: Joi.number().required(),
  tracerRegion: Joi.string().required(),
  productionDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  notifyUsersEmail: Joi.string().required(),
  claimedcomposition1: Joi.string().allow("").default(""),
  claimedcomposition2: Joi.string().allow("").default(""),
  claimedcomposition3: Joi.string().allow("").default(""),
  claimedcomposition4: Joi.string().allow("").default(""),
  claimedCompositionText1: Joi.string().allow("").default(""),
  claimedCompositionText2: Joi.string().allow("").default(""),
  claimedCompositionText3: Joi.string().allow("").default(""),
  claimedCompositionText4: Joi.string().allow("").default(""),
  otherClaimedCompositionText1: Joi.string().allow("").default(""),
  otherClaimedCompositionText2: Joi.string().allow("").default(""),
  otherClaimedCompositionText3: Joi.string().allow("").default(""),
  otherClaimedCompositionText4: Joi.string().allow("").default(""),
  productDetails: Joi.string().allow("").default(""), //check the use of this
  yarnType: Joi.string().allow("").default(""),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().required(), //check the use of this
  documentName: Joi.string().required(), // allowing empty string to be passed
  documentFileName: Joi.string().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR deleteTracerTest CONTROLLER FOR deleteTRF SERVICE
const validateForDelteTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  userId: Joi.number().required()
});

//VALIDATOR FOR tracerSubscribers, tracerMarketingEmails, rejectedLabUsersEmails, labUsersEmails SERVICES
const validateForSubscribersEmails = Joi.object().keys({
  id: Joi.string().required() 
})

//VALIDATOR FOR downloadTrfInTaggingTeam, downloadTrf SERVICE
 const validateForTrfInTaggingTeam = Joi.object().keys({
  fromDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  toDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  searchText: Joi.string().default("").allow(),
  pCompanyId: Joi.number().required(),
  pUserId: Joi.number().required(),
  pageSize:Joi.number().required(),
  pageNo: Joi.number().required()
 })

 //VALIDATOR FOR trfDocuments, trfByTracerId Service
 const validateForTrfId = Joi.object().keys({
  trfId : Joi.number().required()
 })

 //VALIDATOR FOR updateTracerReportNumber Service
 const validateForUpdateReportNumber = Joi.object().keys({
  trfId: Joi.number().required(),
  testReportNumber : Joi.number().required()
 })

 // VALIDATOR FOR trfByCourierId Service
 const validateForTrfCourierId = Joi.object().keys({
  courierId: Joi.string().required()
 })

// VALIDATOR FOR verifyTrf Service
const validateForTrfVerification = Joi.object().keys({
  trfId: Joi.number().required(),
  sampleNo: Joi.string().required(),
  referenceNo: Joi.number().required(),
  userId: Joi.number().required()
})

// VLIDATOR FOR updateTracerCertificateName Service
const validateForTracerCertificateName = Joi.object().keys({
  tagId:Joi.number().required(),
  tracerCertificateName: Joi.string().required()
})

// VALIDATOR FOR downloadTrfVcp Service
const validateForDownloadTrfVcp = Joi.object().keys({
  companyKeyId : Joi.number().required(),
  fromDate : Joi.string().required(),
  toDate : Joi.string().required(),
  searchText : Joi.string().required()
})

// VALIDATOR FOR getTrfCourierIds Service
const validateForGetTrfCourierIds = Joi.object().keys({
  fromDate : Joi.string().required(),
  toDate : Joi.string().required(),
  searchText : Joi.string().required(),
  pageSize : Joi.number().required(),
  pageNo : Joi.number().required(),
  pCompanyId : Joi.number().required(),
  pUserId : Joi.number().required()
})

export default {
  validateForCreateTRFDoc,
  validateForEditTRF,
  validateForDelteTRF,
  validateForSubscribersEmails,
  validateForTrfInTaggingTeam,
  validateForTrfId,
  validateForUpdateReportNumber,
  validateForTrfCourierId,
  validateForTrfVerification,
  validateForTracerCertificateName,
  validateForDownloadTrfVcp,
  validateForGetTrfCourierIds
};
