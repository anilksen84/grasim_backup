const commonErrorMessage = {

    "internalServerError": "Internal Server Error",
    "validationError": "Validation error",
}
const usersErrorMessage = {
    success: {
        "EMAILFORMATORERROR": "Email is required with a valid format"
    },
    error: {
        "internalServerError": "Internal Server Error",
        "validationError": "Validation error",
    }

}
const companyErrorMessage = {

    "internalServerError": "Internal Server Error",
    "validationError": "Validation error",
    "EMAILFORMATORERROR": "Email is required with a valid format"
}

const LoggerMessages = {
    infoMessages: {
        "entered": "Entered the Controller: ",
        "exited": "Exited the Controller: ",
    },
    errorMessages:{
        "validationError":"VALIDATION ERROR! message: ",
        "otherError":"ERROR! error:1, message: ",
    }
}

const lookupMessage = {
  success: {
    fetchedTracerRegions: "Fetched All Tracer Marketing Regions Successfully!",
  },
  error: {},
};

const tracerTestMessage = {
  success: {
    fetchedTRFRecords: "Fetched All the TRF Successfully!",
    createdTRFRecord: "Created the TRF and TRF Document Successfully!",
    createdTRFDoc: "Inserted the TRF Document Successfully!",
    editedTRFRecord: "Updated TRF Successfully!",
    deletedTRF: "Deleted the TRF Successfully!",
    fetchData: "Fetched TRF Data Successfully",
    rejectedTRFRecord: "Rejected the TRF Successfully!",
    shortlistedTRFRecord: "Shortlisted the TRF Successfully!",
    unshortlistedTRFRecord: "UnShortlisted the TRF Successfully!",
    submittedTRFRecord: "Submitted the TRF Successfully!",
    updateReferenceCourier: "Updated Reference Courier Successfully",
    deletedTRF: "Deleted the TRF Successfully!",
    notVerifiedTRFRecord: "Marked TRF as Not Verified!",
    verifiedTRF: "TRF Verified Successfully"
  },
  error: {
    trfNotExists: "TRF Does Not Exist",
    trfDocExists: "TRF Document alreday Exist for this TRF with trfId: "
  },
};
const lookupsMessage = {
  success: {
    fetchData: "Fetched Data Successfully"
  }

}

const commonMessage = {
  noRecords: "No Records Found!",
};
export { usersErrorMessage, companyErrorMessage,LoggerMessages,tracerTestMessage,commonMessage, lookupsMessage}
