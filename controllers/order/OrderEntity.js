class OrderEntity {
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
    }
    export default OrderEntity