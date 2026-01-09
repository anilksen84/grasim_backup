import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// Sent Orders Details


const getSentOrderknitsStatus = async (value) => {
    console.log('weHere',value)
    return await sequelize.query(`
    
    SELECT 
     co.order_status,
   -- COUNT(DISTINCT co.order_id) AS total_orders,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Knit') AS total_knits,
     COUNT(*) FILTER (WHERE p.product_classification = 'Knit' AND op.is_deleted = 0) AS total_knits,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Woven') AS total_woven,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'NA') AS total_na,
   SUM(
    CASE 
    WHEN p.product_classification = 'Knit' AND op.is_deleted = 0  AND LOWER(op.product_uom) = 'pieces'
    THEN op.product_qty

    WHEN p.product_classification = 'Knit' and LOWER(op.product_uom) = 'kg' AND op.is_deleted = 0 
    THEN op.product_qty / 1000
        ELSE 0
    END
) AS knits_volume
FROM (
    SELECT 
        o.order_id,
        o.order_status,o.order_date,
        o.supplier_company_key_id
        
    FROM orders o
    WHERE o.order_company_key_id = $companyId
      AND o.is_deleted = 0
      AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
-- JOIN order_shipments os ON os.order_id = co.order_id and os.is_deleted = 0
where op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND co.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
GROUP BY co.order_status;`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getSentOrderknitsPPStatus = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`    
    SELECT  
    CASE 
    WHEN o.order_status = 'Partially Fulfilled' THEN 'pp_status'
    ELSE o.order_status
END AS order_status, 
    
    SUM(op.product_qty) AS total_order_qty,
    SUM(sp.product_qty) AS total_shipment_qty,
    SUM(sp.product_qty_received) AS total_received_qty,
    (SUM(op.product_qty) - SUM(sp.product_qty_received)) AS pending_qty
FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
Join product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId  and  p.product_classification = 'Knit'
  AND o.order_status = 'Partially Fulfilled'
and op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
group by o.order_status`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSentOrderNaStatus = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`SELECT 
    co.order_status,

    -- total NA count (all UOMs together)
    COUNT(*) FILTER (
        WHERE p.product_classification IS NULL OR  p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
          AND op.is_deleted = 0
    ) AS total_na,

    -- overall NA volume
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
            THEN op.product_qty
            ELSE 0
        END
    ) AS volume_na,

    -- NA volume for KG
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
              AND op.product_uom = 'kg'
            THEN op.product_qty/1000
		
		WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
              AND op.product_uom = 'Metric Ton'
            THEN op.product_qty 
            ELSE 0
        END
    ) AS volume_na_KG,

    -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
              AND op.product_uom = 'Meter'
            THEN op.product_qty
            ELSE 0
        END
    ) AS volume_na_Meter,
	
	  -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
              AND LOWER(op.product_uom) = 'pieces'
            THEN op.product_qty
            ELSE 0
        END
    ) AS volume_na_Pieces,
	
	
	SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
              AND op.product_uom is null
            THEN op.product_qty
            ELSE 0
        END
    ) AS volume_na_Null

FROM (
    SELECT 
        o.order_id,
        o.order_status,
        o.order_date,
        o.supplier_company_key_id
        
    FROM orders o
    WHERE o.order_company_key_id = $companyId
      AND o.is_deleted = 0
      AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE op.is_deleted = 0

AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND co.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
GROUP BY co.order_status
ORDER BY co.order_status;


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSentOrderNaPPStatus = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`
    
    SELECT  
    CASE 
    WHEN o.order_status = 'Partially Fulfilled' THEN 'pp_status'
    ELSE o.order_status
END AS order_status,
    
    SUM(op.product_qty) AS total_order_qty,
    SUM(sp.product_qty) AS total_shipment_qty,
    SUM(sp.product_qty_received) AS total_received_qty,
    (SUM(op.product_qty) - SUM(sp.product_qty_received)) AS pending_qty
FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
Join product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId  and  p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
  AND o.order_status = 'Partially Fulfilled'
and op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
group by o.order_status`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSentOrderWovenStatus = async (value) => {
    return await sequelize.query(`SELECT 
     co.order_status,
   -- COUNT(DISTINCT co.order_id) AS total_orders,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Knit') AS total_knits,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Woven') AS total_woven,
    COUNT(*) FILTER (WHERE p.product_classification = 'Woven' AND op.is_deleted = 0) AS total_woven,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'NA') AS total_na,
    SUM(
        CASE 
        WHEN p.product_classification = 'Woven' 
                   
           
            THEN op.product_qty
            ELSE 0
        END
    ) AS woven_volume
FROM (
    SELECT 
        o.order_id,
        o.order_status,o.order_date,
        o.supplier_company_key_id
       
    FROM orders o
    WHERE o.order_company_key_id = $companyId
      AND o.is_deleted = 0
      AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
JOIN order_shipments os ON os.order_id = co.order_id and os.is_deleted = 0
where op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND co.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
GROUP BY co.order_status;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getSentOrderWovenPPStatus = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`
    
    SELECT  
    CASE 
    WHEN o.order_status = 'Partially Fulfilled' THEN 'pp_status'
    ELSE o.order_status
END AS order_status,
    
    SUM(op.product_qty) AS total_order_qty,
    SUM(sp.product_qty) AS total_shipment_qty,
    SUM(sp.product_qty_received) AS total_received_qty,
    (SUM(op.product_qty) - SUM(sp.product_qty_received)) AS pending_qty
FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id and op.is_deleted = 0
JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
Join product p ON p.product_id = op.product_id and p.is_deleted = 0
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId  and  p.product_classification = 'Woven'
  AND o.order_status = 'Partially Fulfilled'
and op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
group by o.order_status`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const uniqueSuppliersCount = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_status,
    COUNT(DISTINCT o.order_id) AS total_orders,
    COUNT(DISTINCT o.supplier_company_key_id) AS unique_supplier_count
FROM orders o
JOIN order_product op ON op.order_id = o.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId 
  AND o.is_deleted = 0 and o.order_status != 'Open' 
  
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification && value.productClassification !== '') ? "AND o.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}
${(value?.blendPercentage && value.blendPercentage > 0) ? " AND o.order_id IN (select order_id from order_product where blend_percentage = $blendPercentage)" : ""}
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND o.order_id IN (select op2.order_id FROM order_product op2  LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id  AND op2.is_deleted = 0  AND p2.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,',')))" : ""}
${(value?.productType && value.productType !== '') ? "AND o.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_type_id = $productType)" : ""}
GROUP BY o.order_status
UNION ALL
SELECT 
    'total_orders' AS order_status,
    COUNT(DISTINCT o.order_id),
    COUNT(DISTINCT o.supplier_company_key_id)
