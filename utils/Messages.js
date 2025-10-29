const commonErrorMessage = { // need to use this only for message 'msg' thing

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
const orderErrorMessage = {
    success: {
        "userEmailId": "User Email Id's returned successfully",
        "orderId": "Returned order Id successfully",
        "orderUpdated": "Order updated successfully",
        "orderDeleted": "Order deleted successfully with id",
        "orderProductUpdated": "Order products updated successfully",
        "orderUnlinked": "Order unlinked successfully",
        "orderLinked": "Order linked successfully",
        "orderCancelled": "Order cancelled successfully",
        "orderPlaced": "Order placed successfully",
        "incomingOrders": "Returned incoming Orders successfully",
        "downloadIncomingOrders": "Incoming Orders downloaded successfully",
        "outgoingOrders": "Returned outgoing Orders successfully",
        "downloadOutgoingOrders": "Outgoing Orders downloaded successfully",
        "orderTrace": "Details returned successfully",
        "count": "New incoming orders count returned successfully",
        "getOrders": "Orders returned successfully",
        "orderReadUpdated": "Updated the read to 1 for this particular order",
        "notDuplicate": "Order no is not duplicate",
        "orderDetails": "Orders details extracted successfully"
    },
    error: {
        "invoiceExists": "Invoice number already exist",
        "productExists": "Product already exists with order number",
        "orderPOExists": "Purchase Order already exist!",
        "orderPOProductExists": "Product already exists with Purchase order!",

    }
}

const LoggerMessages = {
    infoMessages: {
        "entered": "Entered the Controller: ",
        "exited": "Exited the Controller: ",
    },
    errorMessages: {
        "validationError": "VALIDATION ERROR! message: ",
        "otherError": "ERROR! error:1, message: ",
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
        "dispatchTag": "Tag dispatched successfully",
        "declineTag": "Tag declined successfully",
        "UpdateSuccess": "updated successfully"
    },
    errorMessage: {}
}

const shipmentMessage = {
    success: {

    },
    error: {
        "productExist": "Product already exists.",
        "invoiceExist": "Invoice number already exists. Please use another Invoice number.",
        "productAlreadyDeleted": "Cannot delete the product as it is already shipped"
    }


}

const getAllstocksLotsforCompanymessages = {
    success: {
        fetchData: "Fetched All stocks Lots for Company "
    }
}

const getStocklotByidMessages = {
    success: {
        fetchData: "Fetched All stocks Lots by id "
    }
}

const getStocklotsMessages = {
    success: {
        fetchData: "Fetched stocks Lots"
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
        deleteSaveAsDraft: "Draft TRF Deleted Successfully!",
        notVerifiedTRFRecord: "Marked TRF as Not Verified!",
        cancelledTRFRecord: "Marked TRF as Cancelled!",
        verifiedTRF: "TRF Verified Successfully",
        duplicatedTRF: "TRF Duplicated Successfully!",
        trfAcknowledged: "TRF Acknowledged Successfully",
        AddBirlaFibre: "Birla Fibre Added Successfully",
        FetchedRecords: "Records Fetched Successfully"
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
const businessUnitMessage = {
    success: {
      businessUnitSuccess: "Fetched All Business Unit List Successfully!",
      fetchedBusinessUnitDetails: "Fetched Business Unit Details Successfully!",
      fetchedForestDocument: "Fetched All Forest Documents Details Successfully!"
    },
    error: {
      internalServerError: "Internal Server Error",
      validationError: "Validation Error!",
      EMAILFORMATORERROR: "Email is required with a valid format",
    },
  };

const commonMessage = {
    noRecords: "No Records Found!",
};
export { usersErrorMessage, companyErrorMessage, LoggerMessages, tracerTestMessage, commonMessage, lookupsMessage, orderErrorMessage, shipmentMessage, getStocklotsMessages, getStocklotByidMessages, getAllstocksLotsforCompanymessages, tagMessage, businessUnitMessage }
