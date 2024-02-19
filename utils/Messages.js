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
        "orderUpdated" : "Order updated successfully",
        "orderDeleted" : "Order deleted successfully with id",
        "orderProductUpdated" : "Order products updated successfully",
        "orderUnlinked": "Order unlinked successfully",
        "orderLinked": "Order linked successfully",
        "orderCancelled": "Order cancelled successfully",
        "orderPlaced": "Order placed successfully",
        "incomingOrders": "Returned incoming Orders successfully",
        "downloadIncomingOrders": "Incoming Orders downloaded successfully",
        "outgoingOrders": "Returned outgoing Orders successfully",
        "downloadOutgoingOrders": "Outgoing Orders downloaded successfully",
        "orderTrace" : "Details returned successfully",
        "count": "New incoming orders count returned successfully",
        "getOrders":  "Orders returned successfully",
        "orderReadUpdated": "Updated the read to 1 for this particular order",
        "notDuplicate": "Order no is not duplicate",
        "orderDetails":"Orders details extracted successfully"
    },
    error: {
        "invoiceExists":"Invoice number already exist",
        "productExists":"Product already exists with order number",
        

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
