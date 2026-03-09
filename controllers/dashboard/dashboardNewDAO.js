import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getVolumeKnitsWovenSentOrders = async (value) => {
    console.log('valueeeee',value)
    return await sequelize.query(`
    SELECT 
    'Placed' AS order_status,
    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.created_date), 'YYYY-MM-DD')
            END AS order_month,


    COUNT(DISTINCT o.order_id) AS total_count,

    COUNT(*) FILTER (
        WHERE p.product_classification = 'Knits' AND op.is_deleted = 0 
        ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
    ) AS total_knits,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = 'Knits' and op.product_uom = 'kg'
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN op.product_qty/1000 ELSE 0
        END
    ) AS knits_volume,

    COUNT(*) FILTER (
        WHERE p.product_classification = 'Woven' AND op.is_deleted = 0
        ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
    ) AS total_woven,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = 'Woven' and op.product_uom = 'Meter'
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN op.product_qty ELSE 0
        END
    ) AS woven_volume,

    COUNT(*) FILTER (
        WHERE (p.product_classification IS NULL OR p.product_classification IN ('Unknown','cannot be determined','NA','#N/A') 
     ) AND op.is_deleted = 0
    ) AS total_na,

    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) and op.is_deleted = 0 
                
            THEN op.product_qty ELSE 0
        END
    ) AS volume_na,

    SUM(
        CASE WHEN op.is_deleted = 0 THEN op.product_qty ELSE 0 END
    ) AS total_volume

FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id AND op.is_deleted = 0
LEFT JOIN product p        ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0

WHERE o.order_company_key_id = $companyId
  AND o.is_deleted = 0
  AND o.order_status IN ('Fulfilled','Partially Fulfilled','Placed')
  AND ( p.product_classification IS NULL OR p.product_classification = $productClassification )
  AND (
    $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (
        o.created_date >= CAST($fromDate::DATE AS DATE)  
        AND o.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
    )
)
     ${value?.productClassification && value.productClassification !== '' ? "  AND ( p.product_classification IS NULL OR p.product_classification = $productClassification )" : ""}
${value?.blendPercentage && value.blendPercentage > 0 ? " AND o.order_id IN (SELECT order_id FROM order_product WHERE blend_percentage = $blendPercentage)" : ""}
${value?.supplierType && value.supplierType > 0 ? " AND o.supplier_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
${value?.supplierName && value.supplierName !== '' ? " AND o.supplier_company_key_id = ANY (STRING_TO_ARRAY($supplierName::varchar, ',')::int[])" : ""}
${value?.birlaFibreName && value.birlaFibreName !== '' ? " AND o.order_id IN (SELECT op2.order_id FROM order_product op2 LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id AND op2.is_deleted = 0 AND p2.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::varchar, ',')))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}

GROUP BY 
    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.created_date), 'YYYY-MM-DD')
            END 

	
	UNION ALL 
	SELECT 
            o.order_status,
            CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.created_date), 'YYYY-MM-DD')
            END AS order_month,

            COUNT(DISTINCT o.order_id) AS total_count,
         

    COUNT(DISTINCT CASE
        WHEN op.is_deleted = 0 AND p.product_classification = 'Knits'
        ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
        THEN op.order_product_id 
      END) AS total_knits,
        

             SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                         AND p.product_classification = 'Knits' and o.order_status = 'Fulfilled' and op.product_uom = 'kg'
                         ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                         
                    THEN op.product_qty/1000
                    
                    WHEN op.is_deleted = 0 
                    AND p.product_classification = 'Knits' and o.order_status = 'Partially Fulfilled'
                    ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                        THEN (select SUM(sp.product_qty_received)from shipment_product sp JOIN order_shipments os
                        ON os.shipment_id = sp.shipment_id where os.order_id = o.order_id and sp.is_deleted = 0)

                    ELSE 0
                END
            ) AS knits_volume,

           
            
            COUNT(DISTINCT CASE
                WHEN op.is_deleted = 0 AND p.product_classification = 'Woven'
                ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                THEN op.order_product_id  
              END) AS total_woven,

            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                         AND p.product_classification = 'Woven' and o.order_status = 'Fulfilled' and op.product_uom = 'Meter'
                         ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                    THEN op.product_qty
                   
                    WHEN op.is_deleted = 0 
                    AND p.product_classification = 'Woven' and o.order_status = 'Partially Fulfilled' and op.product_uom = 'Meter'
                    ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                        THEN (select SUM(sp.product_qty_received)from shipment_product sp JOIN order_shipments os
                        ON os.shipment_id = sp.shipment_id where os.order_id = o.order_id and sp.is_deleted = 0)
                    ELSE 0
                END
            ) AS woven_volume,
        COUNT(*) FILTER (
                WHERE (p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') ) AND op.is_deleted = 0
               
            ) AS total_na,           

            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                         AND (p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A'))
                         
                    THEN op.product_qty
                    ELSE 0
                END
            ) AS volume_na,

            
            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                        THEN op.product_qty
                    ELSE 0
                END
            ) AS total_volume


        FROM orders o
        LEFT JOIN order_product op ON op.order_id = o.order_id AND op.is_deleted = 0
        LEFT JOIN product p ON p.product_id = op.product_id
        JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
       -- LEFT JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
		-- LEFT JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
        
        WHERE o.order_company_key_id = $companyId
          AND o.is_deleted = 0
          AND o.order_status != 'Cancelled'
          AND o.order_status != 'Open'
		  AND o.order_status != 'Placed'
         
          AND (
            $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
            OR (
                o.created_date >= CAST($fromDate::DATE AS DATE)  
                AND o.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
            )
        )
        ${value?.productClassification && value.productClassification !== '' ? " AND ( p.product_classification IS NULL OR p.product_classification = $productClassification )" : ""}
        ${value?.blendPercentage && value.blendPercentage > 0 ? " AND o.order_id IN (SELECT order_id FROM order_product WHERE blend_percentage = $blendPercentage)" : ""}
        ${value?.supplierType && value.supplierType > 0 ? " AND o.supplier_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
        ${value?.supplierName && value.supplierName !== '' ? " AND o.supplier_company_key_id = ANY (STRING_TO_ARRAY($supplierName::varchar, ',')::int[])" : ""}
        ${value?.birlaFibreName && value.birlaFibreName !== '' ? " AND o.order_id IN (SELECT op2.order_id FROM order_product op2 LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id AND op2.is_deleted = 0 AND p2.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::varchar, ',')))" : ""}
        ${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
         
         GROUP BY o.order_status,
            CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.created_date), 'YYYY-MM-DD')
            END;
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getBirlaWiseCountSentOrders = async (value) => {
    console.log('test12',value)
    return await sequelize.query(`
    SELECT 
    'Placed' as order_status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
INNER JOIN orders o 
    ON o.order_id = op.order_id AND o.is_deleted = 0
WHERE o.order_company_key_id = $companyId and o.order_status IN ('Fulfilled','Partially Fulfilled','Placed')
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getBirlaWiseCountFulfilledSentOrders = async (value) => {
    console.log('test12',value)
    return await sequelize.query(`
    SELECT 
    'Fulfilled' as order_status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
INNER JOIN orders o 
    ON o.order_id = op.order_id AND o.is_deleted = 0
WHERE o.order_company_key_id = $companyId and o.order_status IN ('Fulfilled')
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getBirlaWiseCountPartFulfilledSentOrders = async (value) => {
    console.log('test12',value)
    return await sequelize.query(`
    SELECT 
    'Partially Fulfilled' as order_status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
INNER JOIN orders o 
    ON o.order_id = op.order_id AND o.is_deleted = 0
WHERE o.order_company_key_id = $companyId and o.order_status IN ('Partially Fulfilled')
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getBirlaWiseCountCancelledSentOrders = async (value) => {
    console.log('test12',value)
    return await sequelize.query(`
    SELECT 
    'Cancelled' as order_status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
INNER JOIN orders o 
    ON o.order_id = op.order_id AND o.is_deleted = 0
WHERE o.order_company_key_id = $companyId and o.order_status IN ('Cancelled')
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getVolumeKnitsWovenReceviedOrders = async (value) => {
    return await sequelize.query(`
        SELECT 
            o.order_status,
            CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.order_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
            END AS order_month,

            COUNT(o.order_status) AS total_count,

            COUNT(DISTINCT o.order_id) FILTER (
                WHERE EXISTS (
                    SELECT 1
                    FROM order_product op2
                    LEFT JOIN product p2 ON p2.product_id = op2.product_id
                    WHERE op2.order_id = o.order_id 
                      AND op2.is_deleted = 0
                      AND p2.product_classification = $knitProdClass
                      ${value?.productClassification ? "AND p2.product_classification = $productClassification" : ""}
                )
            ) AS total_knits,

            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                         AND p.product_classification = $knitProdClass
                         ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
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
                      AND p2.product_classification = $wovenProdClass
                      ${value?.productClassification ? "AND p2.product_classification = $productClassification" : ""}
                )
            ) AS total_woven,

            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                         AND p.product_classification = $wovenProdClass
                         ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
                    THEN op.product_qty
                    ELSE 0
                END
            ) AS woven_volume,
            SUM(
                CASE 
                    WHEN op.is_deleted = 0 
                        THEN op.product_qty
                    ELSE 0
                END
            ) AS total_volume

        FROM orders o
        LEFT JOIN order_product op ON op.order_id = o.order_id AND op.is_deleted = 0
        LEFT JOIN product p ON p.product_id = op.product_id
        ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}

        WHERE o.supplier_company_key_id = 224 
          AND o.is_deleted = 0
          AND o.order_status != 'Cancelled'
          AND o.order_status != 'Open'
          AND (
              $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
              OR (
                  o.order_date >= CAST($fromDate::DATE AS DATE)  
                  AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
              )
          )
          ${value?.productClassification && value.productClassification !== '' ? " AND ( p.product_classification IS NULL OR p.product_classification = $productClassification )" : ""}
          ${value?.blendPercentage && value.blendPercentage > 0 ? " AND o.order_id IN (SELECT order_id FROM order_product WHERE blend_percentage = $blendPercentage)" : ""}
          ${value?.supplierType && value.supplierType > 0 ? " AND o.supplier_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
          ${value?.supplierName && value.supplierName !== '' ? " AND o.supplier_company_key_id = ANY (STRING_TO_ARRAY($supplierName::varchar, ',')::int[])" : ""}
          ${value?.birlaFibreName && value.birlaFibreName !== '' ? " AND o.order_id IN (SELECT op2.order_id FROM order_product op2 LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id AND op2.is_deleted = 0 AND p2.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::varchar, ',')))" : ""}

        GROUP BY o.order_status,
            CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', o.order_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
            END;
    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const getBirlaWiseCountReceivedOrders = async (value) => {
    return await sequelize.query(`
    SELECT 
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', o.order_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', o.order_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', o.order_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, o.order_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
INNER JOIN orders o 
    ON o.order_id = op.order_id AND o.is_deleted = 0
WHERE o.supplier_company_key_id = $companyId
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};


const getBirlaWiseCountDispatchShipment = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalDispatchedShipments' AS Status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN shipment_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.seller_company_key_id = $companyId
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

UNION ALL 

SELECT 'AcceptedShipments' AS Status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN shipment_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE  s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

UNION ALL 

SELECT 'ShippedShipments' AS Status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN shipment_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE   s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 AND s.seller_company_key_id = $companyId
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

UNION ALL 

SELECT 'Cancelled' AS Status,
    COUNT(p.birla_fibre_name) AS total_fibre_count,
    p.birla_fibre_name,
    p.product_classification,
    CASE 
        WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
        WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
        WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
        ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
    END AS time_bucket
FROM product p
LEFT JOIN shipment_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE    s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          o.order_date >= CAST($fromDate::DATE AS DATE)  
          AND o.order_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
      )
  )
  AND (
      $productClassification::VARCHAR IS NULL 
      OR p.product_classification ILIKE CONCAT('%', $productClassification::VARCHAR, '%')
  )
  AND (
      CAST($blendPercentage AS INTEGER) = 0 
      OR op.blend_percentage = CAST($blendPercentage AS INTEGER)
  )
  ${value?.supplierType && value.supplierType > 0 ? 
     "AND o.order_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND o.order_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
ORDER BY time_bucket, p.product_classification, p.birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};


export default {
    getVolumeKnitsWovenSentOrders,
    getBirlaWiseCountSentOrders,
    getBirlaWiseCountReceivedOrders,
    getVolumeKnitsWovenReceviedOrders,
    getBirlaWiseCountCancelledSentOrders,
    getBirlaWiseCountPartFulfilledSentOrders,
    getBirlaWiseCountFulfilledSentOrders,
    getBirlaWiseCountDispatchShipment  
};
