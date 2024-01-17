//import { CompanyViewsDTO } from "./companyViewsDTO"

export class OrderDTO{
    orderId;	
    orderNumber;	
    orderCompanyKeyId;	
    supplierCompany = {}; 
    orderDate;	
    orderExpectedDate;	
    orderDescription;	
    orderStatus;	
    isOrderPlaced	
    isLinked	
    isDeleted	
    assetId	
    isCancelled	
    cancellationDate	
    cancellationReason	
    isFulfilled	
    fulfilledDate	
    isRead	
    createdDate	
    createdBy	
    modifiedDate	
    modifiedBy	
    isFulfilledEnabled	
    isCsv  

    constructor(data) {
      console.log("dataaaaaaaaaaaaaaaaaa",data)
        this.orderId = data.order_id;
        this.orderNumber = data.order_number;
        this.orderCompanyKeyId = data.order_company_key_id;
        this.supplierCompanyKeyId = data.supplier_company_key_id;
        this.orderDate = data.order_date;
        this.orderExpectedDate = data.order_expected_date;
        this.orderDescription = data.order_description;	
        this.orderStatus = data.order_status;	
        this.isOrderPlaced = data.is_order_placed;
        this.isLinked = data.is_linked;	
        this.isDeleted = data.is_deleted;	
        this.assetId = data.asset_id;	
        this.isCancelled = data.is_cancelled;	
        this.cancellationDate = data.cancellation_date;	
        this.cancellationReason = data.cancellation_reason;	
        this.isFulfilled = data.is_fulfilled;	
        this.fulfilledDate = data.fulfilled_date;	
        this.isRead = data.is_read;	
        this.createdDate = data.created_date;	
        this.createdBy = data.created_by;	
        this.modifiedDate = data.modified_date;	
        this.modifiedBy = data.modified_by;	
        this.isFulfilledEnabled = data.is_fulfilled_enabled;	
        this.isCsv = data.is_csv;
      
      }
}


