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

const tagMessage = {
    successMessage: {
        "success": "true",
        "tagAcknowledged": "Tag acknowledged successfully",
        "tagShortClosed": "Tag shortclosed successfully",
        "tagSaved": "Tag saved successfully",
        "getTagDispatchDetails": "Returned Tag dispatch details successfully",
        "createTagRequest": "Tag request created successfully",
        "dispatchTag": "Tag dispatched successfully"
    },
    errorMessage: {}
}

export { usersErrorMessage, companyErrorMessage, LoggerMessages, tagMessage}
