import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getOrderEmailUsersDAO = async (order_id) => {
    return await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
                    else email  end) as email FROM users WHERE company_key_id IN 
                (SELECT order_company_key_id FROM orders WHERE order_id=$1)  and is_deleted =0 and is_active= 1  and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com')
            UNION
            SELECT 
                (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
                    else email
                end) as email    
            FROM users WHERE company_key_id IN 
                (SELECT supplier_company_key_id FROM orders WHERE order_id=$1)   and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com');
    `, {
        bind: [order_id],
        type: QueryTypes.SELECT
    }
    );
}

const checkOrderExistsDAO = async (order_number, order_companykeyid) => {
   
    return await sequelize.query(`SELECT COUNT(*) FROM orders
                                    WHERE 	order_number = $1
                                            AND order_company_key_id = $2
                                            AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: [order_number, order_companykeyid],
            type: QueryTypes.SELECT
        });
}

const checkOrderPlacedDAO = async (order_number, order_companykeyid) => {
    return await sequelize.query(`SELECT is_order_placed FROM orders 
                                    WHERE 	order_number = $1
                                        AND order_company_key_id = $2
                                        AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: [order_number, order_companykeyid],
            type: QueryTypes.SELECT
        });
}

const getOrderIdByOrderNumberDAO = async (order_number, order_companykeyid) => {
    return await sequelize.query(`SELECT order_id FROM orders
                                    WHERE 	order_number = $1
                                    AND order_company_key_id = $2
                                    AND is_deleted = 0 AND is_cancelled = 0`,
        {
            bind: [order_number, order_companykeyid],
            type: QueryTypes.SELECT
        });
}

const updateOrderDAO = async (data) => {
    console.log("data", data)
    await sequelize.query(` UPDATE orders
            SET
                    order_number = $1,
                    order_company_key_id = $2,
                    supplier_company_key_id = $3,
                    order_date = $4,
                    order_expected_date= $5,
                    order_description = $6,
                    modified_date = now(),
                    modified_by = $7           
            WHERE   order_id = $8; `,
        {
            bind: data,
            type: QueryTypes.UPDATE
        });
}

const unlinkOrderDAO = async (user_id, orderid, ordercompany_key_id) => {
    await sequelize.query(`UPDATE order_linking 
                            SET is_deleted = 1,
                                modified_date = now(),
                                modified_by = $1
                            WHERE 	order_id = $2
                                    AND order_company_key_id = $3;`,
        {
        bind: [user_id, orderid, ordercompany_key_id],
        type: QueryTypes.UPDATE
    });
    // update column is_linked in table order
    await sequelize.query(`     
                UPDATE orders
                SET is_linked = 0,
                    asset_id = NULL,
                    modified_date = now(),
                    modified_by = $1
                WHERE 	order_id = $2
                        AND order_company_key_id = $3;`, 
        {
        bind: [user_id, orderid, ordercompany_key_id],
        type: QueryTypes.UPDATE
    })
}

const deleteOrderDAO = async(data) => {
    try{
        await sequelize.query(`UPDATE orders
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $2
        WHERE order_id = $1`, {
            bind: data,
            type: QueryTypes.UPDATE
        })
        
        await sequelize.query(`UPDATE order_product 
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $2
        WHERE order_id = $1`, {
            bind: data,
            type: QueryTypes.UPDATE
        })
        
        await sequelize.query(`UPDATE order_linking 
        SET is_deleted = 1,
            modified_date = now(),
            modified_by = $2
        WHERE order_id = $1`, 
        {
            bind: data,
            type: QueryTypes.UPDATE
        })
    } catch(err) {
        console.log("Erro while deleting the order", err);
    }
}

export {
    getOrderEmailUsersDAO, checkOrderExistsDAO, checkOrderPlacedDAO, getOrderIdByOrderNumberDAO, updateOrderDAO, unlinkOrderDAO, deleteOrderDAO
};