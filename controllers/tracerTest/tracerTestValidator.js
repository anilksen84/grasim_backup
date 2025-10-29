import JoiBase from 'joi';
import JoiDate from "@joi/date"
const Joi = JoiBase.extend(JoiDate);

// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRF SERVICE
const validateForCreateTRF = Joi.object().keys({
  invoiceNumber: Joi.string().allow("").trim(),
  birlaFibre: Joi.string().allow("").trim(),
  companyAddress: Joi.string().allow("").default(null).trim(),
  productTypeId: Joi.alternatives().conditional('productTypeId',
  {
      is: '',
      then: Joi.any()
      .custom((value, helpers) => {
        if (value === "") {
          return 0;
        }
      }),
      otherwise: Joi.number().required()
  }
),
  fabricOrderNumber: Joi.string().allow("").trim(),
  brandName: Joi.string().allow("").trim(),
  otherBrandName: Joi.string().allow("").default("").trim(),
  sampleBatchNumber: Joi.string().allow("").default("").trim(),
  garmenterName: Joi.string().allow("").trim(),
  otherGarmenterName: Joi.string().allow("").default("").trim(),
  finishedFabricManufacturerName: Joi.string().allow("").trim(),
  otherFinishedFabricManufacturerName: Joi.string().allow("").default("").trim(),
  greigeFabricManufacturerName: Joi.string().allow("").trim(),
  otherGreigeFabricManufacturerName: Joi.string().allow("").default("").trim(),
  spinnerName: Joi.string().allow("").trim(),
  otherSpinnerName: Joi.string().allow("").default("").trim(),
  claimedComposition: Joi.number().default(0).allow(""),
  warpWeft: Joi.string().allow("").trim(),
  warpWeftBlend: Joi.string().allow("").trim(),
  warpWeftConstruction: Joi.string().allow("").trim(),
  warpWeftWidth: Joi.number().allow(""),
  fabricGsm: Joi.number().default(0).allow(""),
  // courierId: Joi.string().allow(""),
  companyKeyId: Joi.number().default(0).allow(""),
  tracerRegion: Joi.string().allow("").trim(),
  productionDate: Joi.date().format("YYYY-MM-DD").raw().allow(""),
  notifyUsersEmail: Joi.string().allow(""),
  claimedComposition1: Joi.number().default(0).allow("").default(""),
  claimedComposition2: Joi.number().default(0).allow("").default(""),
  claimedComposition3: Joi.number().default(0).allow("").default(""),
  claimedComposition4: Joi.number().default(0).allow("").default(""),
  claimedCompositionText1: Joi.string().allow("").default(""),
  claimedCompositionText2: Joi.string().allow("").default(""),
  claimedCompositionText3: Joi.string().allow("").default(""),
  claimedCompositionText4: Joi.string().allow("").default(""),
  otherClaimedCompositionText1: Joi.string().allow("").default(""),
  otherClaimedCompositionText2: Joi.string().allow("").default(""),
  otherClaimedCompositionText3: Joi.string().allow("").default(""),
  otherClaimedCompositionText4: Joi.string().allow("").default(""),
  productDetails: Joi.string().allow("").default("").trim(), //check the use of this
  yarnType: Joi.string().allow("").default(""),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(null), //check the use of this
  documentName: Joi.string().allow("").trim(), // allowing empty string to be passed
  documentFileName: Joi.string().allow("").trim(),
  saveAsDraft: Joi.number(),
  userId: Joi.number().greater(0),
  productClassification: Joi.string().allow("", null).default("").trim(),
  finishFabricQuantity: Joi.number().allow("", null).default(0),
  comments: Joi.string().allow("", null).default("").trim(),
  carpetBottomGround: Joi.string().allow("", null).default("").trim(),
  warpWeftBottomGround: Joi.string().allow("", null).default("").trim(),
  totalBlendCompositionCarpetRugs: Joi.string().allow("", null).default("").trim(),

});

// VALIDATOR FOR createTracerTest CONTROLLER FOR createTRFDocument SERVICE
const validateForCreateTRFDoc = Joi.object().keys({
  trfId: Joi.number().required().greater(0),
  documentName: Joi.string().allow("").trim(), // allowing empty string to be passed
  documentFileName: Joi.string().allow("").trim(),
  createdBy: Joi.number().required().greater(0),
});

