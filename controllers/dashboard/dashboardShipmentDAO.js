import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'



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

     ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

         WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
           --COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
   JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
   and s.is_rejected = 0 and s.is_cancelled = 0
   ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND (LOWER(sp.product_uom) = 'kg' OR LOWER(sp.product_uom) = 'metric ton')" : "AND p.product_classification = 'Knit'"} 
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
         ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

         WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  --AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    and s.is_rejected = 0 and s.is_cancelled = 0
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND (LOWER(sp.product_uom) = 'kg' OR LOWER(sp.product_uom) = 'metric ton')" : "AND p.product_classification = 'Knit'"} 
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
          ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

         WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  -- AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    and s.is_rejected = 0 and s.is_cancelled = 0
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND (LOWER(sp.product_uom) = 'kg' OR LOWER(sp.product_uom) = 'metric ton')" : "AND p.product_classification = 'Knit'"} 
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
         ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

         WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  -- AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_cancelled = 1 AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND (LOWER(sp.product_uom) = 'kg' OR LOWER(sp.product_uom) = 'metric ton')" : "AND p.product_classification = 'Knit'"} 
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
        WHERE p.product_classification IS NULL OR  p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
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

 WHEN  LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN  LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
    --COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  
-- AND p.product_classification = 'Woven'
${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
and s.is_rejected = 0 and s.is_cancelled = 0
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
 WHEN  sp.is_deleted = 0 
 AND LOWER(sp.product_uom) = 'meter'
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
 WHEN LOWER(sp.product_uom) = 'pieces'
 AND sp.is_deleted = 0 
 
THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  
-- AND p.product_classification = 'Woven'
${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
and s.is_rejected = 0 and s.is_cancelled = 0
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
 WHEN  sp.is_deleted = 0 
 AND LOWER(sp.product_uom) = 'meter'
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN  LOWER(sp.product_uom) = 'pieces'
 AND sp.is_deleted = 0 
 
THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  
${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
-- AND p.product_classification = 'Woven'
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId
and s.is_rejected = 0 and s.is_cancelled = 0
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
COUNT(sp.product_id) AS total_woven,
  SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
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




const birlaFibreWiseWovenCountDispatchedShipments = async (value) => {
    return await sequelize.query(`SELECT  'TotalDispatchedShipments' AS Status,
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    
    ROUND(
        COALESCE(
            SUM(
        
       
        sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
    and (s.is_received = 1 OR s.is_shipped = 1)
    and s.is_rejected = 0 and s.is_cancelled = 0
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
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    ROUND(
        COALESCE(
            SUM(
        
       
        sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
   ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
    and s.is_received = 1 
    and s.is_rejected = 0 and s.is_cancelled = 0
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
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    ROUND(
        COALESCE(
            SUM(
        
       
        sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"}  
    and s.is_received = 0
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
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
   ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
   JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"}
    and (s.is_received = 1 OR s.is_shipped = 1)
    and s.is_rejected = 0 and s.is_cancelled = 0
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
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    ROUND(
        COALESCE(
            SUM(
        
       
        sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
   JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"} 
    and s.is_received = 1 
    and s.is_rejected = 0 and s.is_cancelled = 0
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
   -- COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    ROUND(
        COALESCE(
            SUM(
        
       
        sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.seller_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"} 
    and s.is_received = 0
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
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
   JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled = 0 AND s.is_rejected = 0
  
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
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
    
    
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getDispatchShipmentsGraphData = async (value) => {
    return await sequelize.query(`
    SELECT 'Total Dispatched' AS Status,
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
            THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'metric ton'
                 AND sp.is_deleted = 0
            THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
    AND s.is_rejected = 0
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
	
	SELECT 'Accepted' AS Status,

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
            THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'metric ton'
                 AND sp.is_deleted = 0
            THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
    and s.is_rejected = 0 and s.is_cancelled = 0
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
	
	SELECT 'Shipped' AS Status,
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
THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
ELSE 0
END
) AS woven_volume,
SUM(
CASE 
WHEN p.product_classification = 'Knit'
     AND LOWER(sp.product_uom) = 'kg'
     AND sp.is_deleted = 0
THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

WHEN p.product_classification = 'Knit'
     AND LOWER(sp.product_uom) = 'metric ton'
     AND sp.is_deleted = 0
THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

WHEN p.product_classification = 'Knit'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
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

      `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getDispatchShipmentsKgMtrGraphData = async (value) => {
    return await sequelize.query(`
    SELECT 'Total Dispatched' AS Status,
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
            WHEN LOWER(sp.product_uom) = 'meter' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN LOWER(sp.product_uom) = 'kg' 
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
            WHEN  LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty          

            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN  LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty/1000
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
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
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
	
	SELECT 'Accepted' AS Status,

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
            WHEN LOWER(sp.product_uom) = 'meter' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN LOWER(sp.product_uom) = 'kg' 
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
            WHEN  LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty

         
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty/1000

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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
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
	
	SELECT 'Shipped' AS Status,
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
WHEN LOWER(sp.product_uom) = 'meter' 
THEN 1 
ELSE 0 
END) AS woven_count,

-- Count knit products
SUM(CASE 
WHEN LOWER(sp.product_uom) = 'kg' 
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
WHEN LOWER(sp.product_uom) = 'meter'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS woven_volume,
SUM(
CASE 
WHEN  LOWER(sp.product_uom) = 'kg'
     AND sp.is_deleted = 0
THEN sp.product_qty/1000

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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 and s.is_cancelled = 0 AND s.seller_company_key_id = $companyId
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

      `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getBirlaWiseCountDispatchShipment = async (value) => {
        return await sequelize.query(`SELECT *
        FROM (
        SELECT 'Total Dispatched' AS Status,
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
         JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.seller_company_key_id = $companyId and s.is_cancelled = 0
    AND (
        $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
        OR (
            s.created_date >= CAST($fromDate::DATE AS DATE)  
            AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
        "AND s.buyer_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
    ${value?.supplierName && value.supplierName != '' ? 
        "AND s.buyer_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
    ${value?.birlaFibreName && value.birlaFibreName != '' ? 
        "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
    GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
   -- ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

    UNION ALL 

    SELECT 'Accepted' AS Status,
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
         JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE  s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled = 0
    AND (
        $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
        OR (
            s.created_date >= CAST($fromDate::DATE AS DATE)  
            AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
        "AND s.buyer_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
    ${value?.supplierName && value.supplierName != '' ? 
        "AND s.buyer_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
    ${value?.birlaFibreName && value.birlaFibreName != '' ? 
        "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
    GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
   -- ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

    UNION ALL 

    SELECT 'Shipped' AS Status,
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
         JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE   s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and s.is_rejected = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled = 0
    AND (
        $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
        OR (
            s.created_date >= CAST($fromDate::DATE AS DATE)  
            AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
        "AND s.buyer_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
    ${value?.supplierName && value.supplierName != '' ? 
        "AND s.buyer_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
    ${value?.birlaFibreName && value.birlaFibreName != '' ? 
        "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
    GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
   -- ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

    
    ) AS combined

    ORDER BY time_bucket, product_classification, birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
}


const getDispatchShipmentSpinnerKgMeterCount = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalDispatchedShipments' AS Status,
   
        SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    ROUND(
        COALESCE( SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'metric ton' THEN sp.product_qty
            ELSE 0
        END
      
            ), 0
        ), 3
    ) AS kg_volume,
    
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.seller_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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


//  Received Shipment data started

const getTotalReceivedShipmentsStatus = async (value) => {
    return await sequelize.query(`SELECT 'TotalIncomingShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
     and s.is_rejected = 0 and s.is_cancelled = 0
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
    SELECT 'ReceivedShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
    WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 1 AND s.is_cancelled = 0 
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
    SELECT 'TobeReceivedShipments' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 AND s.is_deleted = 0 AND s.is_received = 0 AND s.is_cancelled = 0 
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
    SELECT 'Cancelled' AS Status, count( DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
    SELECT 'Rejected' AS Status, count(DISTINCT s.shipment_id) as totalShipments
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
    return await sequelize.query(`
    SELECT 'TotalIncomingShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
	 ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
           --COALESCE(SUM(sp.product_qty), 0) AS knits_volume 
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
     and s.is_rejected = 0 and s.is_cancelled = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'ReceivedShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
         ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
     and s.is_rejected = 0 and s.is_cancelled = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'TobeReceivedShipments' AS Status,
    COUNT(sp.product_id) AS total_knits,
         ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    and s.is_rejected = 0 and s.is_cancelled = 0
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
           COUNT(sp.product_id) AS total_knits,
         ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS knits_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Knit'
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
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
    return await sequelize.query(`   SELECT 'TotalIncomingShipments' AS Status,
    COUNT(sp.product_id) AS total_woven,
SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 

        WHEN  LOWER(sp.product_uom) = 'meter'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
    --COALESCE(SUM(sp.product_qty), 0) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
and s.is_rejected = 0 and s.is_cancelled = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


UNION ALL

SELECT 'ReceivedShipments' AS Status,
COUNT(sp.product_id) AS total_woven,
  SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 

        WHEN  LOWER(sp.product_uom) = 'meter'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
and s.is_rejected = 0 and s.is_cancelled = 0
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
   OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
   AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
   )
   AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
   ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
   ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
   ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}


UNION ALL

SELECT 'TobeReceivedShipments' AS Status,
COUNT(sp.product_id) AS total_woven,
  SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 

        WHEN  LOWER(sp.product_uom) = 'meter'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume 
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled = 0 and is_rejected = 0
and s.is_rejected = 0 and s.is_cancelled = 0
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
COUNT(sp.product_id) AS total_woven,
  SUM(
 CASE 

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 

        WHEN  LOWER(sp.product_uom) = 'meter'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
) AS woven_volume
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id  AND p.product_classification = 'Woven'
JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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

const birlaFibreWiseWovenCountReceivedShipments = async (value) => {
    return await sequelize.query(`SELECT  'TotalIncomingShipments' AS Status,
    --COALESCE(SUM(sp.product_qty), 0) as total_fibre_count,
    ROUND(
        COALESCE(
            SUM(
        
       CASE
       WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
            ), 0
        ), 3
    ) AS total_fibre_count,
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"}  
    and (s.is_received = 1 OR s.is_shipped = 1) and s.is_cancelled = 0 and is_rejected = 0 
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'ReceivedShipments' AS Status,
     ROUND(
        COALESCE(
            SUM(
        
       
         CASE
       WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
    and s.is_received = 1  and s.is_cancelled = 0 and is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'TobeReceivedShipments' AS Status,
     ROUND(
        COALESCE(
            SUM(
        
       
         CASE
       WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'meter'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

 WHEN p.product_classification = 'Woven' and LOWER(sp.product_uom) = 'pieces'
         AND sp.is_deleted = 0 
         
 THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
     ELSE 0
 END
            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'meter'" : "AND p.product_classification = 'Woven'"} 
    and s.is_received = 0 
    and is_cancelled = 0 and is_shipped = 1 and is_rejected = 0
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
    return await sequelize.query(`SELECT  'TotalIncomingShipments' AS Status,
     ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0  AND ( $companyTypeId = 3 OR $companyTypeId = 2)                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN  LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 AND ( $companyTypeId = 3 OR $companyTypeId = 2)                 
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS total_fibre_count,
    
    p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
   JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0 
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"}
    and (s.is_received = 1 OR s.is_shipped = 1) and s.is_cancelled = 0 and is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'ReceivedShipments' AS Status,
     ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS total_fibre_count,
     p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"}
    and s.is_received = 1  and s.is_cancelled = 0 and is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
GROUP BY p.birla_fibre_name

UNION ALL 

SELECT  'TobeReceivedShipments' AS Status,
     ROUND(
        COALESCE(
            SUM(
        CASE                 
        WHEN p.product_classification = 'Knit' 
        AND sp.is_deleted = 0 
        AND LOWER(sp.product_uom) = 'pieces'
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'kg'
                AND sp.is_deleted = 0 
                
        THEN (sp.product_qty / 1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

        WHEN p.product_classification = 'Knit' and LOWER(sp.product_uom) = 'metric ton'
                AND sp.is_deleted = 0 
                
        THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            ELSE 0
            
                END
            ), 0
        ), 3
    ) AS total_fibre_count,
     p.birla_fibre_name
FROM product p
LEFT JOIN shipment_product sp 
    ON p.product_id = sp.product_id AND sp.is_deleted = 0
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
Inner JOIN shipment s
    ON s.shipment_id = sp.shipment_id AND s.is_deleted = 0
    WHERE s.buyer_company_key_id = $companyId 
    ${(value?.companyTypeId == 2 || value?.companyTypeId == 3) ? " AND LOWER(sp.product_uom) = 'kg'" : "AND p.product_classification = 'Knit'"} 
    and s.is_received = 0
    and is_cancelled = 0 and is_shipped = 1 and is_rejected = 0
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


const getReceivedShipmentsNaStatus = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalIncomingShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0 
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled = 0 and is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'ReceivedShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled = 0 and is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'TobeReceivedShipments' AS Status,
    COUNT(*) FILTER (
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0 
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled = 0 and is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    COUNT(*) FILTER (
        WHERE p.product_classification IS NULL OR p.product_classification IN ('Unknown', 'cannot be determined', 'NA', '#N/A') 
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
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


const getReceivedShipmentsGraphData = async (value) => {
    return await sequelize.query(`
    SELECT 'Total Incoming' AS Status,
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
                 -- AND p2.product_classification = $knitProdClass
                ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0 
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'metric ton'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            
            WHEN p.product_classification = 'Knit'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and is_cancelled = 0 and is_rejected = 0
    and s.is_rejected = 0 and s.is_cancelled = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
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
	
	SELECT 'Received' AS Status,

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
            WHEN p.product_classification = $knitProdClass
                 AND LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
                 -- AND p2.product_classification = $knitProdClass
                ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0 
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'metric ton'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            
            WHEN p.product_classification = 'pieces'
            AND LOWER(sp.product_uom) = 'kg'
            AND sp.is_deleted = 0
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and is_cancelled = 0 and is_rejected = 0
    and s.is_rejected = 0 and s.is_cancelled = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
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
	
	SELECT 'To Be Received' AS Status,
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
            WHEN p.product_classification = $knitProdClass
                 AND LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
                 -- AND p2.product_classification = $knitProdClass
                ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Woven'
            AND LOWER(sp.product_uom) = 'pieces'
            AND sp.is_deleted = 0 
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty/1000) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)

            WHEN p.product_classification = 'Knit'
                 AND LOWER(sp.product_uom) = 'metric ton'
                 AND sp.is_deleted = 0
                 ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
            THEN (sp.product_qty) / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
            
            WHEN p.product_classification = 'pieces'
            AND LOWER(sp.product_uom) = 'kg'
            AND sp.is_deleted = 0
            ${value?.productClassification ? "AND p.product_classification = $productClassification" : ""}
       THEN sp.product_qty / NULLIF(array_length(regexp_split_to_array(p.birla_fibre_name, '&'), 1),0)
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 and is_cancelled = 0 AND s.buyer_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
          GROUP BY

                CASE 
                      WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                      WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                      WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                      WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                      ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
                  END 

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getBirlaWiseCountReceivedShipment = async (value) => {
    return await sequelize.query(`select * from (
    SELECT 'Total Incoming' AS Status,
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
    JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.buyer_company_key_id = $companyId and is_cancelled = 0 and is_rejected = 0
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
          s.created_date >= CAST($fromDate::DATE AS DATE)  
          AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
     "AND s.seller_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND s.seller_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
-- ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

UNION ALL 

SELECT 'Received' AS Status,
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE  s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and is_cancelled = 0 and is_rejected = 0
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
        s.created_date >= CAST($fromDate::DATE AS DATE)  
          AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
     "AND s.seller_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND s.seller_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
-- ORDER BY time_bucket, p.product_classification, p.birla_fibre_name

UNION ALL 

SELECT 'To Be Received' AS Status,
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
     JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
INNER JOIN shipment s 
    ON s.shipment_id = op.shipment_id AND s.is_deleted = 0
WHERE   s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 AND s.buyer_company_key_id = $companyId and is_cancelled = 0 and is_rejected = 0
  AND (
      $fromDate::VARCHAR = '' OR $toDate::VARCHAR = '' 
      OR (
        s.created_date >= CAST($fromDate::DATE AS DATE)  
          AND s.created_date < CAST($toDate::DATE AS DATE) + INTERVAL '1 DAY'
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
     "AND s.seller_company_key_id IN (SELECT c.company_id FROM company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id WHERE ct.company_type_id = $supplierType)" : ""}
  ${value?.supplierName && value.supplierName != '' ? 
     "AND s.seller_company_key_id = ANY (STRING_TO_ARRAY($supplierName::VARCHAR, ',')::INT[])" : ""}
  ${value?.birlaFibreName && value.birlaFibreName != '' ? 
     "AND p.birla_fibre_name = ANY (STRING_TO_ARRAY($birlaFibreName::VARCHAR, ','))" : ""}
GROUP BY p.birla_fibre_name, p.product_classification, time_bucket
) as com
ORDER BY time_bucket, product_classification, birla_fibre_name;

    `, {
        type: QueryTypes.SELECT,
        bind: value
    });
};

const uniqueBuyerCount = async (value) => {
    return await sequelize.query(`SELECT 'TotalIncomingShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
 JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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
SELECT 'ReceivedShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
 JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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
SELECT 'TobeReceivedShipments' AS Status, count(DISTINCT s.buyer_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
 JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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
SELECT 'Cancelled' AS Status, count( DISTINCT s.seller_company_key_id) as unique_seller_count
FROM shipment s
JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
JOIN product p ON p.product_id = sp.product_id 
 JOIN LATERAL regexp_split_to_table(p.birla_fibre_name, '&') AS fibre_name ON TRUE
JOIN birla_fibre_names bfn 
    ON TRIM(fibre_name) = bfn.birla_fibre_name AND bfn.is_deleted = 0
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





    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getReceivedShipmentSpinnerKgMeterCount = async (value) => {
    return await sequelize.query(`
    SELECT 'TotalIncomingShipments' AS Status,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            -- WHEN LOWER(p.product_uom) = 'metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'ReceivedShipments' AS Status,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id  
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
    

    UNION ALL
	
	SELECT 'TobeReceivedShipments' AS Status,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId and s.is_cancelled= 0 and s.is_rejected = 0
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN 1
            
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN 1
            ELSE 0
        END
    ) AS kg_count,
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'meter' THEN 1
            
            
            ELSE 0
        END
    ) AS mtr_count,
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'pieces' THEN 1
            
            ELSE 0
        END
    ) AS pcs_count,
    
    SUM(
        CASE 
            WHEN LOWER(p.product_uom) = 'kg' THEN sp.product_qty/1000
        
            WHEN LOWER(p.product_uom) = 'Metric ton' THEN sp.product_qty
            ELSE 0
        END
    ) AS kg_volume,
    
    SUM(
        CASE 
           
            WHEN LOWER(p.product_uom) = 'meter' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS mtr_volume,
    
    SUM(
        CASE 
          
            WHEN LOWER(p.product_uom) = 'pieces' THEN sp.product_qty
            
            ELSE 0
        END
    ) AS pcs_volume
    FROM shipment s
    JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    JOIN product p ON p.product_id = sp.product_id 
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_rejected = 1 AND s.is_deleted = 0 AND s.buyer_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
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


const getReceivedShipmentsKgMtrGraphData = async (value) => {
    return await sequelize.query(`
    SELECT 'Total Incoming' AS Status,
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
            WHEN LOWER(sp.product_uom) = 'meter' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN LOWER(sp.product_uom) = 'kg' 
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
            WHEN  LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty          

            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN  LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty/1000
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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE (s.is_received = 1 OR s.is_shipped = 1) AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.buyer_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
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
	
	SELECT 'Received' AS Status,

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
            WHEN LOWER(sp.product_uom) = 'meter' 
            THEN 1 
            ELSE 0 
        END) AS woven_count,

    -- Count knit products
    SUM(CASE 
            WHEN LOWER(sp.product_uom) = 'kg' 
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
            WHEN  LOWER(sp.product_uom) = 'meter'
                 AND sp.is_deleted = 0
            THEN sp.product_qty

         
            ELSE 0
        END
    ) AS woven_volume,
	SUM(
        CASE 
            WHEN LOWER(sp.product_uom) = 'kg'
                 AND sp.is_deleted = 0
            THEN sp.product_qty/1000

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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_received = 1  AND s.is_deleted = 0 and s.is_cancelled = 0 AND s.buyer_company_key_id = $companyId
    AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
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
	
	SELECT 'To Be Received' AS Status,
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
WHEN LOWER(sp.product_uom) = 'meter' 
THEN 1 
ELSE 0 
END) AS woven_count,

-- Count knit products
SUM(CASE 
WHEN LOWER(sp.product_uom) = 'kg' 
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
WHEN LOWER(sp.product_uom) = 'meter'
     AND sp.is_deleted = 0
THEN sp.product_qty
ELSE 0
END
) AS woven_volume,
SUM(
CASE 
WHEN  LOWER(sp.product_uom) = 'kg'
     AND sp.is_deleted = 0
THEN sp.product_qty/1000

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
    JOIN birla_fibre_names bfn ON bfn.birla_fibre_name = p.birla_fibre_name and bfn.is_deleted = 0
    WHERE s.is_shipped = 1 and  s.is_received = 0  AND s.is_deleted = 0 and is_rejected = 0 and s.is_cancelled = 0 AND s.buyer_company_key_id = $companyId
     AND s.is_cancelled = 0 AND s.is_rejected = 0
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
          OR (s.shipment_date >= CAST($fromDate::DATE AS DATE)  
          AND s.shipment_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
          )
          AND (CAST($blendPercentage AS INTEGER) = 0 OR sp.blend_percentage = CAST($blendPercentage AS INTEGER))
          ${(value?.supplierType && value.supplierType > 0) ? " AND s.seller_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
          ${(value?.supplierName && value.supplierName != '') ? " AND s.seller_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
          ${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND p.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,','))" : ""}
          GROUP BY

                CASE 
                      WHEN $granularity = 'year' THEN TO_CHAR(DATE_TRUNC('year', s.created_date), 'YYYY')
                      WHEN $granularity = 'month' THEN TO_CHAR(DATE_TRUNC('month', s.created_date), 'YYYY-MM')
                      WHEN $granularity = 'week' THEN TO_CHAR(DATE_TRUNC('week', s.created_date), 'YYYY-MM-DD')
                      WHEN $granularity = 'day' THEN TO_CHAR(DATE_TRUNC('day', s.created_date), 'YYYY-MM-DD')
                      ELSE TO_CHAR(DATE_TRUNC($granularity, s.created_date), 'YYYY-MM-DD')
                  END 

      `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}



export default {
  
    getBirlaFibreNames,
    getTopBuyerNames,
    getTopSupplierNames,
    getDispatchShipmentsknitsStatus,
    getDispatchShipmentsWovenStatus,
    birlaFibreWiseWovenCountDispatchedShipments,
    birlaFibreWiseKnitCountDispatchedShipments,
    uniqueSellerCount,
    getTotalDispatchedShipmentsStatus,
    getTotalReceivedShipmentsStatus,
    getReceivedShipmentsknitsStatus,
    getReceivedShipmentsWovenStatus,
    birlaFibreWiseWovenCountReceivedShipments,
    birlaFibreWiseKnitCountReceivedShipments,
    getReceivedShipmentsNaStatus,    
    getDispatchShipmentsNaStatus,
    getDispatchShipmentsGraphData,
    getReceivedShipmentsGraphData,
    getBirlaWiseCountDispatchShipment,
    getBirlaWiseCountReceivedShipment,
    uniqueBuyerCount,
    getReceivedShipmentSpinnerKgMeterCount,
    getDispatchShipmentSpinnerKgMeterCount,
    getDispatchShipmentsKgMtrGraphData,
    getReceivedShipmentsKgMtrGraphData

}