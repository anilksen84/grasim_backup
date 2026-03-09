import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getInventroyRecordsageingWiseKnitProduct = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_name,
    sl.product_qty,
    (sl.product_qty - sl.product_consume_qty) AS qty_remaining,
    TO_CHAR(sl.created_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    CASE 
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) <= 30 THEN '0-30'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 31 AND 60 THEN '30-60'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 61 AND 90 THEN '60-90'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 91 AND 180 THEN '90-180'
      ELSE '>180'
    END AS aging_bucket
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
AND p.product_classification = 'Knits'
ORDER BY p.birla_fibre_name, sl.created_date DESC
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getInventroyRecordsageingWiseWovenProduct = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_name,
    sl.product_qty,
    (sl.product_qty - sl.product_consume_qty) AS qty_remaining,
    TO_CHAR(sl.created_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    CASE 
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) <= 30 THEN '0-30'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 31 AND 60 THEN '30-60'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 61 AND 90 THEN '60-90'
      WHEN EXTRACT(DAY FROM CURRENT_DATE - sl.created_date) BETWEEN 91 AND 180 THEN '90-180'
      ELSE '>180'
    END AS aging_bucket
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
AND p.product_classification = 'Woven'
ORDER BY p.birla_fibre_name, sl.created_date DESC
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};




export default {
    getInventroyRecordsageingWiseKnitProduct,
    getInventroyRecordsageingWiseWovenProduct
   
};
