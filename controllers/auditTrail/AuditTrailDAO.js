import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getCompanyId = async(results)=>{
    console.log("DAO results",results);
    const res =await sequelize.query(`SELECT company_id FROM vw_companies WHERE company_key_id=$companyKeyid;`,{
        bind: results,
        type:QueryTypes.SELECT
    });
 console.log(res);
    if (res.length>0){
        return res[0].company_id;
    }
    else{
        return 0 ;
    }

}

const getAuditDisplay = async(results)=>{
    console.log(results);
    const res = await sequelize.query(`SELECT * FROM audit_display_preference 
    WHERE company_key_id = $companyKeyid AND is_deleted=0`,{
    type: QueryTypes.SELECT,
    bind: results
});

return res;

}

const getTotalrecordCount = async(results)=>{
    console.log(results);
    const res = await sequelize.query(`SELECT COUNT(*)
                                    FROM orders
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
                                    WHERE
                                    order_company_key_id IN (SELECT company_key_id FROM vw_companies WHERE company_key_id=223
                                    UNION
                                    SELECT company_key_id FROM vw_companies WHERE parent_company_id=223)
                                    AND orders.is_deleted = 0

                                            AND (
                                                $searchText::varchar IS NULL 
                                                OR orders.order_number LIKE CONCAT('%', $searchText::varchar, '%')
                                                
                                            )
                                            AND (
                                                $fromDate::DATE IS NULL
                                                OR (
                                                    orders.order_date >= CAST( $fromDate::DATE AS DATE)  
                                                    AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
                                                )
                                            )
                                            `,{

    type: QueryTypes.SELECT,
        bind: results
});
return res[0];
}

const getAuditListing = async(results)=>{
    const res = await sequelize.query(`SELECT orders.order_id, orders.order_number, orders.supplier_company_key_id as receiver_company_key_id,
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
                                        orders.is_fulfilled,orders.asset_id,
                                        orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
                                        orders.is_read

                                    FROM orders

                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   

                                    WHERE
                                    order_company_key_id IN (SELECT company_key_id FROM vw_companies WHERE company_key_id=223
                                    UNION
                                    SELECT company_key_id FROM vw_companies WHERE parent_company_id=223)
                                    AND orders.is_deleted = 0

                                            AND (
                                                $searchText::varchar IS NULL 
                                                OR orders.order_number LIKE CONCAT('%', $searchText::varchar, '%')
                                                
                                            )
                                            AND (
                                                $fromDate::DATE IS NULL
                                                OR (
                                                    orders.order_date >= CAST( $fromDate::DATE AS DATE)  
                                                    AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
                                                )
                                            )
                                            
                                            Order by orders.order_id DESC 
                                        LIMIT $pageSize - 1 OFFSET $recordStartCount ;`,{

        type: QueryTypes.SELECT,
            bind: results
    });
    return res[0];
}
export default {
    getAuditListing,
    getAuditDisplay,
    getTotalrecordCount,
    getCompanyId
}