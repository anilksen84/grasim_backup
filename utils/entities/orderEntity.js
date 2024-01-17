export class orderEntity {
order_id; 
order_number; 
order_company_key_id; 
supplier_company_key_id; 
order_date; 
order_expected_date; 
order_description; 
order_status;
is_order_placed; 
is_linked;
is_deleted;
asset_id; 
is_cancelled;
cancellation_date; 
cancellation_reason; 
is_fulfilled;
fulfilled_date; 
is_read;
created_date; 
created_by; 
modified_date; 
modified_by; 
is_fulfilled_enabled;
is_csv;

    constructor(data) {
        this.order_id = data.orderId; 
        this.order_number = data.orderNumber; 
        this.order_company_key_id = data.orderCompanyKeyId; 
        this.supplier_company_key_id = data.supplierCompanyKeyId; 
        this.order_date = data.orderDate; 
        this.order_expected_date = data.orderExpectedDate; 
        this.order_description = data.orderDescription; 
        this.order_status = data.orderStatus;
        this.is_order_placed = data.isOrderPlaced; 
        this.is_linked = data.isLinked;
        this.is_deleted = data.isDeleted;
        this.asset_id = data.assetId; 
        this.is_cancelled = data.isCancelled;
        this.cancellation_date = data.cancellationDate; 
        this.cancellation_reason = data.cancellationReason; 
        this.is_fulfilled = data.isFulfilled;
        this.fulfilled_date = data.fulfilledDate; 
        this.is_read = data.isRead;
        this.created_date = data.createdDate; 
        this.created_by = data.createdBy; 
        this.modified_date = data.modifiedDate; 
        this.modified_by = data.modifiedBy; 
        this.is_fulfilled_enabled = data.isFulfilledEnabled;
        this.is_csv = data.isCsv;      
    }
}