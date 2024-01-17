import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getOrderEmailUsersDAO = async (value) => {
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

const getDashboardOrdersDAO = async (value) => {
   var dateQuery = "";

  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` Where (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  //const totalRecords = await sequelize.query (`SELECT count(*) from orders`)

  return await sequelize.query(`SELECT  orders.order_number,      
    vwc.company_name as buyer_company_name,
    orders.order_date, orders.order_expected_date, 
    orders.order_description,
    order_status,
    vwc1.company_name as supplier_company_name
FROM orders 
INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id ${dateQuery} Order by orders.created_date DESC;`,
  {
    bind: value,
    type: QueryTypes.SELECT
});
};

const viewOrderDAO = async (value) => {
    console.log("viewOrderDAO",value)
    return await sequelize.query(`SELECT o.order_id, o.order_number,
    o.order_company_key_id,
    vwc.company_name as orderCompanyName,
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
WHERE o.order_id = $id
    AND o.is_deleted=0;`,
{
    bind: value,
    type: QueryTypes.SELECT
});
  };

const getOrderProductDAO = async (value) => {
    console.log("valueDAO",value)
    return await sequelize.query(`SELECT op.order_product_id, p.product_id,p.product_name, op.product_description, p.product_type_id, op.product_uom,op.product_qty, op.GLM, op.MPG, op.blend_percentage, op.GPG
  FROM order_product op INNER JOIN product p ON p.product_id= op.product_id WHERE op.order_id = $id AND op.is_deleted = 0;`,
  {
    bind: value,
    type: QueryTypes.SELECT
});
  };

const checkOrderExistsDAO = async (order_number, order_companykeyid, table_name, column_name1, column_name2) => {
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

const checkOrderPlacedDAO = async (value) => {
    return await sequelize.query(`SELECT is_order_placed FROM orders 
    WHERE 	order_number = $order_number
           AND order_company_key_id = $order_companykeyid
           AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const getOrderIdByOrderNumberDAO = async (value) => {
    
    return await sequelize.query(`SELECT order_id FROM orders
    WHERE 	order_number = $order_number
    AND order_company_key_id = $order_companykeyid
    AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}

const updateOrderDAO = async (value) => {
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

const unlinkOrderDAO = async (value) => {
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
                    modified_by = $user_id
                WHERE 	order_id = $orderId
                        AND order_company_key_id = $ordercompany_key_id;
`, {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const deleteOrderDAO = async(value) => {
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

const deleteOrderProductDAO = async(value) => {
    console.log("value",value)
    try{
        await sequelize.query(`UPDATE order_product
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $user_id
    WHERE order_product_id = $orderproduct_id`, {
        bind: value,
        type: QueryTypes.UPDATE
    })
    } catch (err) {
        console.log("Erro while deleting the product in the order", err);
    }
}

const isGarmenterDAO = async(value) => {
    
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
const isFlatknitterOrYarndyeingDAO = async(value) => {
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

const updateOrderProductDAO = async(value) => {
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

const checkOrderNumberDuplicateDAO = async(value) => {
    
    return await sequelize.query(`SELECT COUNT(*) as total FROM orders 
    WHERE 	order_number = $orderNo AND is_deleted =0 AND is_cancelled = 0
    AND order_company_key_id = $companyKeyId
    AND  order_id != $orderId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const getCompanyKeyIdDAO = async(value) => {
    
    return await sequelize.query(`SELECT company_type_id FROM company_type_map 
    WHERE company_key_id=$orderCompanyKeyId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const insertOrderDAO = async(value) => {
    
        return await sequelize.query(`INSERT INTO orders (order_id,
        order_number, order_company_key_id, supplier_company_key_id, 
        order_date, order_expected_date, order_description,order_status, asset_id, created_by)
    VALUES (
(select max(order_id) from orders)+1,$orderNumber, $orderCompanyKeyId, $supplierCompanyKeyId,
        $orderDate, $orderExpecteddate, $orderDescription, $orderStatus, $assetid, $createdBy )`,

        //return 
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}


const checkCompanyTypeMappingDAO = async(value) => {
    
        return await sequelize.query(`SELECT COUNT(*) as total 
        FROM company_roles_mapping crm
        INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
        WHERE company_key_id = $companykeyId AND cr.company_role_shortname = 'GM'`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const checkCompanyTypeMappingFkYdDAO = async(value) => {
    
        return await sequelize.query(`SELECT COUNT(*) as total 
        FROM company_roles_mapping crm
        INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
        WHERE company_key_id = $companykeyId AND cr.company_role_shortname in ('FK','YD')`,

        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const checkOrderProductCountDAO = async(value) => {
    
    return await sequelize.query(`SELECT COUNT(*) as total FROM order_product 
    WHERE product_id = $productId AND order_id= $pOrderId AND is_deleted = 0;`,

    {
        bind: value,
        type: QueryTypes.SELECT
    }
);
}

const insertDataOrderProductDAO = async(value) => {
    
    return await sequelize.query(`INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom,
        GLM, MPG, GPG, blend_percentage,created_by)
     VALUES ((select max(order_product_id) from order_product) + 1, $pOrderId, $productId, $productDescription, $productQty, $productUom, 
        $pGlm}', $pMpg', $pGpg, $blendPercentage, $userId)`,

    {
        bind: value,
        type: QueryTypes.INSERT
    }
);
}

const getCompanyTypeShortName = async(value) => {
    
    return await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id='${companykey_id}`,

    {
        bind: value,
        type: QueryTypes.SELECT
    }
);
}


const saveProductTypeIds = async(value) => {

    return await sequelize.query(`DROP TABLE IF EXISTS t_product_type_ids;
    CREATE TEMPORARY TABLE t_product_type_ids (t_product_type_id int);
    
    INSERT INTO t_product_type_ids (t_product_type_id)
    SELECT pam.product_type_id FROM company_type_map ctm
                            INNER JOIN product_access_map pam 
                                ON pam.company_type_id = ctm.company_type_id AND pam.map_type='ORP'
                            WHERE ctm.company_key_id=$companykeyId`,

    {
        bind: value,
        type: QueryTypes.INSERT
    }
);

}

const getCountProductByProductName = async(value) => {

    return await sequelize.query(`SELECT COUNT(*) as total FROM product 
    WHERE product_name = $productName
        AND ((companykey_id is null) OR (company_key_id = $companykeyId))
        AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)
        AND is_deleted = 0`,

    {
        bind: value,
        type: QueryTypes.SELECT
    }
);

}


const getProductIdByProductName = async(value) => {

    return await sequelize.query(`SELECT product_id FROM product 
    WHERE product_name = $productName
    AND ((companykey_id is null) OR (company_key_id = $companykeyId))
    AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)    
    AND is_deleted = 0
    limit 1`,

    {
        bind: value,
        type: QueryTypes.SELECT
    }
);

}

const insertProductByProductName = async(value) => {

    return await sequelize.query(`INSERT INTO product (product_id,product_name, product_description,  product_type_id, product_uom, company_key_id, created_by)
    VALUES ((select max(product_id) from product) + 1, $productName, $productDescription,  $vProductTypeId, $productUom,$companyKeyId, $userId')`,

    {
        bind: value,
        type: QueryTypes.INSERT
    }
);

}


export {getOrderEmailUsersDAO,getOrderProductDAO,getDashboardOrdersDAO,viewOrderDAO, checkOrderExistsDAO, checkOrderPlacedDAO, getOrderIdByOrderNumberDAO, updateOrderDAO, unlinkOrderDAO, deleteOrderDAO, deleteOrderProductDAO, isGarmenterDAO, isFlatknitterOrYarndyeingDAO, updateOrderProductDAO, checkOrderNumberDuplicateDAO,
    getCompanyKeyIdDAO,insertOrderDAO,checkCompanyTypeMappingDAO,checkCompanyTypeMappingFkYdDAO,checkOrderProductCountDAO,
    insertDataOrderProductDAO, getCompanyTypeShortName, saveProductTypeIds,insertProductByProductName,getProductIdByProductName,getCountProductByProductName
};
