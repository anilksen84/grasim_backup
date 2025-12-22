import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getOrderEmailUsers = async (value) => {
    return await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
        else email
    end) as email
FROM users WHERE company_key_id IN 
    (SELECT order_company_key_id FROM orders WHERE order_id=$orderId)  and is_deleted =0 and is_active= 1  and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com') and 
    txn_notification = 0
UNION
SELECT 
    (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
        else email
    end) as email    
FROM users WHERE company_key_id IN 
    (SELECT supplier_company_key_id FROM orders WHERE order_id=$orderId)   and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com') and
    txn_notification = 0 ;
    `, {
        bind: value,
        type: QueryTypes.SELECT
    }
    );
}

const viewOrder = async (value) => {
    return await sequelize.query(`SELECT o.order_id, o.order_number,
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
    o.is_order_placed,
    o.is_cancelled,
    o.is_deleted,
    o.cancellation_date,
    o.cancellation_reason

FROM orders o

INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.supplier_company_key_id

LEFT OUTER JOIN order_linking ol on ol.order_id = o.order_id AND ol.is_deleted=0
LEFT OUTER JOIN orders o2 on o2.order_id = ol.linked_order_id
WHERE o.order_id = $orderId
    AND o.is_deleted=0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
};

const getOrderProduct = async (value) => {
    const result = await sequelize.query(`SELECT op.order_product_id, p.product_id,p.product_name, p.product_classification, p.birla_fibre_name, op.product_description, p.product_type_id, op.product_uom,op.product_qty, op.GLM, op.MPG, op.blend_percentage, op.GPG
  FROM order_product op INNER JOIN product p ON p.product_id= op.product_id WHERE op.order_id = $orderId AND op.is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    return result;
};

const checkOrderExists = async (order_number, order_companykeyid, table_name, column_name1, column_name2) => {
    console.log("LINKING11", order_number)
    const value = { order_number, order_companykeyid, table_name, column_name1, column_name2 };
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
    console.log('dao', value)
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
    console.log('Place', value)
    return await sequelize.query(`SELECT is_order_placed FROM orders 
    WHERE 	order_number = $order_number
           AND order_company_key_id = $order_companykeyid
           AND is_deleted = 0 AND is_cancelled = 0 and is_csv = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const checkOrderPlacedCsv = async (value) => {
    return await sequelize.query(`SELECT is_order_placed,is_csv FROM orders 
    WHERE 	order_number = $order_number
           AND order_company_key_id = $order_companykeyid
           AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const updateIsCsv = async (value) => {
    return await sequelize.query(`UPDATE orders
    SET is_csv = 0`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}


const getOrderIdByOrderNumber = async (value) => {
    return await sequelize.query(`SELECT order_id FROM orders
    WHERE 	order_number = $order_number
    AND order_company_key_id = $order_companykeyid
    AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

// DAO TO GET ORDER NUMBER AND OTHER FIELDS(IF REQ) FOR AUTO-EMAIL ALERT
const getOrderNumberByOrderId = async (value) => {
    return await sequelize.query(`SELECT order_number FROM orders
    WHERE 	order_id = $orderId
    AND is_deleted = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const getOrderIdByOrderNumberCSV = async (value) => {
    console.log("LINKed", value)
    const res = await sequelize.query(`SELECT order_id FROM orders
    WHERE 	order_number = $linkPurchaseOrder
    AND supplier_company_key_id = $companyKeyId
    AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].order_id;
    } else {
        return 0;
    }
}

const updateOrder = async (value) => {
    await sequelize.query(` UPDATE orders
    SET
            order_number = $order_number,
            order_company_key_id = $order_company_key_id,
            supplier_company_key_id = $supplier_company_key_id,
            order_date = $order_date,
            order_expected_date= $order_expected_date,
            order_description = $order_description,
            modified_date = now(),
            modified_by = $modified_by           
    WHERE   order_id = $order_id; `,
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

const deleteOrder = async (value) => {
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

const deleteOrderProduct = async (value) => {
    await sequelize.query(`UPDATE order_product
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
    WHERE order_product_id = $orderProductId`, {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const checkIsGarmenter = async (value) => {
    return await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $company_key_id AND cr.company_role_shortname = 'GM'`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const checkIsFlatknitterOrYarnDyeing = async (value) => {
    return await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $company_key_id AND cr.company_role_shortname in ('FK','YD')`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const updateOrderProduct = async (value) => {
    await sequelize.query(`UPDATE order_product
        SET product_qty = $product_qty,
            product_id = $product_id,
            product_description = $product_description,
            product_uom = $product_uom,
            GLM = $GLM,
            MPG = $MPG,
            GPG = $GPG,
            blend_percentage = $blend_percentage,
            modified_by = $modified_by,
            modified_date = now()
        WHERE order_product_id = $order_product_id and order_id=$order_id`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}

const getOrderLinkingId = async (value) => {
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

const checkOrderNumberDuplicate = async (value) => {
    const res = await sequelize.query(`SELECT COUNT(*) FROM orders 
    WHERE 	order_number = $orderNo AND is_deleted =0 AND is_cancelled = 0
    AND order_company_key_id = $companyKeyId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return res
}

const checkOrderNumberDuplicateForEdit = async (value) => {
    const res = await sequelize.query(`SELECT * FROM orders 
    WHERE 	order_number = $orderNo AND is_deleted =0 AND is_cancelled = 0
    AND order_company_key_id = $companyKeyId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return res
}


const updateOrderLinking = async (value) => {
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

const getAssetIdByLinkedId = async (value) => {
    const linkedOrderAsIdData = await sequelize.query(`
            SELECT asset_id FROM orders WHERE order_id = $linkedOrderId LIMIT 1
        `,
        {
            bind: value,
            type: QueryTypes.SELECT
        })
    return linkedOrderAsIdData[0]?.asset_id
}

const getCompanyKeyId = async (value) => {

    return await sequelize.query(`SELECT company_type_id FROM company_type_map 
    WHERE company_key_id=$orderCompanyKeyId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const updateOrderForLinkOrder = async (value) => {
    await sequelize.query(`
            UPDATE orders
            SET is_linked = 1,
                asset_id = $linkedOrderAssetId,
                modified_date = NOW(),
                modified_by = $userId
            WHERE order_id = $orderId
        `,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}

const insertOrderLinking = async (value) => {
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

const getId = async (id, columnValue1, tableName, columnName1) => {
    const value = { id, columnValue1, tableName, columnName1 }
    return await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const insertOrder = async (value) => {
    console.log(value)
    return await sequelize.query(`INSERT INTO orders (order_id,
        order_number, order_company_key_id, supplier_company_key_id, 
        order_date, order_expected_date, order_description,order_status, asset_id, created_by,created_date)
    VALUES (
(select max(order_id) from orders)+1,$order_number, $order_company_key_id, $supplier_company_key_id,
        $order_date, $order_expected_date, $order_description, $order_status, $asset_id, $created_by,now())`,

        //return 
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}

const insertOrderCSV = async (value) => {
    console.log(value)
    return await sequelize.query(`INSERT INTO orders (order_id,
        order_number, order_company_key_id, supplier_company_key_id, 
        order_date, order_expected_date, order_description,order_status, asset_id, created_by,is_csv)
    VALUES (
(select max(order_id) from orders)+1,$order_number, $order_company_key_id, $supplier_company_key_id,
        $order_date, $order_expected_date, $order_description, $order_status, $asset_id, $created_by,1 )`,

        //return 
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}

const checkCompanyTypeMapping = async (value) => {

    console.log("VALUE", value)
    return await sequelize.query(`SELECT COUNT(*) as total 
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $company_key_id AND cr.company_role_shortname = 'GM'`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const checkCompanyTypeMappingFkYd = async (value) => {
    console.log("VALUE", value)
    return await sequelize.query(`SELECT COUNT(*) as total 
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $company_key_id AND cr.company_role_shortname in ('FK','YD')`,

        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const getOrderCompanyKeyId = async (value) => {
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
    // console.log("mmmmmmmmmmmmmmmmmmmmmmmmmmm",value)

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
        `SELECT * from (SELECT distinct orders.order_id, 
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
       --  orders.order_status,
        orders.cancellation_reason,
        orders.cancellation_date,
        (CASE 
           
            WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
            WHEN  orders.order_status = 'Cancelled' THEN 'Cancelled'
             WHEN (
                SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0
                     )>0 THEN 'In Progress'	
            ELSE 'Not Linked'
        END) AS order_stage,
        (CASE 
           
            WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
            WHEN  orders.order_status = 'Cancelled' THEN 'Cancelled'
             WHEN (
                SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0 AND is_rejected=0
                     )>0 THEN 'In Progress'	
            ELSE 'Not Linked'
        END) AS shipment_status,
        (CASE
            When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
            When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
            WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
            WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
            WHEN orders.order_status = 'Fulfilled' THEN 'Fulfilled'
            WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
            ELSE orders.order_status
        END) AS order_status,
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

LEFT JOIN order_product op on op.order_id = orders.order_id
LEFT JOIN product p on p.product_id = op.product_id

WHERE 
orders.supplier_company_key_id = ANY($orderCompanyKeyIds::int[])
    AND orders.is_deleted = 0 
    AND (orders.order_status != 'Open') 
    AND (	$searchText :: varchar is NULL 
        OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')  
        OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%')  and $searchText != 'Cancelled' and $searchText != 'cancelled') 
        OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'Declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by       
        )
            AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
            OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
            AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
        )
        
         AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))

Order by orders.order_id DESC
) as subquery where $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR  LIMIT $pageSize OFFSET $recordStartCount`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}
const getIncomingOrdersCount = async (value) => {
    const result = await sequelize.query(
        ` SELECT * from (SELECT distinct orders.order_id ,
            (CASE
                When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
                When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
                WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
                WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                WHEN orders.order_status = 'Fulfilled' THEN 'Fulfilled'
                WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
                ELSE orders.order_status
            END) AS order_status           
        
    FROM orders
    
    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    left outer join order_linking ol on orders.order_id=ol.order_id AND ol.is_deleted=0
    left outer join orders o on o.order_id=ol.order_id
    
    LEFT JOIN order_product op on op.order_id = orders.order_id
    LEFT JOIN product p on p.product_id = op.product_id
    
    WHERE 
    orders.supplier_company_key_id = ANY($orderCompanyKeyIds::int[])
        AND orders.is_deleted = 0 
        AND (orders.order_status != 'Open') 
        AND (	$searchText :: varchar is NULL 
            OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
            OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
            OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
            OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')  
            OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%')  and $searchText != 'Cancelled' and $searchText != 'cancelled') 
            OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
            OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
            OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
            OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
            OR $searchText = 'Declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
            OR $searchText = 'declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
            OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
            OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by       
            )
                AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
                OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
                AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
            )
            
             AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
                OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))
    
    Order by orders.order_id DESC
    ) as subquery where $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}

//converted Product Qty and Porduct UOM KG to Metric Ton - 20-06-25
const downloadIncomingOrders = async (value) => {
    //console.log("llllllllllllllll",value)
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
        `SELECT * from (SELECT 	orders.order_id, 
        orders.order_number, 
        ol.order_id as linked_order_id, o.order_number as linked_order_number,
        orders.supplier_company_key_id as receiver_company_key_id,
        orders.order_company_key_id as sender_company_key_id, 
        vwc.company_name as sender_company_name,
        vwc1.company_name as receiver_company_name,
        vwc1.parent_company_id as receiver_parent_company_id,
        pc.company_name as receiver_parent_company_name,
        orders.order_date, 
        orders.order_description,  
       -- orders.order_status,
        (CASE 
            WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
            WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
            WHEN (
                            SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0
                                            )>0 THEN 'In Progress'	
            ELSE 'Not Linked'
         END) AS order_stage,
          (CASE
            When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
            When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
            WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
            WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
            WHEN orders.order_status = 'Fulfilled' THEN 'Fulfilled'
            WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
            ELSE orders.order_status
        END) AS order_status,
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
        orders.order_expected_date,
        p.product_name,
        p.count_value,
        p.birla_fibre_name,
        p.product_classification,
        op.product_description,
       -- op.product_qty,
       CASE       
	    when op.product_uom = 'kg' then (op.product_qty)/1000   
	    ELSE op.product_qty
        END AS product_qty,

        CASE       
	    when op.product_uom = 'kg' then 'Metric Ton'   
	    ELSE op.product_uom
        END AS product_uom,

       -- op.product_uom,
        op.blend_percentage,
        p.count_value,
        p.birla_fibre_name,
        p.product_classification,
        op.GLM,
        op.MPG,
        op.GPG,
         o1.order_number as linked_order_number,
                vwc2.company_name as linked_buyer_name,
                p1.product_name as linked_buyer_product_name,
               -- op1.product_qty as linked_buyer_product_qty,
               -- op1.product_uom as linked_buyer_product_uom
                CASE       
                when op1.product_uom = 'kg' then (op1.product_qty)/1000   
                ELSE op1.product_qty
                END AS linked_buyer_product_qty,
        
                CASE       
                when op1.product_uom = 'kg' then 'Metric Ton'   
                ELSE op1.product_uom
                END AS linked_buyer_product_uom 

    
FROM orders

LEFT JOIN order_product op ON op.order_id = orders.order_id AND op.is_deleted=0
LEFT JOIN product p ON p.product_id = op.product_id

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
left outer join order_linking ol on orders.order_id=ol.linked_order_id AND ol.is_deleted=0
left outer join orders o on o.order_id=ol.order_id
-- from here added for linking details
LEFT JOIN orders o1 ON o1.order_id = ol.linked_order_id
LEFT JOIN vw_companies vwc2  ON vwc2.company_key_id = ol.linked_company_key_id
LEFT JOIN order_product op1 ON op1.order_id = ol.linked_order_id
LEFT JOIN product p1 ON p1.product_id = op1.product_id
-- adding for birla fibre name dropdown filters



WHERE 
orders.supplier_company_key_id = ANY($orderCompanyKeyIds::int[])
    AND orders.is_deleted = 0 AND op.product_uom != ''
    AND (orders.order_status != 'Open')
    AND (	$searchText :: varchar is NULL 
       OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')
        OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%')  and $searchText != 'Cancelled' and $searchText != 'cancelled') 
        OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'Declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'declined' and  orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by 
        OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by 
        OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by              
    )
        AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
            OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
    AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    ) 
    

    AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))
    ORDER BY orders.created_date DESC) as subquery where $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR;
     
    `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}

const getOutgoingOrders = async (value) => {
    console.log(value)
    // AND    //why are we using dbParamText? Need to confirm with Anil sir about its functionality.
    const result = await sequelize.query(
        `SELECT *
        FROM (
            SELECT
                DISTINCT orders.order_id,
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
                 (CASE
                   When orders.order_description = 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
                   When orders.order_description = 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
                    
                    ELSE orders.order_status
                END) AS order_status,
                orders.cancellation_reason,
                orders.cancellation_date,
                (select product_name from product where product_id in (select product_id from order_product where order_id = orders.order_id and is_deleted=0) limit 1),
                (CASE
                    WHEN order_status = 'Fulfilled' THEN 'Completed'
                    WHEN order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                    WHEN order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
                    WHEN (
                       SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0 AND is_rejected=0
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
            LEFT JOIN order_product op on op.order_id = orders.order_id
            LEFT JOIN product p on p.product_id = op.product_id
           
            WHERE
                orders.order_company_key_id = ANY($orderCompanyKeyIds)
                AND orders.is_deleted = 0
                AND (
                    $searchText::varchar = ''
        OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')  
        OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%') and $searchText != 'Cancelled' and $searchText != 'cancelled')
        OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
                )
                AND (
                    $fromDate::VARCHAR = '' OR $toDate::VARCHAR = ''
                        OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
                         AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
                )
                

            AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))
                
        ) AS subquery
        WHERE
         $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR

        

         
    ORDER BY subquery.order_id DESC
        LIMIT $pageSize OFFSET $recordStartCount;
        `,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}
const getOutgoingOrdersCount = async (value) => {
    // AND    //why are we using dbParamText? Need to confirm with Anil sir about its functionality.
    const result = await sequelize.query(
        `SELECT *
        FROM (
            SELECT
               DISTINCT orders.order_id,
                (CASE
                    WHEN order_status = 'Fulfilled' THEN 'Completed'
                    WHEN order_status = 'Cancelled' THEN 'Cancelled'
                    WHEN (
                       SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0 AND is_rejected=0
                    ) > 0 THEN 'In Progress'
                    ELSE 'Not Linked'
                END) AS shipment_status,
                (CASE
                    When orders.order_description = 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
                    When orders.order_description = 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
                     WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                     WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
                     
                     ELSE orders.order_status
                 END) AS order_status
               
            FROM orders
            INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
            INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
            LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id

             LEFT JOIN order_product op on op.order_id = orders.order_id
            LEFT JOIN product p on p.product_id = op.product_id
           
          
            WHERE
                orders.order_company_key_id = ANY($orderCompanyKeyIds)
                AND orders.is_deleted = 0
                AND (
                    $searchText::varchar = ''
        OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')  
        OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%') and $searchText != 'Cancelled' and $searchText != 'cancelled')
        OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
                )
                AND (
                    $fromDate::VARCHAR = '' OR $toDate::VARCHAR = ''
                        OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
                         AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
                )
               
             AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))
               
        ) AS subquery
        
        where $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR;
        `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}
//Converted Product Qty and Product UOM KG to Metric Ton - 20-06-25
const downloadOutgoingOrders = async (value) => {
    //why are we using dbParamText? dbParamText code not included in the API for now need to confirm with Anil sir
    const result = await sequelize.query(
        ` SELECT * from (SELECT orders.order_id, 
        orders.order_number, 
        orders.supplier_company_key_id as receiver_company_key_id,
        orders.order_company_key_id as sender_company_key_id, 
        vwc.company_name as receiver_company_name,
        vwc1.company_name as sender_company_name,
        vwc1.parent_company_id as sender_parent_company_id,
        pc.company_name as sender_parent_company_name,
        orders.order_date, orders.order_expected_date, orders.order_description, 
        (CASE
                    When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
                    When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
                    
                    ELSE orders.order_status
                END) AS order_status,
         (CASE 
            WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
            WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
            WHEN (
                   SELECT COUNT(s.shipment_id) FROM shipment s 
                                inner join order_shipments os on os.shipment_id=s.shipment_id
                            WHERE os.order_id = orders.order_id                           
                                AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0 AND is_rejected=0
                    )>0 THEN 'In Progress'	
            ELSE 'Not Linked'
         END) AS shipment_status,
        orders.is_order_placed,
        orders.is_linked, orders.is_deleted, orders.is_cancelled, orders.asset_id,
        orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
        orders.is_read,
        p.product_name,
        op.product_description,
        -- op.product_qty,
        -- op.product_uom,
        CASE       
	    when op.product_uom = 'kg' then (op.product_qty)/1000   
	    ELSE op.product_qty
        END AS product_qty,

        CASE       
	    when op.product_uom = 'kg' then 'Metric Ton'   
	    ELSE op.product_uom
        END AS product_uom,
        op.blend_percentage,
        p.count_value,
        p.birla_fibre_name,
        p.product_classification,
        op.GLM,
        op.MPG,
        op.GPG,
        o1.order_number as linked_order_number,
                vwc2.company_name as linked_buyer_name,
                p1.product_name as linked_buyer_product_name,
              --  op1.product_qty as linked_buyer_product_qty,
              --  op1.product_uom as linked_buyer_product_uom
                CASE       
                when op1.product_uom = 'kg' then (op1.product_qty)/1000   
                ELSE op1.product_qty
                END AS linked_buyer_product_qty,
        
                CASE       
                when op1.product_uom = 'kg' then 'Metric Ton'   
                ELSE op1.product_uom
                END AS linked_buyer_product_uom 
    
FROM orders

LEFT JOIN order_product op ON op.order_id = orders.order_id AND op.Is_deleted=0
LEFT JOIN product p ON p.product_id = op.product_id

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id  
-- from here added for linking details
LEFT JOIN order_linking ol ON ol.order_id = orders.order_id
LEFT JOIN orders o1 ON o1.order_id = ol.linked_order_id
LEFT JOIN vw_companies vwc2  ON vwc2.company_key_id = ol.linked_company_key_id
LEFT JOIN order_product op1 ON op1.order_id = ol.linked_order_id
LEFT JOIN product p1 ON p1.product_id = op1.product_id   


           

WHERE 
    orders.order_company_key_id  = ANY($orderCompanyKeyIds::int[])
    AND orders.is_deleted = 0 AND op.product_uom != ''
     AND (
                    $searchText::varchar = ''
        OR vwc.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR vwc1.company_name ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_number ILIKE  concat('%', $searchText::varchar, '%')
        OR orders.order_description ILIKE  concat('%', $searchText::varchar, '%')  
        OR (orders.order_status ILIKE  concat('%', $searchText::varchar, '%') and $searchText != 'Cancelled' and $searchText != 'cancelled')
        OR $searchText = 'Declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'declined' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'cancelled' and orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'Cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
         OR $searchText = 'cancelled' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by
        OR $searchText = 'Declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
        OR $searchText = 'declined' and orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by
                )
        AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
            OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
    AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    ) 
  

    AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))

        
    
 ORDER BY orders.order_id DESC ) AS subquery
        
 where $orderStatus :: VARCHAR IS NULL OR $orderStatus :: VARCHAR = '' OR order_status = $orderStatus :: VARCHAR;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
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

const placeOrder = async (value) => {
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

// TODO to be shifted to company module 
const getCompanyTypeShortNameFromCompanyKeyID = async (value) => {

    return await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$orderCompanyKeyId`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const getOrderStdQtyMeter = async (value) => {
    return await sequelize.query(`SELECT (CASE WHEN product_uom = 'Meter' THEN SUM(product_qty)
WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GLM)
WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000)*1000)/GLM)
WHEN product_uom = 'Pieces' THEN SUM(product_qty * MPG)
END
)
FROM order_product WHERE order_id=$orderId GROUP BY product_uom;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getOrderStdQtyKg = async (value) => {
    return await sequelize.query(`SELECT (CASE WHEN product_uom = 'Meter' THEN SUM(product_qty)
    WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GLM)
    WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000)*1000)/GLM)
    WHEN product_uom = 'Pieces' THEN SUM(product_qty * MPG)
    END
    )
    FROM order_product WHERE order_id=$orderId GROUP BY product_uom;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getOrderStdQtyPieces = async (value) => {
    return await sequelize.query(`SELECT (CASE WHEN product_uom = 'Meter' THEN SUM(product_qty)
        WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GLM)
        WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000)*1000)/GLM)
        WHEN product_uom = 'Pieces' THEN SUM(product_qty * MPG)
        END
        )
        FROM order_product WHERE order_id=$orderId GROUP BY product_uom;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getSupplierCompanyKeyIdFromOrderID = async (value) => {
    return await sequelize.query(`SELECT supplier_company_key_id FROM orders WHERE order_id=$orderId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const getLinkedOrderIDByOrderId = async (value) => {
    return await sequelize.query(`SELECT linked_order_id FROM order_linking WHERE order_id=$orderId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
const getOrderProcessFlowByOrderID = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM order_process_flow WHERE order_id = $linkedOrderId AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
const checkOrderProductCount = async (value) => {

    return await sequelize.query(`SELECT COUNT(*) as total FROM order_product 
    WHERE product_id = $product_id AND order_id= $order_id AND is_deleted = 0;`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const insertDataOrderProduct = async (value) => {
    console.log("DAO VALUE", value)
    return await sequelize.query(`INSERT INTO order_product (order_product_id, order_id, product_id,product_description,product_qty, product_uom,GLM, MPG, GPG, blend_percentage,created_by)
     VALUES (nextval('order_product_order_product_id_seq'), $order_id, $product_id, $product_description, $product_qty, $product_uom, 
        $GLM, $MPG, $GPG, $blend_percentage, $created_by)`,

        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}

const getCompanyTypeShortName = async (value) => {
    console.log('cccc', value)
    return await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$company_key_id`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}


const saveProductTypeIds = async (value) => {

    return await sequelize.query(`SELECT pam.product_type_id FROM company_type_map ctm
                            INNER JOIN product_access_map pam 
                                ON pam.company_type_id = ctm.company_type_id AND pam.map_type='ORP'
                            WHERE ctm.company_key_id=$company_key_id`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );

}
const getCountProductByProductName = async (value) => {
    console.log('pppp', value)
    return await sequelize.query(`SELECT DISTINCT * from product
                                        WHERE product_type_id IN (
                                                                    SELECT product_type_id FROM product_access_map
                                                                        WHERE company_type_id IN (
                                                                                SELECT company_role_id FROM company_roles_mapping
                                                                                    WHERE company_key_id=$supplierCompanyId
                                                                        )
                                                                        AND map_type='SHP' AND is_deleted = 0
                                                                )
                                                AND is_deleted=0 AND product_name = $product_name
          INTERSECT
          SELECT DISTINCT * from product
                                        WHERE product_type_id IN (
                                                                    SELECT product_type_id FROM product_access_map
                                                                        WHERE company_type_id IN (
                                                                                SELECT company_role_id FROM company_roles_mapping
                                                                                    WHERE company_key_id=$company_key_id
                                                                        )
                                                                        AND map_type='ORP' AND is_deleted = 0
                                                                )
                                                AND is_deleted=0 AND product_name = $product_name
                                                ORDER BY product_name`,



        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );

}

// const getCountProductByProductName = async (value) => {
//     console.log('pppp', value)
//     return await sequelize.query(`SELECT COUNT(*) as total FROM product 
//     WHERE product_name = $product_name
//        -- AND company_key_id = $company_key_id
//         AND product_type_id IN (SELECT product_type_id FROM product_access_map as pam
//         WHERE company_type_id IN (
//           SELECT company_role_id FROM company_roles_mapping
//                    WHERE company_key_id= $company_key_id AND is_deleted = 0
//     )
//                AND pam.map_type='ORP')  AND is_deleted = 0`,



//         {
//             bind: value,
//             type: QueryTypes.SELECT
//         }
//     );

// }







const getProductIdByProductName = async (value) => {

    if (value.company_key_id == null) {

        return await sequelize.query(`SELECT product_id FROM product 
        WHERE product_name = $product_name  AND is_deleted = 0`,

            {
                bind: value,
                type: QueryTypes.SELECT
            }
        );


    } else {

        return await sequelize.query(`SELECT product_id FROM product 
        WHERE product_name = $product_name  AND is_deleted = 0`,

            {
                bind: value,
                type: QueryTypes.SELECT
            }
        );

    }

}



const insertProductByProductName = async (value) => {

    return await sequelize.query(`INSERT INTO product (product_id,product_name, product_description,  product_type_id, product_uom, company_key_id, created_by)
    VALUES ((select max(product_id) from product) + 1, $product_name, $product_description,  $vProductTypeId, $product_uom,$company_key_id, $created_by)`,

        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );

}

const getNewIncomingOrdersCount = async (value) => {
    const data = await sequelize.query(`SELECT COUNT(*) FROM orders
      WHERE supplier_company_key_id = $companyKeyId AND is_deleted=0
          AND is_read = 0 AND (orders.order_status != 'Open');`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    return data[0][0];
};

const updateOrderRead = async (value) => {
    return await sequelize.query(`UPDATE orders SET is_read = 1 WHERE order_id = $orderId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
};

const generateOrder = async (value) => {
    await sequelize.transaction(async (t) => {
        // Create order
        await sequelize.query(`INSERT INTO orders (
            order_id, order_number, order_company_key_id, supplier_company_key_id, 
            order_date, order_expected_date, order_description, order_status, 
            is_order_placed, is_linked, is_read, asset_id, created_by
          ) VALUES (
            $order_id, $order_number, $order_company_key_id, $supplier_company_key_id,
            NOW(), NOW() + INTERVAL '1 DAY', $order_description, $order_status, 
            1, 1, 1, $asset_id, $created_by
          );
          `,
            {
                bind: value,
                type: QueryTypes.INSERT,
                transaction: t,
            });

        // Create order products based on the products shipping in shipment
        await sequelize.query(
            `
          INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom, blend_percentage, created_by)
          SELECT (SELECT nextval('order_product_order_product_id_seq'), $order_id, product_id, product_description, product_qty, product_uom, blend_percentage, $created_by
          FROM shipment_product WHERE shipment_id = $shipment_id AND is_deleted = 0;
          `,
            {
                bind: value,
                type: QueryTypes.INSERT,
                transaction: t,
            });

        // Link generated order with the shipment in order_shipments table
        await sequelize.query(
            `
          INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
          VALUES (nextval('order_shipments_order_shipment_id_seq'), $order_id, $shipment_id, $created_by);
          `,
            {
                bind: value,
                type: QueryTypes.INSERT,
                transaction: t,
            });

        // Update shipmment table for is_linked column to 1
        await sequelize.query(
            `UPDATE shipment 
            SET is_linked =1, asset_id = $asset_id
            WHERE shipment_id = $shipment_id;
            `,
            {
                bind: value,
                type: QueryTypes.UPDATE,
                transaction: t,
            });

    })
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getSupplierCompanies = async (value) => {
    //console.log('heeeee',value)
    const supplierCompaniesData = await sequelize.query(`SELECT DISTINCT vwc.company_key_id,vwc.company_name, vwc.company_type_shortname , vwc.company_type_name ,
    CASE 
                WHEN vwc.company_type_shortname = 'IP' THEN 'Integrated Player (' || (select string_agg(company_rolename::text,', ' order by company_role_id asc) FROM company_roles where company_role_id IN (SELECT company_role_id AS company_role_id  FROM company_roles_mapping where company_key_id = vwc.company_key_id)) || ')'
                ELSE vwc.company_type_name 
            END AS company_role_name
        FROM vw_companies vwc 
        INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id AND crm.is_deleted = 0
        INNER JOIN company c ON c.company_id = vwc.company_key_id
        WHERE crm.company_role_id IN (SELECT access_company_type_id FROM company_type_access_map 
                                WHERE company_type_id IN (
                                    SELECT company_role_id FROM company_roles_mapping 
                                        WHERE company_key_id=$companyKeyId and is_deleted = 0)) 
                AND vwc.company_name is not null 
                AND  c.is_active = 1
                ${value.companyTypeId === 6 ? `AND vwc.company_type_name NOT IN ('Flatknitter', 'Yarn Dyeing') AND crm.company_role_id IN (SELECT company_role_id FROM company_roles_mapping WHERE company_role_id <> 12 AND company_role_id <> 13)` : ''}
                ${value.isDummy == 'No' ? "AND vwc.company_key_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
            ORDER BY company_name ASC;    `,
        {
            bind: value,
            type: QueryTypes.SELECT,

        })
    return supplierCompaniesData;
}
const getUomWithType = async (value) => {

    const res = await sequelize.query(`SELECT distinct u.uom_id, u.uom 
    FROM uom u
        INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
            WHERE u.is_deleted = 0 and uam.product_type_id IN (
                                        SELECT product_type_id FROM product_access_map 
                                            WHERE is_deleted = 0 and company_type_id IN (
                                                    SELECT company_role_id FROM company_roles_mapping 
                                                        WHERE company_key_id=$companyKeyId
                                            ) 
                                            AND map_type=$unitMapType AND is_deleted=0
                                    )`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;
}

const getUomWithoutType = async (value) => {
    const res = await sequelize.query(`SELECT distinct u.uom_id, u.uom  FROM uom u`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;
}
const getSupplierType = async (value) => {
    const supplierCompaniesData = await sequelize.query(`SELECT DISTINCT  vwc.company_type_name , vwc.company_type_id
    FROM vw_companies vwc 
    INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
    WHERE crm.company_role_id IN (
                        -- what all company types can be accessed by company (as per defined company roles)
                        SELECT access_company_type_id FROM company_type_access_map 
                            WHERE company_type_id IN (
                                -- get defined company roles from table company_roles_mapping
                                SELECT company_role_id FROM company_roles_mapping 
                                    WHERE company_key_id=$companyKeyId)
                    ) ; `,
        {
            bind: value,
            type: QueryTypes.SELECT,

        })
    return supplierCompaniesData;
}

const getLinkingOrdersList = async (value) => {
    console.log(value)
    const result = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0)  AS id ,
    orders.order_id, 
    orders.order_number, 
    orders.supplier_company_key_id as receiver_company_key_id,
    orders.order_company_key_id as sender_company_key_id, 
    c.company_name as sender_company_name,
    orders.order_date, 
    orders.order_description, 
    orders.order_status, 
    orders.is_order_placed,
    orders.is_linked, 
    orders.is_deleted, 
    orders.is_cancelled, 
    orders.asset_id,
    orders.created_date, 
    orders.created_by, 
    orders.modified_date, 
    orders.modified_by

    FROM orders

    INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
    INNER JOIN company c ON c.company_id=ctm.company_id
    WHERE supplier_company_key_id = $companyKeyId AND orders.is_deleted = 0 AND is_fulfilled = 0
     AND orders.order_number not like '%SYS-%' AND (orders.order_status = 'Placed')                                           
        AND (
            $searchText::varchar IS NULL
            OR c.company_name ILIKE concat('%', $searchText::varchar, '%')
            OR orders.order_number ILIKE concat('%', $searchText::varchar, '%')
            OR orders.order_description ILIKE concat($searchText::varchar, '%')
        )
        AND (
            $fromDate::VARCHAR IS NULL OR $toDate::VARCHAR IS NULL
                OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
                 AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
        )
        
        ORDER BY orders.created_date DESC 
        LIMIT $pageSize OFFSET $recordStartCount;
        `,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}

const getOrderLinkingCount = async (value) => {

    const result = await sequelize.query(`SELECT COUNT(*)

    FROM orders

    INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
    INNER JOIN company c ON c.company_id=ctm.company_id
    WHERE supplier_company_key_id = $companyKeyId AND orders.is_deleted = 0 AND is_fulfilled = 0
     AND orders.order_number not like '%SYS-%'   AND (orders.order_status = 'Placed')                                               
            AND (
                    $searchText::varchar IS NULL
                      OR c.company_name ILIKE concat('%', $searchText::varchar, '%')
            OR orders.order_number ILIKE concat('%', $searchText::varchar, '%')
            OR orders.order_description ILIKE concat($searchText::varchar, '%')
                )
                AND (
                    $fromDate::VARCHAR IS NULL OR $toDate::VARCHAR IS NULL
                        OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
                         AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
                )`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return result;
}

const deleteCsvData = async (value) => {
    console.log(value)
    const res = await sequelize.query(`delete from csv_errors where user_id = $userId`,
        {
            bind: value,
            type: QueryTypes.DELETE
        });

    return 1;
}

const getOrderUploadData = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT purchase_order,
                                        order_date,
                                        order_expected_date,
                                        supplier_company_name,
                                        order_description,
                                        product,  
                                        product_description,
                                        quantity,
                                        product_unit,
                                        mpg,
                                        glm,
                                        gpg,
                                        blend_percentage,
                                        link_purchase_order
                                        FROM order_upload WHERE created_by = $userId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;
}

const getProductUomCount = async (value) => {

    const res = await sequelize.query(`SELECT Count(*)
                                        FROM uom u
                                            INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
                                                WHERE uam.product_type_id IN (
                                                                            SELECT product_type_id FROM product_access_map 
                                                                                WHERE company_type_id IN (
                                                                                        SELECT company_role_id FROM company_roles_mapping 
                                                                                            WHERE company_key_id=$companyKeyId
                                                                                ) 
                                                                                AND map_type='ORP'
                                                                        )
                                                        AND u.is_deleted=0
                                                        AND u.uom = $productUnit`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getOrderCountWithOrderNumber = async (value) => {
    //console.log('weHere', value)
    const res = await sequelize.query(`SELECT COUNT(*) FROM orders
    WHERE LOWER(order_number) = LOWER($purchaseOrder) and order_company_key_id  =  $companyKeyId and is_deleted=0 and is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}



const getOrderUploadCountWithOrderNumber = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT COUNT(*) FROM order_upload 
                                        WHERE 	purchase_order = $purchaseOrder
                                        AND supplier_company_name != $supplierCompanyName`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getOrderUploadCountWithProduct = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT COUNT(*) FROM order_upload 
                                        WHERE purchase_order = $purchaseOrder
                                        AND supplier_company_name != $supplierCompanyName and product = $product`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getQtyOrderUpload = async (value) => {

    const res = await sequelize.query(`SELECT sum(quantity) as total FROM order_upload 
                                        WHERE purchase_order = $purchaseOrder
                                        AND supplier_company_name != $supplierCompanyName} and product = $product group by purchase_order , supplier_company_name , product`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].total;
}

const getMinId = async (value) => {

    const res = await sequelize.query(`SELECT MIN(id) as min_id FROM order_upload 
                                        WHERE purchase_order = $purchaseOrder
                                        AND supplier_company_name != $supplierCompanyName} and product = $product 
                                        group by purchase_order , supplier_company_name , product`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].total;
}

const updateQtyByMinId = async (value) => {

    const res = await sequelize.query(`update order_upload SET quantity = $totalQty WHERE id = $minId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const deleteIdsByMinId = async (value) => {

    const res = await sequelize.query(`DELETE FROM order_upload WHERE id NOT IN (min_id) and purchase_order =       $purchaseOrder
    AND supplier_company_name != $supplierCompanyName} and product = $product`,
        {
            bind: value,
            type: QueryTypes.DELETE
        });

    return 1;
}


const updateCsv = async (value) => {

    const res = await sequelize.query(`UPDATE orders SET is_csv = 1 where order_id = $orderId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const getCountOrderByOrderNumber = async (value) => {
    console.log("KHANS0000", value)
    const res = await sequelize.query(`SELECT COUNT(*) from orders 
                                        WHERE order_number = $linkPurchaseOrder
                                        AND supplier_company_key_id=$companyKeyId and is_deleted =0 and is_fulfilled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}


const getOrderCompanyIdBylinkedNumber = async (value) => {

    const res = await sequelize.query(`SELECT order_company_key_id FROM orders
                                        WHERE order_id=$linkedOrderId and is_deleted =0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].order_company_key_id;
}

const getCsvCount = async (value) => {

    const res = await sequelize.query(`select count(*) as total from csv_errors where user_id = $userId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}
const getCompanyKeyIdFromCompanyName = async (value) => {

    const res = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name=$supplierCompanyName`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].company_key_id;
    } else {
        return 0;
    }
}
// DAO to fetch the company_key_id on behalf of supplier company name, by also checking over the real and dummy accounts.
const getCompanyKeyIdFromCompanyNameEliminateDummyAccounts = async (value) => {
    const res = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name=$supplierCompanyName AND is_deleted=0 AND is_active = 1
        ${value.isDummy == 'No' ? "AND vw_companies.company_key_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].company_key_id;
    } else {
        return 0;
    }
}

const checkSameProduct = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) from orders 
                                        WHERE order_id = $order_id         
                                        AND is_csv= 1 and is_deleted =0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

// DAO to check for the duplicate Purchase Order for create and update Order
const checkPOExists = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM orders 
                                            WHERE LOWER(order_number) = LOWER($orderNumber) and is_deleted=0 and order_company_key_id= $companyId;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getViewOrderIds = async (value) => {
    console.log('value', value)
    return await sequelize.query(`SELECT order_id FROM order_linking 
                                            WHERE linked_order_id = $linkedOrderId and is_deleted=0;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getCountLinkedOrderIds = async (value) => {
    const temp_restOfWorld = value.inVal.replace("'", "");
    // console.log("temp_restOfWorld", temp_restOfWorld);
    const res = await sequelize.query(
        `SELECT order_id FROM order_linking
      WHERE linked_order_id in (${temp_restOfWorld})`,
        {
            bind: value,
            type: QueryTypes.SELECT,
        }
    );

    return res;
};

const getTracerResult = async (value) => {
    const res = await sequelize.query(
        ` SELECT DISTINCT ON (o.order_id)
			o.order_id,
			o.order_number,
            vwc1.company_name as order_company_name,
            vwc1.company_type_name as order_company_type_name,
            o2.order_number as linked_order_number,
            vwc2.company_name as supplier_company_name,
            vwc2.company_type_name as supplier_company_type_name,
            vwc1.company_type_name as sender_company_type,
            vwc2.company_type_name as seller_company_type_name
            
    FROM orders o
		LEFT OUTER JOIN order_linking ol ON ol.order_id = o.order_id
        LEFT OUTER JOIN orders o2 ON o2.order_id = ol.linked_order_id
		INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.order_company_key_id
		INNER JOIN vw_companies vwc2 ON vwc2.company_key_id = o.supplier_company_key_id 
        
		WHERE o.order_id IN (${value.shipmentIdVals}) GROUP BY o.order_id, o.order_number,
            vwc1.company_name,
            vwc1.company_type_name,
            o2.order_number,
            vwc2.company_name,
            vwc2.company_type_name,
            vwc1.company_type_name,
            vwc2.company_type_name`,

        {
            bind: value,
            type: QueryTypes.SELECT,
        }
    );
    console.log('Returnin11', res)
    return res;
};

const deleteProductOrder = async (value) => {


    await sequelize.query(`UPDATE order_product 
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $userId
        WHERE order_id = $orderId`, {
        bind: value,
        type: QueryTypes.UPDATE
    })


}

const getProductDetails = async (value) => {

    return await sequelize.query(`SELECT * FROM product 
        WHERE product_name = $productName  AND is_deleted = 0`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );


}





export default {
    getOrderIdByOrderNumberCSV, getOrderEmailUsers, getOrderProduct, viewOrder, checkIsOrderExists, checkOrderPlaced, getOrderIdByOrderNumber,
    updateOrder, unlinkOrder, deleteOrder, deleteOrderProduct, checkIsGarmenter, checkIsFlatknitterOrYarnDyeing, updateOrderProduct,
    checkOrderNumberDuplicate, getCompanyKeyId, insertOrder, checkCompanyTypeMapping, checkCompanyTypeMappingFkYd, checkOrderProductCount,
    insertDataOrderProduct, getCompanyTypeShortName, saveProductTypeIds, insertProductByProductName, getProductIdByProductName,
    getOrderLinkingId, updateOrderLinking, insertOrderLinking, getId, getOrderCompanyKeyId, getCountProductByProductName,
    getIncomingOrders, getOutgoingOrders, cancelOrder, placeOrder, getAssetIdByLinkedId, updateOrderForLinkOrder, checkOrderExists,
    // getCompanyTypeShortNameFromCompanyKeyID, getOrderStdQtyMeter, getOrderStdQtyKg, getOrderStdQtyPieces, getSupplierCompanyKeyIdFromOrderID,
    // getLinkedOrderIDByOrderId, getOrderProcessFlowByOrderID, getNewIncomingOrdersCount, updateOrderRead, generateOrder, downloadIncomingOrders,
    // downloadOutgoingOrders, getSupplierCompanies, getSupplierType, getUomWithoutType, getUomWithType, getIncomingOrdersCount, getOutgoingOrdersCount,
    //  getLinkingOrdersList, getOrderLinkingCount, deleteCsvData, getOrderUploadData, getCsvCount, getOrderCompanyIdBylinkedNumber, getOrderIdByOrderNumber,
    //   getCountOrderByOrderNumber, updateCsv, deleteIdsByMinId, updateQtyByMinId, getMinId, getQtyOrderUpload, getOrderUploadCountWithProduct, 
    //   getOrderUploadCountWithOrderNumber, getOrderCountWithOrderNumber, getProductUomCount, getCompanyKeyIdFromCompanyName, updateIsCsv, checkOrderPlacedCsv,
    //    checkSameProduct, insertOrderCSV, checkPOExists
    // getCompanyTypeShortNameFromCompanyKeyID,getOrderStdQtyMeter,getOrderStdQtyKg,getOrderStdQtyPieces,getSupplierCompanyKeyIdFromOrderID,
    // getLinkedOrderIDByOrderId,getOrderProcessFlowByOrderID, getNewIncomingOrdersCount,updateOrderRead, generateOrder, downloadIncomingOrders, 
    // downloadOutgoingOrders,getSupplierCompanies,getSupplierType,getUomWithoutType,getUomWithType,getIncomingOrdersCount,getOutgoingOrdersCount,
    // getLinkingOrdersList,getOrderLinkingCount,deleteCsvData,getOrderUploadData,getCsvCount,getOrderCompanyIdBylinkedNumber, getOrderIdByOrderNumber, getCountOrderByOrderNumber,updateCsv, 
    // deleteIdsByMinId, updateQtyByMinId, getMinId, getQtyOrderUpload, getOrderUploadCountWithProduct, getOrderUploadCountWithOrderNumber, getOrderCountWithOrderNumber,
    //  getProductUomCount,getCompanyKeyIdFromCompanyName,updateIsCsv,checkOrderPlacedCsv,checkSameProduct,insertOrderCSV, getOrderNumberByOrderId, checkPOExists


    getCompanyTypeShortNameFromCompanyKeyID, getOrderStdQtyMeter, getOrderStdQtyKg, getOrderStdQtyPieces, getSupplierCompanyKeyIdFromOrderID,
    getLinkedOrderIDByOrderId, getOrderProcessFlowByOrderID, getNewIncomingOrdersCount, updateOrderRead, generateOrder, downloadIncomingOrders,
    downloadOutgoingOrders, getSupplierCompanies, getSupplierType, getUomWithoutType, getUomWithType, getIncomingOrdersCount, getOutgoingOrdersCount,
    getLinkingOrdersList, getOrderLinkingCount, deleteCsvData, getOrderUploadData, getCsvCount, getOrderCompanyIdBylinkedNumber, getOrderIdByOrderNumber,
    getCountOrderByOrderNumber, updateCsv, deleteIdsByMinId, updateQtyByMinId, getMinId, getQtyOrderUpload, getOrderUploadCountWithProduct,
    getOrderUploadCountWithOrderNumber, getOrderCountWithOrderNumber, getProductUomCount, getCompanyKeyIdFromCompanyName, updateIsCsv, checkOrderPlacedCsv,
    checkSameProduct, insertOrderCSV, checkPOExists, getViewOrderIds, getCountLinkedOrderIds,
    getTracerResult, deleteProductOrder, checkOrderNumberDuplicateForEdit, getOrderNumberByOrderId, getProductDetails, getCompanyKeyIdFromCompanyNameEliminateDummyAccounts
};
