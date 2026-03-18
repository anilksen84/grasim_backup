import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getInventroyRecordsageingWiseKnitProduct = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_name,
   -- sl.product_qty,
     CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN  (sl.product_qty)/1000
        
             WHEN LOWER(p.product_uom) = 'metric ton' THEN  (sl.product_qty)
            ELSE 0
        END AS product_qty,
    CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN  (sl.product_qty - sl.product_consume_qty)/1000
        
             WHEN LOWER(p.product_uom) = 'metric ton' THEN  (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END AS qty_remaining,
   -- (sl.product_qty - sl.product_consume_qty) AS qty_remaining,
    TO_CHAR(s.received_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    sl.blend_percentage,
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
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
AND p.product_classification = 'Knits' and  (LOWER(sl.product_uom) = 'kg' OR LOWER(sl.product_uom) = 'metric ton')
AND (
        CAST($blendPercentage AS INTEGER) = 0 
        OR sl.blend_percentage = CAST($blendPercentage AS INTEGER)
    )
    ${value?.supplierType && value.supplierType > 0 ? 
        "AND sl.supplier_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
    ${value?.supplierName && value.supplierName != '' ? 
        "AND sl.supplier_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
    ${value?.birlaFibreName && value.birlaFibreName != '' ? 
        "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
    ${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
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
    TO_CHAR(s.received_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    sl.blend_percentage,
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
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
AND p.product_classification = 'Woven' and  LOWER(sl.product_uom) = 'meter'
AND (
        CAST($blendPercentage AS INTEGER) = 0 
        OR sl.blend_percentage = CAST($blendPercentage AS INTEGER)
    )
    ${value?.supplierType && value.supplierType > 0 ? 
        "AND sl.supplier_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
    ${value?.supplierName && value.supplierName != '' ? 
        "AND sl.supplier_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
    ${value?.birlaFibreName && value.birlaFibreName != '' ? 
        "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
    ${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
ORDER BY p.birla_fibre_name, sl.created_date DESC
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getInventroyTotalRecordsVspWise = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
   -- p.birla_fibre_name AS fibre_name,
    p.product_classification,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN sl.product_qty/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN sl.product_qty
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN sl.product_qty
            ELSE 0
        END
    ) AS quantityReceived,
	
	SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN (sl.product_consume_qty)
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN (sl.product_consume_qty)
            ELSE 0
        END
    ) AS quantityConsumed,
	
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN (sl.product_qty - sl.product_consume_qty)
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END
    ) AS quantityRemaining
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0
AND LOWER(p.product_classification) IN ('knits','woven')
GROUP BY  p.product_classification
ORDER BY  p.product_classification;
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getInventroyRecordsBirlaFibreWise = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
   SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_classification,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN sl.product_qty/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN sl.product_qty
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN sl.product_qty
            ELSE 0
        END
    ) AS quantityReceived,
	
	SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN (sl.product_consume_qty)
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN (sl.product_consume_qty)
            ELSE 0
        END
    ) AS quantityConsumed,
	
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' 
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(p.product_uom) = 'metric ton' 
            THEN (sl.product_qty - sl.product_consume_qty)
		WHEN LOWER(p.product_uom) = 'meter' 
            THEN (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END
    ) AS quantityRemaining
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0
AND LOWER(p.product_classification) IN ('knits','woven')
GROUP BY  p.birla_fibre_name,p.product_classification
ORDER BY  p.birla_fibre_name,p.product_classification;
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};




export default {
    getInventroyRecordsageingWiseKnitProduct,
    getInventroyRecordsageingWiseWovenProduct,
    getInventroyTotalRecordsVspWise,
    getInventroyRecordsBirlaFibreWise
   
};