FROM orders o
JOIN order_product op ON op.order_id = o.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name AND bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId 
  AND o.is_deleted = 0 and o.order_status != 'Open'
  
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification && value.productClassification !== '') ? "AND o.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}
${(value?.blendPercentage && value.blendPercentage > 0) ? " AND o.order_id IN (select order_id from order_product where blend_percentage = $blendPercentage)" : ""}
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND o.order_id IN (select op2.order_id FROM order_product op2  LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id  AND op2.is_deleted = 0  AND p2.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,',')))" : ""}
${(value?.productType && value.productType !== '') ? "AND o.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_type_id = $productType)" : ""}
`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(p.birla_fibre_name) as total_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.order_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (	$productClassification::varchar is null 
    OR p.product_classification ilike concat('%',$productClassification::varchar, '%')               
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 'Placed' AS order_status,
    COALESCE(SUM(op.product_qty), 0) as knit_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId
    ${(value?.companyTypeId == 2) ? " AND LOWER(op.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"}
     and o.order_status IN ('Fulfilled','Partially Fulfilled','Placed')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}



const birlaFibreWiseWovenCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 'Placed' AS order_status,
    COALESCE(SUM(op.product_qty), 0) as woven_fibre_count,
    p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Woven' and o.order_status IN ('Fulfilled','Partially Fulfilled','Placed')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}





// Received Orders details

const getReceivedOrderStatus = async (value) => {
    return await sequelize.query(`select order_status,count(order_status) as total from orders
    where supplier_company_key_id = $companyId and is_deleted = 0
    group by order_status;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedOrderknitsStatus = async (value) => {
    return await sequelize.query(`SELECT 
    co.order_status,
  -- COUNT(DISTINCT co.order_id) AS total_orders,
   COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Knit') AS total_knits,
  -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Woven') AS total_woven,
  -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'NA') AS total_na,
   SUM(
       CASE 
           WHEN p.product_classification = 'Knit' AND op.is_deleted = 0
           THEN op.product_qty
           ELSE 0
       END
   ) AS knits_volume
FROM (
   SELECT 
       o.order_id,
       o.order_status,o.order_date,
       o.supplier_company_key_id,
       CASE
           WHEN EXISTS (
               SELECT 1 FROM order_product op2
               JOIN product p2 ON p2.product_id = op2.product_id
               WHERE op2.order_id = o.order_id 
                 AND op2.is_deleted = 0 
                 AND p2.product_classification = 'Knit'
           ) THEN 'Knit'
           WHEN EXISTS (
               SELECT 1 FROM order_product op2
               JOIN product p2 ON p2.product_id = op2.product_id
               WHERE op2.order_id = o.order_id 
                 AND op2.is_deleted = 0 
                 AND p2.product_classification = 'Woven'
           ) THEN 'Woven'
           ELSE 'NA'
       END AS classification
   FROM orders o
   WHERE o.supplier_company_key_id = $companyId
     AND o.is_deleted = 0
     AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
where op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND corder_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY co.order_status; 

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getReceivedOrderNaStatus = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`SELECT 
     co.order_status,
   -- COUNT(DISTINCT co.order_id) AS total_orders,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Knit') AS total_knits,
   -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Woven') AS total_woven,
    COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'NA') AS total_na,
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND op.is_deleted = 0
            THEN op.product_qty
            ELSE 0
        END
    ) AS volume_na
