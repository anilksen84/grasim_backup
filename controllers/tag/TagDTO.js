import DispatchTagDTO from "./DispatchTagDTO.js";
import CompanyDTO from "../company/CompanyDTO.js";
// import OrderDTO from "../order/orderDTO.js";

class TagDTO {
    tagId 
    orderId  
    orderCompanyKeyId  
    brandCompanyKeyId  
    assetId 
    livaId  
    orderNumber 
    label 
    styleNo 
    color 
    remarks 
    fibre 
    garmentType 
    gst 
    address 
    pincode  
    contactNo 
    contactName 
    email 
    quantityRequested  
    tracerCertificateName 
    fptGptReportName 
    isApproved 
    isDeleted 
    isDispatched 
    isAcknowledged 
    isReceived 
    isCancelled 
    isShortClosed 
    cancellationReason 
    cancellationDate 
    shortClosedReason 
    shortClosedDate 
    createdDate 
    createdBy  
    modifiedDate 
    modifiedBy 
    //tagDispatchDetails = new DispatchTagDTO()
    company = new CompanyDTO()
    receiveDate
    dispatchId
    dispatchDate
    quantityDispatched
    totalDispatched
    dContactName
    dContactNo 
    tagStatus
    courierService
    documentName
    // dispatchTags = []  //TODO: TO CHECK AND ADD IF REQUIRED
}

export default TagDTO;