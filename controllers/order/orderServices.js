import sequelize from "../../config/config.js"

// this query is user for vieworder bu order_id
const vieworderServices = async (orderid) => {
    const data = await sequelize.query(`SELECT 	o.order_id,o.order_number,
			o.order_company_key_id,
            vwc.company_name as order_company_name,
			o.supplier_company_key_id,
            vwc1.company_name as supplier_company_name,
			o.order_date,
            o.order_expected_date,
			o.order_description,
			o.order_status,	
            o2.order_number as linked_order_number,
			o.asset_id,
			o.created_date,
			o.created_by,
            o.is_linked,
            o.cancellation_date,
			o.cancellation_reason
		
	FROM orders o
    
		INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.supplier_company_key_id
        
		LEFT OUTER JOIN order_linking ol on ol.order_id = o.order_id AND ol.is_deleted=0
		LEFT OUTER JOIN orders o2 on o2.order_id = ol.linked_order_id
		WHERE o.order_id = ${orderid} 
            AND o.is_deleted=0;`);
            return data[0];
}
// this query is called for getting incoming orders
const getincomingorderServices = async (companykey_id, from_date,to_date,search_text,db_param_text,page_size,page_number) => {
    var totalRecords = 0
    console.log(totalRecords)
    var limitQuery = "";
    var searchQuery = "";
    const recordEndCount = page_number * page_size; // SETTING END COUNT
    const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT

    limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

    if (search_text != '') {
        searchQuery = ` AND (vwc.company_name like '%${search_text}%'
                        OR orders.order_number '%${search_text}%'
						OR orders.order_description '%${search_text}%'
					)`
totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0 ${searchQuery} `)
totalRecords = totalRecords[0][0].count
} else {
totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`)

totalRecords = totalRecords[0][0].count
}
    const checkOrderExists1 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_key_id=companykey_id
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=companyid`);
    
    
    
    const checkOrderExists = await sequelize.query(`SELECT  orders.order_id,
    orders.order_number,
    orders.supplier_company_key_id as receiver_company_key_id,
    orders.order_company_key_id as sender_company_key_id,
    vwc.company_name as receiver_company_name,
    vwc1.company_name as sender_company_name,
    vwc1.parent_company_id as sender_parent_company_id,
    pc.company_name as sender_parent_company_name,
    orders.order_date, orders.order_expected_date, orders.order_description,
    orders.order_status,
     (CASE
        WHEN order_status = 'Fulfilled' THEN 'Completed'
        WHEN order_status = 'Cancelled' THEN 'Cancelled'
        WHEN (
                 SELECT COUNT(shipment_id) FROM shipment
                    WHERE asset_id = orders.asset_id                            
                        AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                )>0 THEN 'In Progress'   
        ELSE 'Not Linked'
     END) AS shipment_status,
    orders.is_order_placed,
    orders.is_linked, orders.is_deleted, orders.is_cancelled,
    orders.is_fulfilled,orders.asset_id,orders.is_fulfilled_enabled,
    orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
    is_read

FROM orders

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   

WHERE
order_company_key_id IN (SELECT company_key_id FROM t_ordercompanykeyids) ${searchQuery}
AND orders.is_deleted = 0 ${limitQuery};`)
    
}
export {
    getincomingorderServices, vieworderServices
};