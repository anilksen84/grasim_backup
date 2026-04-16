import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getInventroyRecordsageingWiseKnitProduct = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_name,  
    p.product_classification,
    ROUND( CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3) 
            THEN  (sl.product_qty)/1000
        
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3) 
             THEN  (sl.product_qty)

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3) 
            THEN  (sl.product_qty)/1000
        
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3) 
             THEN  (sl.product_qty)
            ELSE 0
        END, 3) AS product_qty,
    ROUND( 
    CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3) 
            THEN  (sl.product_qty - sl.product_consume_qty)/1000
        
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3) 
             THEN  (sl.product_qty - sl.product_consume_qty)

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3) 
            THEN  (sl.product_qty - sl.product_consume_qty)/1000
        
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3) 
            THEN  (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END,3) AS qty_remaining,
    TO_CHAR(s.received_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    sl.blend_percentage,
    CASE 
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '30 days' THEN '0-30'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '60 days' THEN '30-60'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '90 days' THEN '60-90'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '180 days' THEN '90-180'
      ELSE '>180'
    END AS aging_bucket
FROM stock_lots sl
JOIN product p ON p.product_id = sl.product_id
JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
    --UNION
    --SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
${(value?.companyType == 2 || value?.companyType == 3) ? " " : " AND p.product_classification = 'Knit'"}  

and  LOWER(sl.product_uom) IN ('kg','metric ton')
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
   ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
ORDER BY p.birla_fibre_name, sl.created_date DESC;
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getInventroyRecordsageingWiseWovenProduct = async (value) => {
   // console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
    p.birla_fibre_name AS fibre_name,
    p.product_name,
    sl.product_qty,
    ROUND((sl.product_qty - sl.product_consume_qty),3) AS qty_remaining,
    TO_CHAR(s.received_date, 'YYYY-MM-DD') AS received_date,
    sl.product_uom AS unit,
    sl.blend_percentage,
     p.product_classification,
    CASE 
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '30 days' THEN '0-30'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '60 days' THEN '30-60'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '90 days' THEN '60-90'
      WHEN sl.created_date >= CURRENT_DATE - INTERVAL '180 days' THEN '90-180'
      ELSE '>180'
    END AS aging_bucket
FROM stock_lots sl
JOIN product p ON p.product_id = sl.product_id
JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id 
    FROM vw_companies 
    WHERE company_key_id = $companyId 
   -- OR parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0 
${(value?.companyType == 2 || value?.companyType == 3) ? " " : " AND p.product_classification = 'Woven'"}  
-- AND p.product_classification = 'Woven' 
AND LOWER(sl.product_uom) = 'meter'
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
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
ORDER BY p.birla_fibre_name, sl.created_date DESC;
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
    ROUND(SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN sl.product_qty/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN sl.product_qty

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN sl.product_qty/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN sl.product_qty

		WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven' and ( $companyType != 2 OR $companyType != 3)
            THEN sl.product_qty
            ELSE 0
        END
    ),3) AS quantityReceived,
	
	ROUND(SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)

            WHEN LOWER(sl.product_uom) = 'kg'
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_consume_qty)

		WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven' and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)
            ELSE 0
        END
    ),3) AS quantityConsumed,
	
   ROUND( SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_qty - sl.product_consume_qty)


		WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven' and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END
    ),3) AS quantityRemaining
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
--LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
   -- UNION
   -- SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0
-- AND p.product_classification IN ('Knit','Woven')
${(value?.companyType == 2 || value?.companyType == 3) ? " AND LOWER(sl.product_uom) IN ('kg','metric ton')  " : "AND p.product_classification IN ('Knit','Woven')"} 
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
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}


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
    ROUND( SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg'  AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN sl.product_qty/1000
            WHEN LOWER(sl.product_uom) = 'metric ton'  AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3) 
            THEN sl.product_qty

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN sl.product_qty/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3) 
            THEN sl.product_qty

		    WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven' and ( $companyType != 2 OR $companyType != 3)
            THEN sl.product_qty
            ELSE 0
        END
    ),3) AS quantityReceived,
	
	ROUND( SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)

            WHEN LOWER(sl.product_uom) = 'kg' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton'
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_consume_qty)

		WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_consume_qty)
            ELSE 0
        END
    ),3) AS quantityConsumed,
	
    ROUND( SUM(
        CASE 
            WHEN LOWER(sl.product_uom) = 'kg' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' AND LOWER(p.product_classification) = 'knit'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)

            WHEN LOWER(sl.product_uom) = 'kg'
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_qty - sl.product_consume_qty)/1000
            WHEN LOWER(sl.product_uom) = 'metric ton' 
            and ( $companyType = 2 OR $companyType = 3)
            THEN (sl.product_qty - sl.product_consume_qty)

		WHEN LOWER(sl.product_uom) = 'meter' AND LOWER(p.product_classification) = 'woven'
            and ( $companyType != 2 OR $companyType != 3)
            THEN (sl.product_qty - sl.product_consume_qty)
            ELSE 0
        END
    ),3) AS quantityRemaining
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE sl.company_key_id IN (
    SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyId
   -- UNION
   -- SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
)
AND (sl.product_qty - sl.product_consume_qty) > 0
${(value?.companyType == 2 || value?.companyType == 3) ? " AND LOWER(sl.product_uom) IN ('kg', 'metric ton') " : "AND p.product_classification IN ('Knit','Woven')"} 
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
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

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
