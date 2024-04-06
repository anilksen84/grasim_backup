import JoiBase from 'joi';
import JoiDate from "@joi/date"
const Joi = JoiBase.extend(JoiDate);

// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRF SERVICE
const validateForCreateTRF = Joi.object().keys({
  invoiceNumber: Joi.string().required(),
  birlaFibre: Joi.string().required(),
  companyAddress: Joi.string().allow("").default(null),
  productTypeId: Joi.number().required(),
  fabricOrderNumber: Joi.string().required(),
  brandName: Joi.string().required(),
  otherBrandName: Joi.string().allow("").default(""),
  sampleBatchNumber: Joi.string().allow("").default(""),
  garmenterName: Joi.string().required(),
  otherGarmenterName: Joi.string().allow("").default(""),
  finishedFabricManufacturerName: Joi.string().required(),
  otherFinishedFabricManufacturerName: Joi.string().allow("").default(""),
  greigeFabricManufacturerName: Joi.string().required(),
  otherGreigeFabricManufacturerName: Joi.string().allow("").default(""),
  spinnerName: Joi.string().required(),
  otherSpinnerName: Joi.string().allow("").default(""),
  claimedComposition: Joi.number().required(),
  warpWeft: Joi.string().required(),
  warpWeftBlend: Joi.number().required(),
  warpWeftConstruction: Joi.string().required(),
  warpWeftWidth: Joi.string().required(),
  fabricGsm: Joi.number().required(),
  // courierId: Joi.string().required(),
  companyKeyId: Joi.number().required(),
  tracerRegion: Joi.string().required(),
  productionDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  notifyUsersEmail: Joi.string().required(),
  claimedComposition1: Joi.string().allow("").default(""),
  claimedComposition2: Joi.string().allow("").default(""),
  claimedComposition3: Joi.string().allow("").default(""),
  claimedComposition4: Joi.string().allow("").default(""),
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
  userId: Joi.number().required().greater(0),
});

// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRFDocument SERVICE
const validateForCreateTRFDoc = Joi.object().keys({
  trfId: Joi.number().required().greater(0),
  documentName: Joi.string().required(), // allowing empty string to be passed
  documentFileName: Joi.string().required(),
  createdBy: Joi.number().required().greater(0),
});

// VALIDATOR FOR editTracerTest CONTROLLER FOR editTRF SERVICE
const validateForEditTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  invoiceNumber: Joi.string().required(),
  birlaFibre: Joi.string().required(),
  companyAddress: Joi.string().default(null),
  productTypeId: Joi.number().required(),
  fabricOrderNumber: Joi.string().required(),
  brandName: Joi.string().required(),
  otherBrandName: Joi.string().allow("").default(""),
  sampleBatchNumber: Joi.string().allow("").default(""),
  garmenterName: Joi.string().required(),
  otherGarmenterName: Joi.string().allow("").default(""),
  finishedFabricManufacturerName: Joi.string().required(),
  otherFinishedFabricManufacturerName: Joi.string().allow("").default(""),
  greigeFabricManufacturerName: Joi.string().required(),
  otherGreigeFabricManufacturerName: Joi.string().allow("").default(""),
  spinnerName: Joi.string().required(),
  otherSpinnerName: Joi.string().allow("").default(""),
  claimedComposition: Joi.number().required(),
  warpWeft: Joi.string().required(),
  warpWeftBlend: Joi.string().required(),
  warpWeftConstruction: Joi.string().required(),
  warpWeftWidth: Joi.string().required(),
  fabricGsm: Joi.number().required(),
  companyKeyId: Joi.number().required(),
  tracerRegion: Joi.string().required(),
  productionDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  notifyUsersEmail: Joi.string().required(),
  // claimedComposition1: Joi.alternatives().conditional('claimedComposition', { is: 100, then: Joi.number().allow("").default(""), otherwise: Joi.number().required() }),
  // Joi.string().allow("").default(""),
  // claimedComposition2: Joi.number().allow("").default(""),
  // claimedComposition3: Joi.number().allow("").default(""),
  // claimedComposition4: Joi.number().allow("").default(""),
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

// VALIDATOR FOR editTracerTest CONTROLLER FOR editTRFDocument SERVICE
const validateForEditTRFDoc = Joi.object().keys({
  trfId: Joi.number().required().greater(0),
  documentName: Joi.string().required(), // allowing empty string to be passed
  documentFileName: Joi.string().required(),
  modifiedBy: Joi.number().required().greater(0),
});

