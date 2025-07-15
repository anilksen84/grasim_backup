import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// Sent Orders Details


const getAllCount = async (value) => {
    //console.log('weHere',value)
    return await sequelize.query(`SELECT 
    o.order_status,
	    DATE_TRUNC($granularity, o.order_date) AS order_month,
    COUNT(o.order_status) AS total_count,


    COUNT(DISTINCT o.order_id) FILTER (
        WHERE EXISTS (
            SELECT 1
            FROM order_product op2
            LEFT JOIN product p2 ON p2.product_id = op2.product_id
            WHERE op2.order_id = o.order_id 
              AND op2.is_deleted = 0
              AND p2.product_classification = $knitProdClass
        )
    ) AS total_knits,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = $knitProdClass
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
        )
    ) AS total_woven,

    SUM(
        CASE 
            WHEN op.is_deleted = 0 AND p.product_classification = $wovenProdClass
            THEN op.product_qty
            ELSE 0
        END
    ) AS woven_volume
	

FROM orders o
LEFT JOIN order_product op ON op.order_id = o.order_id
LEFT JOIN product p ON p.product_id = op.product_id

WHERE o.order_company_key_id = 224 
  AND o.is_deleted = 0
${(value?.productClassification) ? "AND o.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}
${(value?.blendPercentage && value.blendPercentage > 0) ? " AND o.order_id IN (select order_id from order_product where blend_percentage = $blendPercentage)" : ""}
${(value?.supplierType && value.supplierType > 0) ? " AND o.supplier_company_key_id IN (select c.company_id from company c INNER JOIN company_type_map ctm ON ctm.company_id = c.company_id INNER JOIN company_type ct ON ct.company_type_id = ctm.company_type_id where ct.company_type_id = $supplierType )" : ""}
${(value?.supplierName && value.supplierName != '') ? " AND o.supplier_company_key_id = ANY (String_to_array($supplierName:: varchar,',')::int[])" : ""}
${(value?.birlaFibreName && value.birlaFibreName != '') ? " AND o.order_id IN (select op2.order_id FROM order_product op2  LEFT JOIN product p2 ON p2.product_id = op2.product_id WHERE op2.order_id = o.order_id  AND op2.is_deleted = 0  AND p2.birla_fibre_name = ANY (String_to_array($birlaFibreName:: varchar,',')))" : ""}
GROUP BY o.order_status,
DATE_TRUNC($granularity, order_date);


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


export default {
  
    getAllCount,
    
}