// VALIDATOR FOR editTracerTest CONTROLLER FOR editTRF SERVICE
const validateForEditTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  invoiceNumber: Joi.string().allow("").trim(),
  birlaFibre: Joi.string().allow("").trim(),
  companyAddress: Joi.string().allow("").default("").trim(),
  productTypeId: Joi.alternatives().conditional('productTypeId',
  {
      is: '',
      then: Joi.any()
      .custom((value, helpers) => {
        if (value === "") {
          return 0;
        }
      }),
      otherwise: Joi.number().required()
  }
),
  fabricOrderNumber: Joi.string().allow("").trim(),
  brandName: Joi.string().allow("").trim(),
  otherBrandName: Joi.string().allow("").default("").trim(),
  sampleBatchNumber: Joi.string().allow("").default("").trim(),
  garmenterName: Joi.string().allow("").trim(),
  otherGarmenterName: Joi.string().allow("").default("").trim(),
  finishedFabricManufacturerName: Joi.string().allow("").trim(),
  otherFinishedFabricManufacturerName: Joi.string().allow("").default("").trim(),
  greigeFabricManufacturerName: Joi.string().allow("").trim(),
  otherGreigeFabricManufacturerName: Joi.string().allow("").default("").trim(),
  spinnerName: Joi.string().allow("").trim(),
  otherSpinnerName: Joi.string().allow("").default("").trim(),
  claimedComposition: Joi.number().allow(""),
  warpWeft: Joi.string().allow(""),
  warpWeftBlend: Joi.string().allow(""),
  warpWeftConstruction: Joi.string().allow(""),
  warpWeftWidth: Joi.number().allow(""),
  fabricGsm: Joi.number().allow(""),
  companyKeyId: Joi.number().allow(""),
  tracerRegion: Joi.string().allow(""),
  productionDate: Joi.date().format("YYYY-MM-DD").raw().required(),
  isRejected: Joi.string().allow("0", null, 0),
  isRejectReason: Joi.string().allow("0", null, 0),
  notifyUsersEmail: Joi.string().allow(""),
  claimedComposition1: Joi.number().default(0).allow("").default(""),
  claimedComposition2: Joi.number().default(0).allow("").default(""),
  claimedComposition3: Joi.number().default(0).allow("").default(""),
  claimedComposition4: Joi.number().default(0).allow("").default(""),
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
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(null), //check the use of this
  documentName: Joi.string().allow("").trim(), // allowing empty string to be passed
  documentFileName: Joi.string().allow("").trim(),
  saveAsDraft: Joi.number(),
  userId: Joi.number().required(),
  // added the 3 fields in validation 
  productClassification: Joi.string().allow("", null).default("").trim(),
  finishFabricQuantity: Joi.number().allow("", null).default(0),
  comments: Joi.string().allow("", null).default("").trim(),
  status: Joi.string().allow("", null).default("").trim(),
  carpetBottomGround: Joi.string().allow("", null).default("").trim(),
  warpWeftBottomGround: Joi.string().allow("", null).default("").trim(),
  totalBlendCompositionCarpetRugs: Joi.string().allow("", null).default("").trim(),
  plantName:Joi.string().allow("").default(""),
  status: Joi.string().allow("", null).default("").trim()
});

// VALIDATOR FOR editTracerTest CONTROLLER FOR editTRFDocument SERVICE
const validateForEditTRFDoc = Joi.object().keys({
  trfId: Joi.number().required().greater(0),
  documentName: Joi.string().allow("").trim(), // allowing empty string to be passed
  documentFileName: Joi.string().allow("").trim(),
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
  searchText: Joi.string().default("").allow("").trim() ,
  companyKeyId: Joi.number().required(),
  userId: Joi.number().required(),
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  status:Joi.string().default("").allow(""),
  birlaList: Joi.string().allow('').trim() ,
  blendPercent: Joi.number().allow('') ,
  labLocation:Joi.string().allow('').trim() ,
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
  testedBy: Joi.string().required().trim() ,
  userId: Joi.number().required(),
})


// VALIDATOR FOR downloadTrfVcp Service
const validateForDownloadTrfVcp = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  searchText: Joi.string().required().allow('').trim() ,
  trfStatus: Joi.string().allow('').trim() ,
  birlaList: Joi.string().allow('').trim() ,
})