// VALIDATOR FOR deleteTracerTest CONTROLLER FOR deleteTRF SERVICE
const validateForUpdateDeleteTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  userId: Joi.number().required()
});

//VALIDATOR FOR tracerSubscribers, tracerMarketingEmails, rejectedLabUsersEmails, labUsersEmails SERVICES
const validateForSubscribersEmails = Joi.object().keys({
  id: Joi.string().required()
})

//VALIDATOR FOR downloadTrfInTaggingTeam, downloadTrf SERVICE
const validateForTrfInTaggingTeam = Joi.object().keys({
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(""),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(""),
  searchText: Joi.string().default("").allow(""),
  companyKeyId: Joi.number().required(),
  userId: Joi.number().required(),
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  status:Joi.string().default("").allow("")
})

//VALIDATOR FOR trfDocuments, trfByTracerId Service
const validateForTrfId = Joi.object().keys({
  id: Joi.number().required()
})


// VALIDATOR FOR trfByCourierId Service
const validateForTrfCourierId = Joi.object().keys({
  courierId: Joi.string().required()
})

// VALIDATOR FOR verifyTrf Service
const validateForTrfVerification = Joi.object().keys({
  trfId: Joi.number().required(),
  companyKeyId: Joi.number().required(),
  testedBy: Joi.string().required(),
  userId: Joi.number().required(),
})


// VALIDATOR FOR downloadTrfVcp Service
const validateForDownloadTrfVcp = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  fromDate: Joi.string().required(),
  toDate: Joi.string().required(),
  searchText: Joi.string().required()
})

// VALIDATOR FOR getTrfCourierIds Service
const validateForGetTrfCourierIds = Joi.object().keys({
  fromDate: Joi.string().required(),
  toDate: Joi.string().required(),
  searchText: Joi.string().required(),
  pageSize: Joi.number().required(),
  pageNo: Joi.number().required(),
  pCompanyId: Joi.number().required(),
  pUserId: Joi.number().required()
})
// VALIDATOR FOR getAllTracerTRF CONTROLLER FOR getAllTracerTRF SERVICE
const validateForGetAllTRF = Joi.object().keys({
  searchText: Joi.string().allow(''),
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  companyKeyId: Joi.number().required(),
  userId: Joi.number().required(),
  trfStatus: Joi.string().allow(''),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR rejectTracerTRF SERVICE
const validateForRejectTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  rejectReasonText: Joi.string().required(),
  rejectRemark: Joi.string().allow(""),
  userId: Joi.number().required(),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR upadteReferenceCourierId SERVICE
const validateForUpdateReferenceCourierId = Joi.object().keys({
  referenceCourierId: Joi.string().required(),
  trfId: Joi.number().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR getAllTracerTRF CONTROLLER FOR getTracerTRFListForNonBrand SERVICE
const validateForTRFListByCompanyKeyId = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  searchText: Joi.string().allow(''),
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  trfStatus: Joi.string().allow(''),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR notVerifyTracerTRF SERVICE
const validateForNotVerifyTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  companyKeyId:Joi.number().required(),
  notVerifiedReasonText: Joi.string().required(),
  testedBy: Joi.number().required(),
  userId: Joi.number().required(),
});

//
// VALIDATOR FOR deleteTracerTest CONTROLLER FOR deleteTRF SERVICE
const validateForDelteTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  userId: Joi.number().required()
});

const validateDownloadBrandTrf = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  searchText: Joi.string().allow(''),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
});

export default {
  validateForCreateTRF,
  validateForCreateTRFDoc,
  validateForEditTRF,
  validateForEditTRFDoc,
  validateForDelteTRF,
  validateForSubscribersEmails,
  validateForTrfInTaggingTeam,
  validateForTrfId,
  validateForTrfCourierId,
  validateForTrfVerification,
  validateForDownloadTrfVcp,
  validateForGetTrfCourierIds,
  validateForUpdateDeleteTRF,
  validateForGetAllTRF,
  validateForRejectTRF,
  validateForUpdateReferenceCourierId,
  validateForTRFListByCompanyKeyId,
  validateForNotVerifyTRF,
  validateDownloadBrandTrf,
};
