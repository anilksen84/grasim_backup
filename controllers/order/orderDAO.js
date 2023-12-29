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

const checkOrderExistsDAO = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM orders
    WHERE 	order_number = $order_number
            AND order_company_key_id = $order_companykeyid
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
    try{
        await sequelize.query(` UPDATE orders
    SET
            order_number = $ordernumber,
            order_company_key_id = $order_companykey_id,
            supplier_company_key_id = $supplier_companykey_id,
            order_date = $orderdate,
            order_expected_date= $orderexpecteddate,
            order_description = $orderdescription,
            modified_date = now(),
            modified_by = $user_id           
    WHERE   order_id = $orderid;
 `,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    } catch (err) {
        console.log("error",err);
    }
    
}

const unlinkOrderDAO = async (value) => {
    await sequelize.query(`UPDATE order_linking 
   SET is_deleted = 1,
       modified_date = now(),
       modified_by = $user_id
   WHERE 	order_id = $orderId
           AND order_company_key_id = $ordercompany_key_id;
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
    console.log("valueeeeeeeeee",value)
    try{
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
    } catch(err) {
        console.log("Erro while deleting the order", err);
    }
}

const deleteOrderProductDAO = async(value) => {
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
export {
    getOrderEmailUsersDAO, checkOrderExistsDAO, checkOrderPlacedDAO, getOrderIdByOrderNumberDAO, updateOrderDAO, unlinkOrderDAO, deleteOrderDAO, deleteOrderProductDAO
};