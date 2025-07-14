import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// Sent Orders Details


const getAllCount = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`SELECT 
    DATE_TRUNC('month', order_date) AS order_month,
    order_status,
    COUNT(order_status) AS total_orders,
    COUNT(DISTINCT supplier_company_key_id) AS unique_supplier_count
FROM orders
WHERE 
    order_company_key_id = 224 
    AND is_deleted = 0
GROUP BY 
DATE_TRUNC('month', order_date), 
    order_status
ORDER BY 
    order_month ASC;


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


export default {
  
    getAllCount,
    
}