FROM (
    SELECT 
        o.order_id,
        o.order_status,o.order_date,
        o.order_company_key_id,
        CASE
            WHEN EXISTS (
                SELECT 1 FROM order_product op2
                JOIN product p2 ON p2.product_id = op2.product_id
                WHERE op2.order_id = o.order_id 
                  AND op2.is_deleted = 0 
                  AND p2.product_classification = 'Knit'
            ) THEN 'Knit'
            WHEN EXISTS (
                SELECT 1 FROM order_product op2
                JOIN product p2 ON p2.product_id = op2.product_id
                WHERE op2.order_id = o.order_id 
                  AND op2.is_deleted = 0 
                  AND p2.product_classification = 'Woven'
            ) THEN 'Woven'
            ELSE 'NA'
        END AS classification
    FROM orders o
    WHERE o.supplier_company_key_id = $companyId
      AND o.is_deleted = 0
      AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
where op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND co.order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

GROUP BY co.order_status;


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedOrderWovenStatus = async (value) => {
    return await sequelize.query(`SELECT 
    co.order_status,
  -- COUNT(DISTINCT co.order_id) AS total_orders,
  -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Knit') AS total_knits,
   COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'Woven') AS total_woven,
  -- COUNT(DISTINCT co.order_id) FILTER (WHERE co.classification = 'NA') AS total_na,
   SUM(
       CASE 
           WHEN p.product_classification = 'Woven' AND op.is_deleted = 0
           THEN op.product_qty
           ELSE 0
       END
   ) AS woven_volume
FROM (
   SELECT 
       o.order_id,
       o.order_status,o.order_date,
       o.order_company_key_id,
       CASE
           WHEN EXISTS (
               SELECT 1 FROM order_product op2
               JOIN product p2 ON p2.product_id = op2.product_id
               WHERE op2.order_id = o.order_id 
                 AND op2.is_deleted = 0 
                 AND p2.product_classification = 'Knit'
           ) THEN 'Knit'
           WHEN EXISTS (
               SELECT 1 FROM order_product op2
               JOIN product p2 ON p2.product_id = op2.product_id
               WHERE op2.order_id = o.order_id 
                 AND op2.is_deleted = 0 
                 AND p2.product_classification = 'Woven'
           ) THEN 'Woven'
           ELSE 'NA'
       END AS classification
   FROM orders o
   WHERE o.supplier_company_key_id = $companyId
     AND o.is_deleted = 0
     AND o.order_status != 'Open'
) co
JOIN order_product op ON op.order_id = co.order_id AND op.is_deleted = 0
JOIN product p ON p.product_id = op.product_id
where op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (co.order_date >= CAST($fromDate::DATE AS DATE)  
AND co.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND co.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY co.order_status; `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const uniqueSuppliersCountReceviedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    order_status,
    COUNT(order_status) AS total_orders, 
    COUNT(DISTINCT order_company_key_id) AS unique_supplier_count
FROM orders
WHERE supplier_company_key_id = $companyId AND is_deleted = 0 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification) ? "AND orders.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}
${(value?.blendPercentage && value.blendPercentage > 0) ? " AND order_id IN (select order_id from order_product where blend_percentage = $blendPercentage)" : ""}
${(value?.supplierType && value.supplierType > 0) ? " AND order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND order_id IN (select op2.order_id FROM order_product op2  LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = orders.order_id  AND op2.is_deleted = 0  AND p2.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,',')))" : ""}

GROUP BY order_status 
UNION ALL
SELECT 'total_orders',COUNT(order_status),COUNT(DISTINCT order_company_key_id)
FROM orders
WHERE supplier_company_key_id = $companyId AND is_deleted = 0 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification && value.productClassification !== '') ? "AND orders.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}
${(value?.blendPercentage && value.blendPercentage > 0) ? " AND order_id IN (select order_id from order_product where blend_percentage = $blendPercentage)" : ""}
${(value?.supplierType && value.supplierType > 0) ? " AND order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND order_id IN (select op2.order_id FROM order_product op2  LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = orders.order_id  AND op2.is_deleted = 0  AND p2.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,',')))" : ""}

 `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (	$productClassification::varchar is null 
    OR p.product_classification ilike concat('%',$productClassification::varchar, '%')               
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    COALESCE(SUM(op.product_qty), 0) as knit_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId AND p.product_classification = 'Knit'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    COALESCE(SUM(op.product_qty), 0) as woven_fibre_count,
    birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId AND p.product_classification = 'Woven'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.order_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.order_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

// End


const getBirlaFibreNames = async () => {
    return await sequelize.query(`SELECT * from birla_fibre_names where is_deleted = 0 order by birla_fibre_name ;`,  {
        type: QueryTypes.SELECT
    })
}

const getTopSupplierNames = async (value) => {
    return await sequelize.query(`select o.supplier_company_key_id, COUNT(o.supplier_company_key_id) as total, c.company_name from orders o
    JOIN company c ON c.company_id = o.supplier_company_key_id
    where order_company_key_id = $companyId
  
    group by supplier_company_key_id,c.company_name order by total DESC limit 3;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getTopBuyerNames = async (value) => {
    return await sequelize.query(`select s.buyer_company_key_id, COUNT(s.buyer_company_key_id) as total, c.company_name from shipment s
    JOIN company c ON c.company_id = s.buyer_company_key_id
    where s.seller_company_key_id = $companyId
   
    group by s.buyer_company_key_id,c.company_name order by total DESC limit 3;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getDispatchShipmentsknitsStatus = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalDispatchedShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
	SUM(
        CASE 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / 1000
            ELSE 0
        END
    ) AS knits_volume
           --COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'AcceptedShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
           SUM(
        CASE 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / 1000
            ELSE 0
        END
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'ShippedShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
           SUM(
        CASE 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / 1000
            ELSE 0
        END
    ) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
  
    
    
    SELECT 'Cancelled' AS Status,
           COUNT(sp.product_id) AS total_knits,
          SUM(
        CASE 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / 1000
            ELSE 0
        END
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getDispatchShipmentsNaStatus = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalDispatchedShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
          AND sp.is_deleted = 0
    ) AS total_na,

    -- overall NA volume
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na,

    -- NA volume for KG
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'kg'
            THEN sp.product_qty/1000
		
		WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom = 'Metric Ton'
            THEN sp.product_qty 
            ELSE 0
        END
    ) AS volume_na_KG,

    -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'meter'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Meter,
	
	  -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'pieces'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Pieces,
	
	
	SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom is null
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Null
           --COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'AcceptedShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
          AND sp.is_deleted = 0
    ) AS total_na,

    -- overall NA volume
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na,

    -- NA volume for KG
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'kg'
            THEN sp.product_qty/1000
		
		WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom = 'Metric Ton'
            THEN sp.product_qty 
            ELSE 0
        END
    ) AS volume_na_KG,

    -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'meter'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Meter,
	
	  -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'pieces'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Pieces,
	
	
	SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom is null
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Null
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'ShippedShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
          AND sp.is_deleted = 0
    ) AS total_na,

    -- overall NA volume
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na,

    -- NA volume for KG
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'kg'
            THEN sp.product_qty/1000
		
		WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom = 'Metric Ton'
            THEN sp.product_qty 
            ELSE 0
        END
    ) AS volume_na_KG,

    -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'meter'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Meter,
	
	  -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'pieces'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Pieces,
	
	
	SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom is null
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Null
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
  
    
    
    SELECT 'Cancelled' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
          AND sp.is_deleted = 0
    ) AS total_na,

    -- overall NA volume
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na,

    -- NA volume for KG
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'kg'
            THEN sp.product_qty/1000
		
		WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom = 'Metric Ton'
            THEN sp.product_qty 
            ELSE 0
        END
    ) AS volume_na_KG,

    -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'meter'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Meter,
	
	  -- NA volume for Meter
    SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND LOWER(sp.product_uom) = 'pieces'
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Pieces,
	
	
	SUM(
        CASE 
            WHEN (
                p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
            ) AND sp.is_deleted = 0
              AND sp.product_uom is null
            THEN sp.product_qty
            ELSE 0
        END
    ) AS volume_na_Null
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getDispatchShipmentsWovenStatus = async (value) => {
    return await sequelize.query(`   SELECT 'TotalDispatchedShipments' AS Status,
    COUNT(sp.product_id) AS total_woven,
SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty 
     ELSE 0
 END
) AS woven_volume
    --COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


UNION ALL

SELECT 'AcceptedShipments' AS Status,
COUNT(sp.product_id) AS total_woven,
    SUM(
 CASE 
 WHEN p.product_classification = 'Woven' 
 AND sp.is_deleted = 0 
 AND LOWER(sp.product_uom) = 'meter'
 THEN sp.product_qty
     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


UNION ALL

SELECT 'ShippedShipments' AS Status,
COUNT(sp.product_id) AS total_woven,
    SUM(
 CASE 
 WHEN p.product_classification = 'Woven' 
 AND sp.is_deleted = 0 
 AND LOWER(sp.product_uom) = 'meter'
 THEN sp.product_qty
     ELSE 0
 END
) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


UNION ALL



SELECT 'Rejected' AS Status,
COUNT(sp.product_id) AS total_woven,
   SUM(
 CASE 
 WHEN p.product_classification = 'Woven' 
 AND sp.is_deleted = 0 
 AND LOWER(sp.product_uom) = 'meter'
 THEN sp.product_qty

     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const birlaFibreWiseCountDispatchedShipments = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
GROUP BY p.birla_fibre_name;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenCountDispatchedShipments = async (value) => {
    return await sequelize.query(`SELECT  'TotalDispatchedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Woven' and (s.is_received = 1 OR s.is_shipped = 1)
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'AcceptedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Woven' and s.is_received = 1 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'ShippedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Woven' and s.is_received = 0
    and is_cancelled = 0 and is_shipped = 1 and is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitCountDispatchedShipments = async (value) => {
    return await sequelize.query(`SELECT  'TotalDispatchedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Knit' and (s.is_received = 1 OR s.is_shipped = 1)
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'AcceptedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Knit' and s.is_received = 1 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'ShippedShipments' AS Status,
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId AND p.product_classification = 'Knit' and s.is_received = 0
    and is_cancelled = 0 and is_shipped = 1 and is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const uniqueSellerCount = async (value) => {
    return await sequelize.query(`SELECT 'TotalDispatchedShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
)
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

UNION ALL
SELECT 'AcceptedShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 1 AND s.is_cancelled = 0 
AND s.is_rejected = 0  AND s.seller_company_key_id = $companyId 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
)
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

UNION ALL
SELECT 'ShippedShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 
AND s.is_rejected = 0  AND s.seller_company_key_id = $companyId 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
)
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

UNION ALL
SELECT 'Cancelled' AS Status, count( DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
)
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

UNION ALL
SELECT 'Rejected' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
)
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}



    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const uniqueBuyerCount = async (value) => {
    return await sequelize.query(`SELECT 'ShipmentReceived' AS Status, count(DISTINCT s.seller_company_key_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_received = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Pending' AS Status, count(DISTINCT s.seller_company_key_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_shipped = 0 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 
    AND s.is_rejected = 0  AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Cancelled' AS Status, count( DISTINCT s.seller_company_key_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Rejected' AS Status, count(DISTINCT s.seller_company_key_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const getTotalDispatchedShipmentsStatus = async (value) => {
    return await sequelize.query(`SELECT 'TotalDispatchedShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE (s.is_received = 1 OR s.is_shipped = 0) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

    UNION ALL
    SELECT 'AcceptedShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 1 AND s.is_cancelled = 0 
    AND s.is_rejected = 0  AND s.seller_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'ShippedShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 
    AND s.is_rejected = 0  AND s.seller_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Cancelled' AS Status, count( DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Rejected' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getTotalReceivedShipmentsStatus = async (value) => {
    return await sequelize.query(`SELECT 'ShipmentReceived' AS Status, count(DISTINCT s.shipment_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_received = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Pending' AS Status, count(DISTINCT s.shipment_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_shipped = 0 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 
    AND s.is_rejected = 0  AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Cancelled' AS Status, count( DISTINCT s.shipment_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
    
    UNION ALL
    SELECT 'Rejected' AS Status, count(DISTINCT s.shipment_id) as unique_seller_count
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
    )
    AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
    ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedShipmentsknitsStatus = async (value) => {
    return await sequelize.query(`SELECT 'ShipmentReceived' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_knits,
    COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
WHERE s.is_received = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Pending' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_knits,
    COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
WHERE s.is_shipped = 0 AND s.is_received = 0 AND s.is_cancelled = 0 AND s.is_rejected = 0 
   AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
   AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Cancelled' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_knits,
    COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id AND p.product_classification = 'Knit'
WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Rejected' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_knits,
    COALESCE(SUM(sp.product_qty), 0) AS knits_volume  
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedShipmentsWovenStatus = async (value) => {
    return await sequelize.query(`SELECT 'ShipmentReceived' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_woven,
    COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_received = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Pending' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_woven,
    COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_shipped = 0 AND s.is_received = 0 AND s.is_cancelled = 0 AND s.is_rejected = 0 
   AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
   AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Cancelled' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_woven,
    COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}

UNION ALL


SELECT 'Rejected' AS Status,
    COUNT(DISTINCT s.shipment_id) AS total_woven,
    COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const birlaFibreWiseCountReceivedShipments = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productClassification) ? "AND p.product_classification = $productClassification" : ""}
GROUP BY p.birla_fibre_name;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const birlaFibreWiseWovenCountReceivedShipments = async (value) => {
    return await sequelize.query(`SELECT 
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId AND p.product_classification = 'Woven'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const birlaFibreWiseKnitCountReceivedShipments = async (value) => {
    return await sequelize.query(`SELECT 
    COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId AND p.product_classification = 'Knit'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
//s.invoice_date
const totalCountOfStocksForCompany = async (value) => {
    return await sequelize.query(`SELECT 
    p.product_classification,
    SUM(sl.product_qty - sl.product_consume_qty) AS available_product_qty,
    SUM(sl.product_qty) AS total_product_qty,
    SUM(sl.product_consume_qty) AS consumed_product_qty
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id    
LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
WHERE 
    sl.company_key_id = $companyId
    AND (sl.product_qty - sl.product_consume_qty) > 0
    AND sl.is_deleted = 0     AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.invoice_date >= CAST($fromDate::DATE AS DATE)  
AND s.invoice_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY p.product_classification
ORDER BY p.product_classification;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const birlaFibreWiseTotalCountOfStocksForCompany = async (value) => {
    return await sequelize.query(`WITH classifications AS (
    SELECT 'Knits' AS product_classification
    UNION ALL
    SELECT 'Woven'
)
 
SELECT 
    p.birla_fibre_name,
    c.product_classification,
    COALESCE(SUM(sl.product_qty - sl.product_consume_qty), 0) AS available_product_qty,
    COALESCE(SUM(sl.product_qty), 0) AS total_product_qty,
    COALESCE(SUM(sl.product_consume_qty), 0) AS consumed_product_qty
FROM classifications c
CROSS JOIN (
    SELECT DISTINCT birla_fibre_name FROM product
) p
LEFT JOIN product pr ON pr.product_classification = c.product_classification AND pr.birla_fibre_name = p.birla_fibre_name
LEFT JOIN stock_lots sl ON pr.product_id = sl.product_id 
    AND sl.company_key_id = $companyId 
    AND sl.is_deleted = 0
LEFT JOIN product_type pt ON pt.product_type_id = pr.product_type_id
LEFT JOIN shipment s ON s.shipment_id = sl.shipment_id
LEFT JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
LEFT JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
WHERE 
         ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.invoice_date >= CAST($fromDate::DATE AS DATE)  
AND s.invoice_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY p.birla_fibre_name, c.product_classification
ORDER BY p.birla_fibre_name, c.product_classification;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getBuyerCompaniesForGeo = async (value) => {
    return await sequelize.query(`SELECT
   
    vwc.company_id as seller_company_id,
    vwc.company_name as seller_company_name,
    vwc.company_type_name as seller_company_type,
    vwc1.company_id as company_id,
    vwc1.company_name as company_name,
    
    CASE 
    WHEN vwc1.company_type_id = 9 THEN 
        CONCAT(
            'IP (',
            (
                SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                FROM (
                    SELECT DISTINCT
                        CASE 
                            WHEN cr.company_role_shortname = 'GM' THEN 'GM'
                            WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                            WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                            WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                            ELSE cr.company_role_shortname
                        END AS label,
                        CASE 
                            WHEN cr.company_role_shortname = 'SPG' THEN 1
                            WHEN cr.company_role_shortname = 'GFM' THEN 2
                            WHEN cr.company_role_shortname = 'FFM' THEN 3
                            WHEN cr.company_role_shortname = 'Garment' THEN 4
                            ELSE 5
                        END AS sort_order
                    FROM company_roles_mapping crm
                    JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                    WHERE crm.company_key_id = vwc1.company_id 
                ) AS mapped
            ),
            ')'
        )
    ELSE vwc1.company_type_name
END AS company_type,



    vwc1.latitude,
    vwc1.longitude,
    COUNT(DISTINCT s.shipment_id) as total_shipments
    
   
   FROM shipment s
   INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
   INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id
   LEFT JOIN shipment_product sp ON sp.shipment_id = s.shipment_id
   LEFT Join product p ON p.product_id = sp.product_id
    WHERE s.is_deleted=0  and  s.seller_company_key_id = $companyId

    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (s.created_date >= CAST($fromDate::DATE AS DATE)  
    AND s.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
    )
    AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
    ${(value?.companyType && value.companyType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $companyType )" : ""}
    ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    ${(value?.productType && value.productType != '') ? " AND p.product_type_id = $productType" : ""}
    ${(value?.productClassification && value.productClassification != '') ? " AND p.product_classification = $productClassification" : ""}
    group by s.buyer_company_key_id,
    vwc1.company_id,
    vwc.company_name,
    vwc.company_type_name,vwc1.company_name,vwc1.company_type_name,vwc1.latitude,
    vwc1.longitude,vwc.company_id,vwc1.company_type_id
    order by total_shipments desc

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSupplierCompaniesForGeo = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_company_key_id as buyer_company_id,
    vwc.company_name AS buyer_company_name,
    vwc.company_type_name AS buyer_company_type, 
    o.supplier_company_key_id as company_id,
    vwc1.company_name AS company_name,
   -- vwc1.company_type_name AS company_type,

    CASE 
    WHEN vwc1.company_type_id = 9 THEN 
        CONCAT(
            'IP (',
            (
                SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                FROM (
                    SELECT DISTINCT
                        CASE 
                            WHEN cr.company_role_shortname = 'GM' THEN 'GM'
                            WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                            WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                            WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                            ELSE cr.company_role_shortname
                        END AS label,
                        CASE 
                            WHEN cr.company_role_shortname = 'SPG' THEN 1
                            WHEN cr.company_role_shortname = 'GFM' THEN 2
                            WHEN cr.company_role_shortname = 'FFM' THEN 3
                            WHEN cr.company_role_shortname = 'Garment' THEN 4
                            ELSE 5
                        END AS sort_order
                    FROM company_roles_mapping crm
                    JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                    WHERE crm.company_key_id = o.supplier_company_key_id 
                ) AS mapped
            ),
            ')'
        )
    ELSE vwc1.company_type_name
END AS company_type,

    vwc1.latitude,
    vwc1.longitude,
    COUNT(DISTINCT o.order_id) AS total_orders
  FROM orders o
  INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
  INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.supplier_company_key_id
  LEFT JOIN order_product op ON op.order_id = o.order_id
  LEFT Join product p ON p.product_id = op.product_id
  --LEFT JOIN order_product op ON op.order_id = o.order_id and op.is_deleted =0
  WHERE o.order_company_key_id = $companyId
  
  AND o.is_deleted = 0

  AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
  OR (o.created_date >= CAST($fromDate::DATE AS DATE)  
  AND o.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
  )
  AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
  ${(value?.companyType && value.companyType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $companyType )" : ""}
  ${(value?.productType && value.productType != '') ? " AND p.product_type_id = $productType" : ""}
  ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
  ${(value?.productClassification && value.productClassification != '') ? " AND p.product_classification = $productClassification" : ""}


  GROUP BY 
  o.supplier_company_key_id,
    o.order_company_key_id, 
    
    vwc.company_name,
    vwc.company_type_name,
    vwc1.company_name,
    vwc1.company_type_name,
    vwc1.latitude,
    vwc1.longitude,
    vwc1.company_type_id
   
  ORDER BY total_orders DESC;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsppCountSentOrders = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`
    
    SELECT  
    CASE 
    WHEN o.order_status = 'Partially Fulfilled' THEN 'pp_status'
    ELSE o.order_status
END AS order_status,
p.birla_fibre_name,   
    
    SUM(sp.product_qty_received) AS knit_fibre_count
FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
Join product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId   AND p.product_classification = 'Knit'
  AND o.order_status = 'Partially Fulfilled'
and op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
group by o.order_status,p.birla_fibre_name`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsFulfilledCountSentOrders = async (value) => {
    console.log('weeeeeeeeeeee')
    return await sequelize.query(`SELECT 
    COALESCE(SUM(op.product_qty), 0) as woven_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId 
    ${(value?.companyTypeId == 2) ? " AND LOWER(op.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"} 
    and o.order_status IN ('Fulfilled')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenppCountSentOrders = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`
    
    SELECT  
    CASE 
    WHEN o.order_status = 'Partially Fulfilled' THEN 'pp_status'
    ELSE o.order_status
END AS order_status,
p.birla_fibre_name,   
    
     SUM(sp.product_qty_received) AS woven_fibre_count
FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
JOIN order_shipments os ON os.order_id = o.order_id and os.is_deleted = 0
JOIN shipment_product sp ON sp.shipment_id = os.shipment_id and sp.is_deleted = 0
Join product p ON p.product_id = op.product_id
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
WHERE o.order_company_key_id = $companyId   AND p.product_classification = 'Woven'
  AND o.order_status = 'Partially Fulfilled'
and op.is_deleted = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
${(value?.productType && value.productType > 0) ? " AND p.product_type_id = $productType" : ""}
group by o.order_status,p.birla_fibre_name`,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenFulfilledCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 'Fulfilled' AS order_status,
    COALESCE(SUM(op.product_qty), 0) as woven_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Woven' and o.order_status IN ('Fulfilled')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsCancelledCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 'Fulfilled' AS order_status,
    COALESCE(SUM(op.product_qty), 0) as knit_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Knit' and o.order_status IN ('Cancelled')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenCancelledCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 'Fulfilled' AS order_status,
    COALESCE(SUM(op.product_qty), 0) as woven_fibre_count,p.birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Woven' and o.order_status IN ('Cancelled')
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR op.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}




const getTracerTestRecords = async (value) => {
    console.log("KHNASSSS", value)
    return await sequelize.query(`
    WITH filtered_trfs AS (
        SELECT
          CASE
            WHEN $granularity = 'year'  THEN TO_CHAR(DATE_TRUNC('year', t.created_date), 'YYYY')
            WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', t.created_date), 'YYYY-MM')
            WHEN $granularity = 'week'  THEN TO_CHAR(DATE_TRUNC('week', t.created_date), 'YYYY-MM-DD')
            WHEN $granularity = 'day'   THEN TO_CHAR(DATE_TRUNC('day', t.created_date), 'YYYY-MM-DD')
            ELSE TO_CHAR(DATE_TRUNC($granularity, t.created_date), 'YYYY-MM-DD')
          END AS trf_period,
          t.birla_fibre,
          CASE 
            WHEN t.is_submitted = 1 AND t.is_reject_reason = 1 THEN 'Rejected'
            WHEN t.is_submitted = 1 AND t.is_cancelled_trf = 1 THEN 'Cancelled'
            WHEN COALESCE(t.is_shortlisted,0)=1 AND COALESCE(t.is_verified,0)=1 
                 AND COALESCE(t.is_rejected,0)=0 AND COALESCE(t.is_reject_reason,0)=0 THEN 'Verified'
            WHEN COALESCE(t.is_shortlisted,0)=1 AND COALESCE(t.is_verified,0)=0 
                 AND COALESCE(t.is_rejected,0)=1 AND COALESCE(t.is_reject_reason,0)=0 THEN 'Not Verified'
            WHEN t.is_submitted=1 AND COALESCE(t.is_verified,0)=0 
                 AND COALESCE(t.is_rejected,0)=0 AND COALESCE(t.is_reject_reason,0)=0 THEN 'Under Testing'
            ELSE 'Other'
          END AS status,
          COUNT(DISTINCT t.trf_id) AS totalTRF
        FROM tracer_trf t
        INNER JOIN birla_fibre_list bf 
          ON bf.fibre_name = t.birla_fibre 
         AND bf.is_active = 1 
         AND bf.is_deleted = 0
        -- WHERE t.company_key_id = $companyId
        WHERE ${(value.companyType===6? `((t.company_key_id in (SELECT distinct(t.company_key_id) as brand_company_id FROM tracer_trf
        --INNER JOIN vw_companies  where t.brand_name=  vw_companies.company_name
        where t.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) and t.is_deleted=0 and t.brand_name = 
        (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) 
         OR t.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyId))
    ` : `(t.company_key_id = $companyId and t.is_deleted=0
        OR t.company_key_id in
                (SELECT company_id FROM vw_companies WHERE parent_company_id = $companyId))` )}
          AND t.is_deleted = 0
          AND ( $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
                OR (t.created_date >= CAST($fromDate::DATE AS DATE)  
                    AND t.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')))
          ${(value?.supplierType && value.supplierType > 0) ? 
            " AND company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
          ${(value?.supplierName && value.supplierName != '') ? 
            " AND company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? 
            " AND birla_fibre = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
        GROUP BY trf_period, t.birla_fibre, status
    )
    
    -- return the individual statuses
    SELECT trf_period, birla_fibre, status, totalTRF
    FROM filtered_trfs
    WHERE status IN ('Rejected','Verified','Not Verified','Under Testing','Cancelled')
    ${(value?.status && value.status != '') ? 
            " AND status = ANY (STRING_TO_ARRAY($status::VARCHAR, ','))" : ""}

-- total TRF (submitted, not cancelled, not deleted) grouped by period + fibre
${((value?.status === ''))
? `
  UNION ALL
  SELECT 
    CASE
      WHEN $granularity = 'year'  THEN TO_CHAR(DATE_TRUNC('year', t.created_date), 'YYYY')
      WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', t.created_date), 'YYYY-MM')
      WHEN $granularity = 'week'  THEN TO_CHAR(DATE_TRUNC('week', t.created_date), 'YYYY-MM-DD')
      WHEN $granularity = 'day'   THEN TO_CHAR(DATE_TRUNC('day', t.created_date), 'YYYY-MM-DD')
      ELSE TO_CHAR(DATE_TRUNC($granularity, t.created_date), 'YYYY-MM-DD')
    END AS trf_period,
    t.birla_fibre,
    'Total TRF' AS status,
    COUNT(DISTINCT t.trf_id) AS totalTRF
  FROM tracer_trf t
  INNER JOIN birla_fibre_list bf 
    ON bf.fibre_name = t.birla_fibre 
   AND bf.is_active = 1 
   AND bf.is_deleted = 0
  -- WHERE t.company_key_id = $companyId
  WHERE ${(value.companyType===6? `((t.company_key_id in (SELECT distinct(t.company_key_id) as brand_company_id FROM tracer_trf
  --INNER JOIN vw_companies  where t.brand_name=  vw_companies.company_name
  where t.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) and t.is_deleted=0 and t.brand_name = 
  (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) 
   OR t.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyId))
` : `(t.company_key_id = $companyId and t.is_deleted=0
    OR t.company_key_id in
			(SELECT company_id FROM vw_companies WHERE parent_company_id = $companyId))` )}
    AND t.is_deleted = 0
    AND ($fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
         OR (t.created_date >= CAST($fromDate AS DATE)  
             AND t.created_date < (CAST($toDate AS DATE) + INTERVAL '1 day')))
    ${(value?.supplierType && value.supplierType > 0) ? 
      ` AND t.company_key_id IN (
          SELECT c.company_id 
          FROM company c 
          INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id 
          INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id 
          WHERE ct.company_type_id = $supplierType
        )` : ""}
    ${(value?.supplierName && value.supplierName !== '') ? 
      ` AND t.company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])` : ""}
    ${(value?.birlaFibreName && value.birlaFibreName !== '') ? 
      ` AND t.birla_fibre = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))` : ""}
    AND t.is_submitted = 1 
  GROUP BY trf_period, t.birla_fibre
`
: " "}
    
    -- UNION ALL 
    -- roll them up into a Submitted bucket
    -- SELECT trf_period, birla_fibre, 'Submitted' AS status, SUM(totalTRF) AS totalTRF
    -- FROM filtered_trfs
    -- WHERE status IN ('Under Testing')
    -- GROUP BY trf_period, birla_fibre
    -- ORDER BY trf_period, status;

    UNION ALL
    ${((value?.status == 'Submitted' || value?.status === '')) 
  ? `SELECT trf_period, birla_fibre, 'Submitted' AS status, SUM(totalTRF) AS totalTRF
  FROM filtered_trfs
  WHERE status IN ('Under Testing')` 
  : `SELECT trf_period, birla_fibre, 'Submitted' AS status, SUM(totalTRF) AS totalTRF
  FROM filtered_trfs
  WHERE status IN ('Under Testing1')`}
  GROUP BY trf_period, birla_fibre
   ORDER BY trf_period, status` ,
   {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getTracerTestRecordsData = async (value) => {
    console.log("KHNASSSS", value)
    return await sequelize.query(`
    WITH StatusCounts AS (
        SELECT 
          status,
          COUNT(DISTINCT trf_id) AS totalTRF
        FROM (
          SELECT 
            t.trf_id,
            CASE 
              WHEN t.is_submitted = 1 AND t.is_cancelled_trf = 1 THEN 'Cancelled'
              WHEN t.is_submitted = 1 AND t.is_reject_reason = 1 THEN 'Rejected'
              WHEN (t.is_shortlisted = 1 OR t.is_shortlisted = 0) AND t.is_verified = 1 AND  t.is_submitted = 1
                    AND t.is_reject_reason = 0 THEN 'Verified'
              WHEN t.is_submitted = 1 AND t.is_rejected = 1 AND t.is_reject_reason = 0
                    THEN 'Not Verified'
              WHEN t.is_submitted = 1 
                   AND t.is_verified = 0 AND t.is_rejected = 0 AND t.is_reject_reason = 0 THEN 'Under Testing'
              ELSE 'Pending'
            END AS status
          FROM tracer_trf t
          INNER JOIN birla_fibre_list bf 
          ON bf.fibre_name = t.birla_fibre 
          AND bf.is_active = 1 
          AND bf.is_deleted = 0
         -- WHERE t.company_key_id = $companyId
         WHERE ${(value.companyType===6? `((t.company_key_id in (SELECT distinct(t.company_key_id) as brand_company_id FROM tracer_trf
         --INNER JOIN vw_companies  where t.brand_name=  vw_companies.company_name
         where t.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) and t.is_deleted=0 and t.brand_name = 
         (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) 
         OR t.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyId))
` : ` (t.company_key_id = $companyId and t.is_deleted=0
    OR t.company_key_id in
			(SELECT company_id FROM vw_companies WHERE parent_company_id = $companyId))`  )}
            AND t.is_deleted = 0
            AND ($fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
                 OR (t.created_date >= CAST($fromDate::DATE AS DATE)  
                     AND t.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')))
            ${(value?.supplierType && value.supplierType > 0) ? 
              " AND t.company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
            ${(value?.supplierName && value.supplierName != '') ? 
              " AND t.company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
            ${(value?.birlaFibreName && value.birlaFibreName != '') ? 
              " AND t.birla_fibre = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
        ) sub
        GROUP BY status
    )
    
    -- apply status filter only here
    SELECT status, totalTRF
    FROM StatusCounts
    ${(value?.status && value.status != '') ? 
      " WHERE status = ANY (STRING_TO_ARRAY($status::VARCHAR, ','))" : ""}
    
    UNION ALL
    ${((value?.status == 'Submitted' ||  value?.status === '')) 
  ? `SELECT 'Submitted' AS status, SUM(totalTRF) AS totalTRF
     FROM StatusCounts
     WHERE status = 'Under Testing'` 
  : `SELECT 'Submitted' AS status, SUM(totalTRF) AS totalTRF 
     FROM StatusCounts
     WHERE status = 'Under Testing1'`}

    UNION ALL
    
    -- Total TRF (submitted, not cancelled, not deleted)
    SELECT 'Total TRF' AS status,
           COUNT(DISTINCT t.trf_id) AS totalTRF
    FROM tracer_trf t
    INNER JOIN birla_fibre_list bf 
    ON bf.fibre_name = t.birla_fibre 
    AND bf.is_active = 1 
    AND bf.is_deleted = 0
    -- WHERE t.company_key_id = $companyId
    WHERE ${(value.companyType===6? `((t.company_key_id in (SELECT distinct(t.company_key_id) as brand_company_id FROM tracer_trf
    --INNER JOIN vw_companies  where t.brand_name=  vw_companies.company_name
    where t.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) and t.is_deleted=0 and t.brand_name = 
    (SELECT company_name FROM vw_companies WHERE company_key_id=$companyId)) 
     OR t.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyId))
` : `(t.company_key_id = $companyId and t.is_deleted=0
    OR t.company_key_id in
			(SELECT company_id FROM vw_companies WHERE parent_company_id = $companyId))` )}
      -- AND t.is_deleted = 0
   -- AND t.is_submitted = 1
   -- AND t.is_cancelled_trf = 0
      AND ($fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
           OR (t.created_date >= CAST($fromDate::DATE AS DATE)  
               AND t.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')))
      ${(value?.supplierType && value.supplierType > 0) ? 
        " AND t.company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
      ${(value?.supplierName && value.supplierName != '') ? 
        " AND t.company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
      ${(value?.birlaFibreName && value.birlaFibreName != '') ? 
        " AND t.birla_fibre = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}  
        
        ${((value?.status && value?.status == 'Submitted')) 
  ?   "AND t.is_submitted = 1 AND t.is_verified = 0 AND t.is_rejected = 0 AND t.is_reject_reason = 0"  :"AND t.is_submitted = 1"}
  ${((value?.status && value?.status == 'Verified')) 
  ?   "AND t.is_submitted = 1 AND t.is_verified = 1 AND t.is_reject_reason = 0"  :" "}
  ${((value?.status && value?.status == 'Not Verified')) 
  ?   " AND t.is_submitted = 1 AND t.is_rejected = 1 AND t.is_reject_reason = 0 "  :" "}
  ${((value?.status && value?.status == 'Rejected')) 
  ?   "AND t.is_submitted = 1 AND t.is_reject_reason = 1"  :" "}
  ${((value?.status && value?.status == 'Cancelled')) 
  ?   "AND t.is_submitted = 1 AND t.is_cancelled_trf = 1"  :"AND t.is_cancelled_trf = 0 "};`, 

        
      {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getDispatchShipmentsGraphData = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalDispatchedShipments' AS Status,
    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
            END AS order_month,
    COUNT(DISTINCT s.shipment_id) AS total_shipments,

    -- Count woven products
    SUM(CASE 
            WHEN p.product_classification = 'Woven' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN p.product_classification = 'Knit' 
            THEN 1 
            ELSE 0 
        END) AS knit_count,
		
	SUM(CASE
	   	WHEN  p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
	   THEN 1 
            ELSE 0 
        END) AS na_count,
		

    -- Woven volume in meters
    SUM(
        CASE 
            WHEN p.product_classification = 'Woven'
                 AND LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS knit_volume,
	SUM(
        CASE 
            WHEN p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS na_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    GROUP BY

    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
            END

    UNION ALL
	
	SELECT 'AcceptedShipments' AS Status,

    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
            END AS order_month,

    COUNT(DISTINCT s.shipment_id) AS total_shipments,

    -- Count woven products
    SUM(CASE 
            WHEN p.product_classification = 'Woven' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN p.product_classification = 'Knit' 
            THEN 1 
            ELSE 0 
        END) AS knit_count,
		
	SUM(CASE
	   	WHEN  p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
	   THEN 1 
            ELSE 0 
        END) AS na_count,
		

    -- Woven volume in meters
    SUM(
        CASE 
            WHEN p.product_classification = 'Woven'
                 AND LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS knit_volume,
	SUM(
        CASE 
            WHEN p.product_classification IS NULL OR 
                p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
                 AND sp.is_deleted = 0
            THEN sp.product_qty
            ELSE 0
        END
    ) AS na_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    GROUP BY

    CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
            END 

    UNION ALL
	
	SELECT 'ShippedShipments' AS Status,
    CASE 
    WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
    WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
    WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
    WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
    ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
END AS order_month,

COUNT(DISTINCT s.shipment_id) AS total_shipments,

-- Count woven products
SUM(CASE 
WHEN p.product_classification = 'Woven' 
THEN 1 
ELSE 0 
END) AS woven_count,

-- Count knit products
SUM(CASE 
WHEN p.product_classification = 'Knit' 
THEN 1 
ELSE 0 
END) AS knit_count,

SUM(CASE
WHEN  p.product_classification IS NULL OR 
    p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
THEN 1 
ELSE 0 
END) AS na_count,


-- Woven volume in meters
SUM(
CASE 
WHEN p.product_classification = 'Woven'
     AND LOWER(sp.product_uom) = 'meter'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS woven_volume,
SUM(
CASE 
WHEN p.product_classification = 'Knit'
     AND LOWER(sp.product_uom) = 'kg'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS knit_volume,
SUM(
CASE 
WHEN p.product_classification IS NULL OR 
    p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS na_volume

    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
          GROUP BY

                CASE 
                      WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                      WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                      WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                      WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                      ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
                  END 

    UNION ALL
  
    
    
    SELECT 'Cancelled' AS Status,
    CASE 
    WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
    WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
    WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
    WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
    ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
END AS order_month,

COUNT(DISTINCT s.shipment_id) AS total_shipments,

-- Count woven products
SUM(CASE 
WHEN p.product_classification = 'Woven' 
THEN 1 
ELSE 0 
END) AS woven_count,

-- Count knit products
SUM(CASE 
WHEN p.product_classification = 'Knit' 
THEN 1 
ELSE 0 
END) AS knit_count,

SUM(CASE
WHEN  p.product_classification IS NULL OR 
    p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
THEN 1 
ELSE 0 
END) AS na_count,


-- Woven volume in meters
SUM(
CASE 
WHEN p.product_classification = 'Woven'
     AND LOWER(sp.product_uom) = 'meter'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS woven_volume,
SUM(
CASE 
WHEN p.product_classification = 'Knit'
     AND LOWER(sp.product_uom) = 'kg'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS knit_volume,
SUM(
CASE 
WHEN p.product_classification IS NULL OR 
    p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A')
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS na_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.buyer_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.buyer_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
          GROUP BY

          CASE 
                WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
            END  `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}
const getAllCompanyTypes = async () => {
    return await sequelize.query(`SELECT company_type_id,  company_type_name FROM company_type where company_type_id not in 
    ('1','7','8','9','10','11','12','13') ORDER BY company_type_name ;`,
      {
        type: QueryTypes.SELECT,
      })
  }

export default {
  
    getSentOrderknitsStatus,
    getSentOrderWovenStatus,
    uniqueSuppliersCount,
    getReceivedOrderStatus,
    uniqueSuppliersCountReceviedOrders,
    getReceivedOrderWovenStatus,
    getReceivedOrderknitsStatus,
    birlaFibreWiseWovenCountSentOrders,
    birlaFibreWiseKnitsCountSentOrders,
    birlaFibreWiseCountSentOrders,
    birlaFibreWiseWovenCountReceivedOrders,
    birlaFibreWiseKnitsCountReceivedOrders,
    birlaFibreWiseCountReceivedOrders,
    getBirlaFibreNames,
    getTopBuyerNames,
    getTopSupplierNames,
    getDispatchShipmentsknitsStatus,
    getDispatchShipmentsWovenStatus,
    birlaFibreWiseCountDispatchedShipments,
    birlaFibreWiseWovenCountDispatchedShipments,
    birlaFibreWiseKnitCountDispatchedShipments,
    uniqueSellerCount,
    getTotalDispatchedShipmentsStatus,
    getTotalReceivedShipmentsStatus,
    uniqueBuyerCount,
    getReceivedShipmentsknitsStatus,
    getReceivedShipmentsWovenStatus,
    birlaFibreWiseCountReceivedShipments,
    birlaFibreWiseWovenCountReceivedShipments,
    birlaFibreWiseKnitCountReceivedShipments,
    totalCountOfStocksForCompany,
    birlaFibreWiseTotalCountOfStocksForCompany,
    getBuyerCompaniesForGeo,
    getSupplierCompaniesForGeo,
    getSentOrderNaStatus,
    getReceivedOrderNaStatus,
    getTracerTestRecords,
    getTracerTestRecordsData,
    getSentOrderNaPPStatus,
    getSentOrderknitsPPStatus,
    getSentOrderWovenPPStatus,
    birlaFibreWiseKnitsppCountSentOrders,
    birlaFibreWiseKnitsFulfilledCountSentOrders,
    birlaFibreWiseWovenppCountSentOrders,
    birlaFibreWiseWovenFulfilledCountSentOrders,
    birlaFibreWiseKnitsCancelledCountSentOrders,
    birlaFibreWiseWovenCancelledCountSentOrders,
    getDispatchShipmentsNaStatus,
    getDispatchShipmentsGraphData,
    getAllCompanyTypes,
    getDispatchShipmentsNaStatus

}