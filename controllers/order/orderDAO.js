import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getOrderEmailUsers = async (value) => {
    return await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
        else email
    end) as email
FROM users WHERE company_key_id IN 
    (SELECT order_company_key_id FROM orders WHERE order_id=$orderId)  and is_deleted =0 and is_active= 1  and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com')
UNION
SELECT 
    (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
        else email
    end) as email    
FROM users WHERE company_key_id IN 
    (SELECT supplier_company_key_id FROM orders WHERE order_id=$orderId)   and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com');
    `, {
        bind: value,
        type: QueryTypes.SELECT
    }
    );
}

const checkOrderExists = async (order_number, order_companykeyid, table_name, column_name1, column_name2) => {
    const value = { order_number, order_companykeyid, table_name, column_name1, column_name2 };
    console.log("value",value);
    return await sequelize.query(`SELECT COUNT(*) FROM ${table_name}
    WHERE 	${column_name1} = $order_number
            AND ${column_name2} = $order_companykeyid
            AND is_deleted = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const checkIsOrderExists = async (order_number, order_companykeyid, table_name, column_name1, column_name2) => {
    const value = { order_number, order_companykeyid, table_name, column_name1, column_name2 };
    console.log("value",value);
    return await sequelize.query(`SELECT COUNT(*) FROM ${table_name}
    WHERE 	${column_name1} = $order_number
            AND ${column_name2} = $order_companykeyid
            AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const checkOrderPlaced = async (value) => {
    return await sequelize.query(`SELECT is_order_placed FROM orders 
    WHERE 	order_number = $order_number
           AND order_company_key_id = $order_companykeyid
           AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const getOrderIdByOrderNumber = async (value) => {
    console.log("value",value)
    return await sequelize.query(`SELECT order_id FROM orders
    WHERE 	order_number = $order_number
    AND order_company_key_id = $order_companykeyid
    AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const updateOrder = async (value) => {
        await sequelize.query(` UPDATE orders
    SET
            order_number = $orderNumber,
            order_company_key_id = $orderCompanyKeyId,
            supplier_company_key_id = $supplierCompanyKeyId,
            order_date = $orderDate,
            order_expected_date= $orderExpectedDate,
            order_description = $orderDescription,
            modified_date = now(),
            modified_by = $userId           
    WHERE   order_id = $orderId;
 `,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    
}

const unlinkOrder = async (value) => {
    await sequelize.query(`UPDATE order_linking 
   SET is_deleted = 1,
       modified_date = now(),
       modified_by = $userId
   WHERE 	order_id = $orderId
           AND order_company_key_id = $orderCompanyKeyId;
`, {
        bind: value,
        type: QueryTypes.UPDATE
    });
    // update column is_linked in table order
    await sequelize.query(`     
                UPDATE orders
                SET is_linked = 0,
                    asset_id = NULL,
                    modified_date = now(),
                    modified_by = $userId
                WHERE 	order_id = $orderId
                        AND order_company_key_id = $orderCompanyKeyId;
`, {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const deleteOrder = async(value) => {
        await sequelize.query(`UPDATE orders
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
        WHERE order_id = $orderId`, {
            bind: value,
            type: QueryTypes.UPDATE
        })
        
        await sequelize.query(`UPDATE order_product 
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
        WHERE order_id = $orderId`, {
            bind: value,
            type: QueryTypes.UPDATE
        })

        await sequelize.query(`UPDATE order_linking 
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
        WHERE order_id = $orderId`, 
        {
            bind: value,
            type: QueryTypes.UPDATE
        })
}

const deleteOrderProduct = async(value) => {
        await sequelize.query(`UPDATE order_product
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
    WHERE order_product_id = $orderProductId`, {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const checkIsGarmenter = async(value) => {
    return await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $companyKeyId AND cr.company_role_shortname = 'GM'`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const checkIsFlatknitterOrYarnDyeing = async(value) => {
    return await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $companyKeyId AND cr.company_role_shortname in ('FK','YD')`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const updateOrderProduct = async(value) => {
    await sequelize.query(`UPDATE order_product
        SET product_qty = $productQty,
            product_id = $productId,
            product_description = $productDescription,
            product_uom = $productUom,
            GLM = $pGLM,
            MPG = $pMPG,
            GPG = $pGPG,
            blend_percentage = $blendPercentage,
            modified_by = $userId,
            modified_date = now()
        WHERE order_product_id = $orderProductId`,
            {
                bind: value,
                type: QueryTypes.UPDATE
            }
        );
}

const getOrderLinkingId = async(value) => {
    return await sequelize.query(`
    SELECT order_linking_id FROM order_linking 
    WHERE order_id = $orderId 
    AND order_company_key_id = $orderCompanyKeyId
    LIMIT 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const updateOrderLinking = async(value) => {
    await sequelize.query(`UPDATE order_linking
    SET is_deleted = 0,
        linked_order_id = $linkedOrderId,
        linked_company_key_id = $linkedCompanyKeyId,
        modified_date = NOW(),
        modified_by = $userId
    WHERE order_linking_id = $orderLinkingId`,
            {
                bind: value,
                type: QueryTypes.UPDATE
            }
        );
}

const getAssetIdByLinkedId = async(value) => {
    const linkedOrderAsIdData = await sequelize.query(`
            SELECT asset_id FROM orders WHERE order_id = $linkedOrderId LIMIT 1
        `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return linkedOrderAsIdData[0]?.asset_id
}

const updateOrderForLinkOrder = async(value) => {
    await sequelize.query(`
            UPDATE orders
            SET is_linked = 1,
                asset_id = '${linkedOrderAssetId}',
                modified_date = NOW(),
                modified_by = ${userId}
            WHERE order_id = ${orderId}
        `,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}

const insertOrderLinking = async(value) => {
    await sequelize.query(`INSERT INTO order_linking (
        order_linking_id, order_id, order_company_key_id, linked_order_id, linked_company_key_id, created_by
    )
    VALUES (
        $orderLinkingId, $orderId, $orderCompanyKeyId, $linkedOrderId, $linkedCompanyKeyId, $userId
    )`,
            {
                bind: value,
                type: QueryTypes.INSERT
            }
        );
}

const getId = async(id, columnValue1, tableName, columnName1) => {
    const value = {id, columnValue1, tableName, columnName1}
    console.log("value",value);
    return await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

// const getAllRecords = async (value) => {
//     console.log("inside getAllRecords", value)
//     const totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
//         INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
//         INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
//         LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id where order_company_key_id = $companyKeyId and orders.is_deleted=0  `,
//         {
//             bind: value,
//             type: QueryTypes.SELECT
//         });
//         return totalRecords[0]?.count;
// }

const getTotalIncomingRecords = async (value) => {
    const totalRecords = await sequelize.query(
        `SELECT count(*) FROM orders
    
        INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
        left outer join order_linking ol on orders.order_id=ol.order_id AND ol.is_deleted=0
        left outer join orders o on o.order_id=ol.order_id
        
        WHERE 
            orders.supplier_company_key_id = ANY($orderCompanyKeyIds)
            AND orders.is_deleted = 0 `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
      );
    return totalRecords[0]?.count;
}

const getTotalOutgoingRecords = async (value) => {
    const totalRecords = await sequelize.query(
        `SELECT count(*) FROM orders
    
        INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
        
        WHERE 
            orders.order_company_key_id = ANY($orderCompanyKeyIds)
            AND orders.is_deleted = 0 `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
      );
    return totalRecords[0]?.count;
}

const getOrderCompanyKeyId = async(value) => {
    const orderCompanyKeyIdArray = await sequelize.query(
        `SELECT company_key_id FROM vw_companies WHERE company_key_id=$companyKeyId
        UNION
        SELECT company_key_id FROM vw_companies WHERE parent_company_id=$companyKeyId `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
      );
    //   const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
    return orderCompanyKeyIdArray;
}

const getIncomingOrders = async (value) => {
    // AND    //why are we using dbParamText? Below code not included in the API for now need to confirm with Anil sir
    // (		$dbParamText IS NULL 
    //     OR (
    //             order_stage = $dbParamText 
    //             AND (	chk_order_expecteddate IS NULL 
    //                     OR (orders.order_expected_date < now())
    //                 )
    //         )
    // )
    const result = await sequelize.query(
        ` SELECT orders.order_id, 
        orders.order_number, 
        ol.order_id as linked_order_id, o.order_number as linked_order_number,
        orders.supplier_company_key_id as receiver_company_key_id,
        orders.order_company_key_id as sender_company_key_id, 
        vwc.company_name as sender_company_name,      
        vwc.company_type_id as sender_company_type,
        vwc1.company_name as receiver_company_name,
        vwc1.parent_company_id as receiver_parent_company_id,
        pc.company_name as receiver_parent_company_name,
        orders.order_date, 
        orders.order_description,  
        orders.order_status,
        (CASE 
            WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
            WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
             WHEN (
                 SELECT COUNT(shipment_id) FROM shipment 
                     WHERE asset_id = orders.asset_id							
                             AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                     )>0 THEN 'In Progress'	
            ELSE 'Not Linked'
         END) AS order_stage,
        orders.is_order_placed,
        orders.is_linked, 
        orders.is_deleted, 
        orders.is_cancelled, 
        orders.asset_id,
        orders.created_date, 
        orders.created_by, 
        orders.modified_date, 
        orders.modified_by,
        orders.is_read,
        orders.order_expected_date
    
FROM orders

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
left outer join order_linking ol on orders.order_id=ol.order_id AND ol.is_deleted=0
left outer join orders o on o.order_id=ol.order_id

WHERE 
    orders.supplier_company_key_id = ANY($orderCompanyKeyIds)
    AND orders.is_deleted = 0 
    AND (orders.order_status != 'Open') 
    AND (	$searchText :: varchar is NULL 
            OR vwc.company_name like concat('%', $searchText :: varchar, '%')
            OR orders.order_number like concat('%', $searchText :: varchar, '%')
            OR orders.order_description like concat('%', $searchText :: varchar, '%')                
        )
            AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
                OR (orders.order_date >= CAST($fromDate AS DATE)  
        AND orders.order_date < (CAST($toDate AS DATE)+1))
        )

Order by orders.order_id DESC
LIMIT $pageSize OFFSET $recordStartCount`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
      );
    //   console.log("resultlen",result.length)
    return result;
}

const getOutgoingOrders = async (value) => {
    // AND    //why are we using dbParamText? Need to confirm with Anil sir about its functionality.
    const result = await sequelize.query(
        `SELECT *
        FROM (
            SELECT
                orders.order_id,
                orders.order_number,
                orders.supplier_company_key_id as receiver_company_key_id,
                orders.order_company_key_id as sender_company_key_id,
                vwc.company_name as receiver_company_name,
                vwc1.company_name as sender_company_name,
                vwc1.parent_company_id as sender_parent_company_id,
                pc.company_name as sender_parent_company_name,
                orders.order_date,
                orders.order_expected_date,
                orders.order_description,
                orders.order_status,
                (CASE
                    WHEN order_status = 'Fulfilled' THEN 'Completed'
                    WHEN order_status = 'Cancelled' THEN 'Cancelled'
                    WHEN (
                        SELECT COUNT(shipment_id)
                        FROM shipment
                        WHERE asset_id = orders.asset_id
                            AND is_shipped = 1 AND is_deleted = 0 AND is_cancelled = 0
                    ) > 0 THEN 'In Progress'
                    ELSE 'Not Linked'
                END) AS shipment_status,
                orders.is_order_placed,
                orders.is_linked,
                orders.is_deleted,
                orders.is_cancelled,
                orders.is_fulfilled,
                orders.asset_id,
                orders.is_fulfilled_enabled,
                orders.created_date,
                orders.created_by,
                orders.modified_date,
                orders.modified_by,
                is_read
            FROM orders
            INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
            INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
            LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
            WHERE
                orders.order_company_key_id = ANY($orderCompanyKeyIds)
                AND orders.is_deleted = 0
                AND (
                    $searchText::varchar = ''
                    OR vwc.company_name LIKE concat('%', $searchText::varchar, '%')
                    OR orders.order_number LIKE concat('%', $searchText::varchar, '%')
                    OR orders.order_description LIKE concat('%', $searchText::varchar, '%')
                )
                AND (
                    $fromDate::VARCHAR = '' OR $toDate::VARCHAR = ''
                    OR (
                        orders.order_date >= CAST($fromDate AS DATE)
                        AND orders.order_date < (CAST($toDate AS DATE) + 1)
                    )
                )
        ) AS subquery
        WHERE
            $dbParamText::VARCHAR = '' OR shipment_status = $dbParamText
        ORDER BY subquery.order_id DESC
        LIMIT $pageSize OFFSET $recordStartCount;
        `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
      );
    //   console.log("resultlen",result.length)
    return result;
}

const cancelOrder = async (value) => {
    await sequelize.query(`UPDATE orders
        SET is_cancelled = 1,
        order_status = 'Cancelled',
        cancellation_date = now(),
        cancellation_reason = $cancelReason,
        modified_by = $userId,
        modified_date = now()
        
    WHERE order_id = $orderId;`,
    {
        bind: value,
        type: QueryTypes.UPDATE
    });
  return 1;
}

const placeOrder = async(value) => {
    await sequelize.query(`UPDATE orders
    SET is_order_placed = 1,
       order_status = 'Placed',
       modified_date = now(),
       modified_by = $userId
   WHERE 	order_id = $orderId 
           AND order_company_key_id = $orderCompanyKeyId;`,
           {
               bind: value,
               type: QueryTypes.UPDATE
           });
}

export {
    getOrderEmailUsers, checkOrderExists, checkOrderPlaced, getOrderIdByOrderNumber, updateOrder, unlinkOrder, deleteOrder, deleteOrderProduct, checkIsGarmenter, checkIsFlatknitterOrYarnDyeing, updateOrderProduct,
    getOrderLinkingId, updateOrderLinking, insertOrderLinking, getId, getTotalIncomingRecords, getTotalOutgoingRecords, getOrderCompanyKeyId, getIncomingOrders, getOutgoingOrders, cancelOrder, placeOrder, 
    getAssetIdByLinkedId, updateOrderForLinkOrder, checkIsOrderExists
};