// VALIDATOR FOR getTrfCourierIds Service
const validateForGetTrfCourierIds = Joi.object().keys({
  fromDate: Joi.string().required(),
  toDate: Joi.string().required(),
  searchText: Joi.string().required().trim() ,
  pageSize: Joi.number().required(),
  pageNo: Joi.number().required(),
  pCompanyId: Joi.number().required(),
  pUserId: Joi.number().required()
})
// VALIDATOR FOR getAllTracerTRF CONTROLLER FOR getAllTracerTRF SERVICE
const validateForGetAllTRF = Joi.object().keys({
  searchText: Joi.string().allow('').trim() ,
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  companyKeyId: Joi.number().required(),
  userId: Joi.number().required(),
  trfStatus: Joi.string().allow('').trim() ,
  birlaList: Joi.string().allow('').trim() ,
  blendPercent: Joi.number().allow(""),
  labLocation: Joi.string().allow('').trim() ,
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR rejectTracerTRF SERVICE
const validateForRejectTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  rejectReasonText: Joi.string().required().trim() ,
  rejectRemark: Joi.string().allow("").trim() ,
  userId: Joi.number().required(),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR upadteReferenceCourierId SERVICE
const validateForUpdateReferenceCourierId = Joi.object().keys({
  referenceCourierId: Joi.string().required().trim() ,
  otherCourierName: Joi.string().allow("").trim() ,
  waybillNumber: Joi.string().required().trim() ,
  trfId: Joi.number().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR getAllTracerTRF CONTROLLER FOR getTracerTRFListForNonBrand SERVICE
const validateForTRFListByCompanyKeyId = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  searchText: Joi.string().allow('').trim() ,
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  trfStatus: Joi.string().allow('').trim() ,
  birlaList: Joi.string().allow('').trim() ,
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR notVerifyTracerTRF SERVICE
const validateForNotVerifyTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  companyKeyId:Joi.number().required(),
  notVerifiedReasonText: Joi.string().required(),
  testedBy: Joi.number().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR cancelTRF SERVICE
const validatorForCancelTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  companyKeyId:Joi.number().required(),
  cancelledTrfReasonText: Joi.string().required(),
  userId: Joi.number().required(),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR REVERT TRF SERVICE
const validateForRevertTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  companyKeyId:Joi.number().required(),
  revertReason: Joi.string().required(),
  previousStatus: Joi.string().required(),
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
  searchText: Joi.string().allow('').trim() ,
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  toDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  trfStatus: Joi.string().allow(''),
  birlaList: Joi.string().allow(''),
});

// Validator for validating the keys, when the duplicate trf api is called
const validateForDuplicateTrf = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  userId: Joi.number().required(),
  trfId: Joi.number().required(),
  documentName: Joi.string().allow("").trim(),
  documentFileName: Joi.string().allow("").trim(),
});

// VALIDATOR FOR setTracerTestStatus CONTROLLER FOR ACKNOWLEDGING THE TRF
const validateForAcknowledgeTRF = Joi.object().keys({
  trfId: Joi.number().required(),
  comments: Joi.string().allow(''),
  userId: Joi.number().required()
});

// VALIDATOR FOR plant name CONTROLLER
const validateForGetThePlantName = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    search: Joi.string().allow('').trim() ,
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    status: Joi.string().allow(''),
});

// VALIDATOR FOR fibre plant CONTROLLER
const validateForGetTheFibrePlantName = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  search: Joi.string().allow('').trim() ,
  pageSize: Joi.number().required(),
  pageNumber: Joi.number().required(),
  fromDate: Joi.date().format("YYYY-MM-DD").raw().allow(''),
  status: Joi.string().allow(''),
});
// validator to ADD birla Fibre name
const validateForAddBirlaFibreName = Joi.object().keys({
  birlaFibre: Joi.string().required().trim(),
  type:Joi.string().required().trim(),
});

// validator to ADD plant name
const validateForAddPlantName = Joi.object().keys({
  plantName: Joi.string().required().trim(),
  type:Joi.string().required().trim(),
});

// validator to ADD Fibre plant name
const validateForAddFIBREPlantName = Joi.object().keys({
  plantName: Joi.number().required(),
  birlaFibre: Joi.number().required(),
  visibleTo:Joi.string().required().trim(),
  startDate: Joi.string().required(),
  type:Joi.string().required().trim(),
});


// VALIDATOR FOR to set the Birla Fibre status
const validateForBirlaFibreStatus = Joi.object().keys({
  birlaFibreId: Joi.number().required(),
  status: Joi.number().required(),
  userId: Joi.number().required(),
});
// VALIDATOR FOR to set the Plant name status
const validateForPlantNameStatus = Joi.object().keys({
  plantId: Joi.number().required(),
  status: Joi.number().required(),
  userId: Joi.number().required(),
});
// VALIDATOR FOR to set the Fibre Plant status
const validateForFibrePlantNameStatus = Joi.object().keys({
  id: Joi.number().required(),
  status: Joi.number().required(),
  userId: Joi.number().required(),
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
  validateForDuplicateTrf,
  validateForAcknowledgeTRF,
  validateForGetThePlantName,
  validateForGetTheFibrePlantName,
  validateForAddBirlaFibreName,
  validateForAddPlantName,
  validateForBirlaFibreStatus,
  validateForPlantNameStatus,
  validateForAddFIBREPlantName,
  validateForRevertTRF,
  validateForFibrePlantNameStatus,
  validatorForCancelTRF
};
