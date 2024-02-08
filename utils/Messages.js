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
        "userEmailId" : "User Email Id's returned successfully",
        "orderId" : "Returned order Id successfully",
        "orderUpdated" : "Order updated Successfully",
        "orderDeleted" : "Order Deleted Successfully with id",
        "orderProductUpdated" : "Order products updated Successfully",
        "orderTrace" : "Details returned successfully"
     
    },
    error: {

    }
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

const shipmentMessage = {
    success: {

    },
    error:{
        "productExist":"Product Already Exists!",
        "invoiceExist":"Invoice Already Exists!",
        "productAlreadyDeleted":"Cannot delete the product as it is already shipped"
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

const getStocklotsMessages={
    success: {
        fetchData: "Fetched stocks Lots"
    }
}
export { usersErrorMessage, companyErrorMessage, LoggerMessages, orderErrorMessage, shipmentMessage, getStocklotsMessages,getStocklotByidMessages, getAllstocksLotsforCompanymessages}
