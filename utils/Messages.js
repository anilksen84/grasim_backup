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
const tracerTestMessage = {
  success: {
    createdTRFRecord: "Created TRF Successfully!",
    createdTRFDoc: "Inserted the TRF Document Successfully!",
    editedTRFRecord: "Updated TRF Successfully!",
    deletedTRF: "Deleted the TRF Successfully!",
    fetchData: "Fetched TRF Data Successfully"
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
