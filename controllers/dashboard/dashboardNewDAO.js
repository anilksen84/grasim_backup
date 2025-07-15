import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// Sent Orders Details


const getAllCount = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`SELECT 
    o.order_status,
	    DATE_TRUNC('year', order_date) AS order_month,
    COUNT(order_status) AS total_count,


    COUNT(DISTINCT o.order_id) FILTER (
        WHERE EXISTS (
            SELECT 1
            FROM order_product op2
            LEFT JOIN product p2 ON p2.product_id = op2.product_id
            WHERE op2.order_id = o.order_id 
              AND op2.is_deleted = 0
              AND p2.product_classification = 'Knit'
        )
    ) AS total_knits,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = 'Knit'
            THEN op.product_qty
            ELSE 0
        END
    ) AS knits_volume,
	
	COUNT(DISTINCT o.order_id) FILTER (
        WHERE EXISTS (
            SELECT 1
            FROM order_product op2
            LEFT JOIN product p2 ON p2.product_id = op2.product_id
            WHERE op2.order_id = o.order_id 
              AND op2.is_deleted = 0
              AND p2.product_classification = 'Woven'
        )
    ) AS total_woven,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = 'Woven'
            THEN op.product_qty
            ELSE 0
        END
    ) AS woven_volume
	

FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
LEFT JOIN product p ON p.product_id = op.product_id

WHERE o.order_company_key_id = 224 
  AND o.is_deleted = 0
GROUP BY o.order_status,
DATE_TRUNC('year', order_date);


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


export default {
  
    getAllCount,
    
}