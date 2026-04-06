import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"


// const getActualProcessLoss = async (search_text, from_date, to_date, page_size, recordStartCount) => {
//     return await sequelize.query(`SELECT  
//     s.shipment_id AS shipment_id,
//     s.Invoice_number,
//     s.shipment_date,
//     vwc.company_name AS seller_company_name,
//     vwc.company_type_shortname AS seller_company_type_name,
//     vwc1.company_name AS buyer_company_name,
//     vwc1.company_type_shortname AS buyer_company_type_name,			
//     o.order_id,
//     st.product_name,
   
//    -- SUM(st.product_qty * (st.blend_percentage / 100)) AS product_qty,
//    (select SUM(shipment_product.product_qty) from shipment_product where shipment_product.shipment_id = s.shipment_id group by shipment_product.product_id limit 1) AS product_qty,
//     st.product_uom,
    
    
//     STRING_AGG(COALESCE(st.consume_product_name, ''), ', ' ORDER BY st.consume_product_name) AS consume_product_name,
    
//     SUM(
//         CASE 
//             WHEN st.consume_product_uom = 'Metric Ton' THEN ((st.consume_product_Qty * (st.consume_product_blend_percentage / 100)) * 1000)
//             ELSE (st.consume_product_Qty * (st.consume_product_blend_percentage / 100))
//         END
//     ) AS consume_product_Qty,
	
	
//     STRING_AGG(
//     CASE
//         WHEN st.consume_product_uom = 'Metric Ton' THEN 'kg'
//         ELSE st.consume_product_uom
//     END, 
//     ', ' ORDER BY st.consume_product_uom
// ) AS consume_product_uom,

// SUM(CASE 	
//         WHEN vwc.company_type_shortname = 'GM' and s.shipment_id < 52165 THEN 0
                                            
//         WHEN vwc.company_type_shortname = 'FK' THEN 0
                                            
//         WHEN product_uom = 'Meter' AND consume_product_uom = 'kg' AND opf.avg_GLM > 0 and s.shipment_id < 52165 THEN
//              ((
//                 (	
//                 ((consume_product_Qty * 1000)/ opf.avg_GLM) - product_qty)
//                      /
//                     ((consume_product_Qty * 1000)/ opf.avg_GLM))*100)

//         WHEN product_uom = 'Meter' AND consume_product_uom = 'Metric Ton' AND opf.avg_GLM > 0 and s.shipment_id < 52165 THEN
//                             ((
//                                 (	
//                                     ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM) - product_qty)
//                                                                 /
//                                                             ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM)
//                                                     )*100)
//     WHEN (consume_product_Qty > 0 and s.shipment_id < 52165) THEN 
//                                             (((consume_product_Qty - product_qty)/consume_product_Qty)*100)

//     WHEN product_uom = 'Meter' AND consume_product_uom = 'kg'  and s.shipment_id > 52164 and consume_product_Qty > 0 THEN
//     ROUND((( (consume_product_Qty - 
//                                              (((sf.fabric_width/39.4) * sf.fabric_gsm * product_qty) / 1000)
//     ) / consume_product_Qty) * 100 ),2)

//      WHEN product_uom = 'Pieces' AND consume_product_uom = 'Meter'  and s.shipment_id > 52164 and consume_product_Qty > 0 THEN
//                                              ROUND((100-((product_qty * sf.mpg)/consume_product_Qty)*100),2)

//      WHEN product_uom = 'Pieces' AND consume_product_uom = 'kg'  and s.shipment_id > 52164 and consume_product_Qty > 0 THEN
//                                           ROUND( ( 100-(((product_qty * ((sf.fabric_gsm * sf.fabric_width/39.4)/1000) * sf.mpg) * (sf.blend_percentage/ sf.consumed_blend_percentage))/consume_product_Qty)*100 ),2)




//                                             ELSE --(((consume_product_Qty - product_qty)/consume_product_Qty)*100)
//                                                     '0.00' 
//                                     END) as process_loss,
  
    		
    
//     u.email AS owner

// FROM shipment s

// INNER JOIN vw_shipment_product_data st ON s.shipment_id = st.shipment_id
// LEFT JOIN shipment_formula sf ON sf.shipment_id = s.shipment_id
// INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
// INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
// LEFT OUTER JOIN order_shipments os ON os.shipment_id = s.shipment_id AND os.is_deleted = 0			
// LEFT OUTER JOIN orders o ON o.order_id = os.order_id
// INNER JOIN users u ON u.user_id = s.created_by

 
//     LEFT JOIN process_loss pl ON pl.process_shortname = vwc.company_type_shortname
//     LEFT JOIN order_process_flow opf ON opf.order_id = o.order_id

// WHERE    (
//                                         vwc.company_name ILIKE concat( $1::varchar, '%')
//                                         OR st.product_name ILIKE concat($1::varchar, '%')  
//                                     ) 
//                                     AND (
//                                         $2::DATE is null
//                                         OR (
//                                             s.shipment_date >= CAST($2 AS DATE)  
//                                             AND s.shipment_date < DATE_ADD(CAST($3 AS DATE), INTERVAL '1 DAY')
//                                         )                       
//                                     )   
//   AND  s.is_shipped = 1 
//     AND s.is_cancelled = 0 
//     AND s.is_rejected = 0
//     AND st.consume_product_name != ''

// GROUP BY 
//     s.shipment_id, 
//     s.Invoice_number, 
//     s.shipment_date, 
//     vwc.company_name, 
//     vwc.company_type_shortname, 
//     vwc1.company_name, 
//     vwc1.company_type_shortname, 
//     o.order_id, 
//     st.product_name, 
//     st.product_uom, 
//     u.email,
// 	st.consume_product_uom,
//     opf.avg_glm, pl.process_loss,
//     sf.fabric_width,sf.fabric_gsm,sf.mpg,sf.blend_percentage,sf.consumed_blend_percentage
//     --,st.consume_product_qty,st.product_qty

// ORDER BY 
//     s.shipment_id DESC
        
        
//                                       LIMIT $4 OFFSET $5`, {
//         type: QueryTypes.SELECT,
//         bind: [search_text, from_date, to_date, page_size, recordStartCount]
//     });


// }

const getActualProcessLoss = async (search_text, from_date, to_date, page_size, recordStartCount) => {
    return await sequelize.query(`SELECT 
  sub.product_qty,
  sub.consume_product_Qty,
  sub.shipment_id,
  sub.product_name,
  sub.product_uom,
  sub.consume_product_name,
  sub.consume_product_uom,
  sub.master_consume_product_uom,
  sub.actual_consume_product_uom,
  sub.blended_product_qty,
  sub.blended_consume_product_qty,
  o.order_id, 
  sub.Invoice_number,
  sub.shipment_date,
  sub.seller_company_name,
  sub.seller_company_type_name,
  sub.buyer_company_name,
  sub.buyer_company_type_name,
  
  
(CASE 	
        WHEN sub.seller_company_type_name = 'GM' and sub.shipment_id < 54930 THEN 0.00
                                            
        WHEN sub.seller_company_type_name = 'FK' THEN 0.00
                                            
        WHEN sub.product_uom = 'Meter' AND sub.actual_consume_product_uom ILIKE 'kg' AND sub.blended_consume_product_qty > 0 AND opf.avg_GLM > 0 and sub.shipment_id < 54930 THEN
            ROUND( ((
                (	
                ((sub.blended_consume_product_qty * 1000)/ opf.avg_GLM) - sub.blended_product_qty)
                     /
                    ((sub.blended_consume_product_qty * 1000)/ opf.avg_GLM))*100),2)

        WHEN sub.product_uom = 'Meter' AND sub.actual_consume_product_uom = 'Metric Ton' AND sub.blended_consume_product_qty > 0 AND opf.avg_GLM > 0 and sub.shipment_id < 54930 THEN
                           ROUND( ((
                                (	
                                    ((sub.blended_consume_product_qty * 1000 * 1000)/ opf.avg_GLM) - sub.blended_product_qty)
                                                                /
                                                            ((sub.blended_consume_product_qty * 1000 * 1000)/ opf.avg_GLM)
                                                    )*100),2)
    WHEN (sub.blended_consume_product_qty > 0 and sub.shipment_id < 54930) THEN 
                                           ROUND( (((sub.blended_consume_product_qty - sub.blended_product_qty)/sub.blended_consume_product_qty)*100),2)

    WHEN sub.product_uom = 'Meter' AND sub.master_consume_product_uom = 'kg'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
    ROUND((( (sub.blended_consume_product_qty - (((sf.fabric_width/39.4) * sf.fabric_gsm * sub.blended_product_qty) / 1000)
    ) / sub.blended_consume_product_qty) * 100 ),2)

     WHEN sub.product_uom = 'Pieces' AND sub.master_consume_product_uom = 'Meter'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
         ROUND((((sub.blended_consume_product_qty-(sub.blended_product_qty * sf.mpg))/sub.blended_consume_product_qty)*100),2)

     WHEN sub.product_uom = 'Pieces' AND sub.master_consume_product_uom = 'kg'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
         ROUND((((sub.blended_consume_product_qty)-(((sf.fabric_width/39.4) * sf.fabric_gsm * sub.blended_product_qty * sf.mpg)/1000))/sub.blended_consume_product_qty)*100, 2)
     WHEN (sub.product_uom = sub.master_consume_product_uom and sub.blended_consume_product_qty > 0 and sub.shipment_id > 54928) THEN  
          ROUND((((sub.blended_consume_product_qty - sub.blended_product_qty)/sub.blended_consume_product_qty)*100),2)
      ELSE
              '0.00'
                                    END) as process_loss
  
    		
FROM (
  SELECT  
    s.shipment_id AS shipment_id,
	st.shipment_product_id,
    s.Invoice_number,
    s.shipment_date,
    vwc.company_name AS seller_company_name,
    vwc.company_type_shortname AS seller_company_type_name,
    vwc1.company_name AS buyer_company_name,
    vwc1.company_type_shortname AS buyer_company_type_name,			
    st.product_name,
	MAX(st.product_uom) AS product_uom,
    st.product_qty*st.blend_percentage/100 AS blended_product_qty,
    MAX(st.product_qty) AS product_qty,
    STRING_AGG(COALESCE(st.consume_product_name, ''), ', ' ORDER BY st.consume_product_name) AS consume_product_name,
    SUM(
        CASE 
            WHEN st.consume_product_uom = 'Metric Ton' THEN st.consume_product_Qty*st.consume_product_blend_percentage/100*1000
            ELSE st.consume_product_Qty * st.consume_product_blend_percentage / 100
        END
    ) AS blended_consume_product_qty,
	SUM(
        CASE 
            WHEN st.consume_product_uom = 'Metric Ton' THEN (st.consume_product_Qty * 1000)
            ELSE st.consume_product_Qty
        END
    ) AS consume_product_Qty,
	
    STRING_AGG(
    CASE
        WHEN st.consume_product_uom = 'Metric Ton' THEN 'kg'
        ELSE st.consume_product_uom
    END, 
    ', ' ORDER BY st.consume_product_uom
) AS consume_product_uom,
   MAX(p.product_uom) as master_consume_product_uom,
   MAX(st.consume_product_uom) as actual_consume_product_uom, 
    u.email AS owner

FROM shipment s
INNER JOIN vw_shipment_product_data st ON s.shipment_id = st.shipment_id
LEFT JOIN shipment_formula sf ON sf.shipment_id = s.shipment_id AND sf.shipment_product_id = st.shipment_product_id
INNER JOIN product p ON p.product_id = st.consume_product_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
INNER JOIN users u ON u.user_id = s.created_by

WHERE  s.is_shipped = 1 
    AND s.is_cancelled = 0 
    AND s.is_rejected = 0
    AND s.is_deleted = 0
    AND st.consume_product_name != ''

GROUP BY 
    s.shipment_id, 
    s.Invoice_number, 
    s.shipment_date, 
    vwc.company_name, 
    vwc.company_type_shortname, 
    vwc1.company_name, 
    vwc1.company_type_shortname,  
    st.product_name,
	st.shipment_product_id,
    u.email,
	st.product_qty,
	st.blend_percentage,
    sf.fabric_width,sf.fabric_gsm,sf.mpg,sf.blend_percentage,sf.consumed_blend_percentage
) AS sub
LEFT JOIN shipment_formula sf ON sf.shipment_product_id = sub.shipment_product_id
LEFT OUTER JOIN order_shipments os ON os.shipment_id = sub.shipment_id AND os.is_deleted = 0			
LEFT OUTER JOIN orders o ON o.order_id = os.order_id
LEFT JOIN order_process_flow opf ON opf.order_id = o.order_id

WHERE    (
                                        sub.seller_company_name ILIKE concat( $1::varchar, '%')
                                        OR sub.product_name ILIKE concat($1::varchar, '%')  
                                    ) 
                                    AND (
                                        $2::DATE is null
                                        OR (
                                            sub.shipment_date >= CAST($2 AS DATE)  
                                            AND sub.shipment_date < DATE_ADD(CAST($3 AS DATE), INTERVAL '1 DAY')
                                        )                       
                                    )   
ORDER BY 
    sub.shipment_id DESC
    LIMIT $4 OFFSET $5`, {
        type: QueryTypes.SELECT,
        bind: [search_text, from_date, to_date, page_size, recordStartCount]
    });


}

const getActualProcessLossAll = async (search_text, from_date, to_date) => {

   
    return await sequelize.query(`SELECT  s.shipment_id AS shipment_id,
    s.Invoice_number,
    s.shipment_date,
    vwc.company_name as seller_company_name,
    vwc.company_type_shortname as seller_company_type_name,
    vwc1.company_name as buyer_company_name,
    vwc1.company_type_shortname as buyer_company_type_name,			
    o.order_id, 
    st.product_name,
    (st.product_qty * (st.blend_percentage/100)) as product_qty,
    st.product_uom,
    CONCAT(st.consume_product_name , ',') as consume_product_name,
    SUM(
                                    CASE 
                                            WHEN st.consume_product_uom = 'Metric Ton' THEN ((st.consume_product_Qty * (st.consume_product_blend_percentage/100)) * 1000)
                                            ELSE (st.consume_product_Qty * (st.consume_product_blend_percentage/100))
                                            END
                                    ) as consume_product_Qty,
    CONCAT((
        CASE 
            WHEN st.consume_product_uom = 'Metric Ton' THEN 'kg'
            ELSE st.consume_product_uom
            END
    ) ,'  ')as consume_product_uom,			
    u.email as owner,
   (CASE 	
                                            WHEN vwc.company_type_shortname = 'GM' and s.shipment_id < 54930 THEN 0
                                            
                                            WHEN vwc.company_type_shortname = 'FK' THEN 0
                                            
                                            
                                            WHEN product_uom = 'Meter' AND consume_product_uom = 'kg' AND opf.avg_GLM > 0 and s.shipment_id < 52165 THEN
                                                ((
                                                        (	
                                                            ((consume_product_Qty * 1000)/ opf.avg_GLM) - product_qty)
                                                                /
                                                            ((consume_product_Qty * 1000)/ opf.avg_GLM)
                                                    )*100)
                                            WHEN product_uom = 'Meter' AND consume_product_uom = 'Metric Ton' AND opf.avg_GLM > 0 and s.shipment_id < 54930 THEN
                                                ((
                                                        (	
                                                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM) - product_qty)
                                                                /
                                                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM)
                                                    )*100)
    WHEN (consume_product_Qty > 0 and s.shipment_id < 54930) THEN 
                                            (((consume_product_Qty - product_qty)/consume_product_Qty)*100)

    WHEN product_uom = 'Meter' AND consume_product_uom = 'kg'  and s.shipment_id > 54929 and consume_product_Qty > 0 THEN
                                             ROUND((( (consume_product_Qty - 
                                             (((sf.fabric_width/39.4) * sf.fabric_gsm * product_qty) / 1000)
    ) / consume_product_Qty) * 100 ),2)

     WHEN product_uom = 'Pieces' AND consume_product_uom = 'Meter'  and s.shipment_id > 54929 and consume_product_Qty > 0 THEN
                                             ROUND((100-((product_qty * sf.mpg)/consume_product_Qty)*100),2)

     WHEN product_uom = 'Pieces' AND consume_product_uom = 'kg'  and s.shipment_id > 54929 and consume_product_Qty > 0 THEN
                                          ROUND( ( 100-(((product_qty * ((sf.fabric_gsm * sf.fabric_width/39.4)/1000) * sf.mpg) * (sf.blend_percentage/ sf.consumed_blend_percentage))/consume_product_Qty)*100 ),2)




                                            ELSE --(((consume_product_Qty - product_qty)/consume_product_Qty)*100)
                                                    '0.00' 
                                    END) as process_loss,
    pl.process_loss as standard_loss
    FROM vw_shipment_product_data st
    
    INNER JOIN shipment s ON s.shipment_id = st.shipment_id
    INNER JOIN users u ON u.user_id = s.created_by
    INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
    LEFT OUTER JOIN order_shipments os on os.shipment_id = s.shipment_id AND os.is_deleted = 0			
    LEFT OUTER JOIN orders o on o.order_id = os.order_id
    LEFT JOIN process_loss pl ON pl.process_shortname = vwc.company_type_shortname
    LEFT JOIN order_process_flow opf ON opf.order_id = o.order_id
    WHERE ( $1 :: varchar is NULL OR
        vwc.company_name ILIKE concat($1::varchar, '%')
        OR st.product_name ILIKE concat($1::varchar, '%')  
    ) 
    AND (
        $2::DATE is null
        OR (
            s.shipment_date >= CAST($2 AS DATE)  
            AND s.shipment_date < DATE_ADD(CAST($3 AS DATE), INTERVAL '1 DAY')
        )                       
    )   
            GROUP BY s.shipment_id, s.Invoice_number,s.shipment_date,
                    vwc.company_name, vwc.company_type_name,vwc.company_type_shortname, vwc1.company_type_shortname,st.consume_product_name,st.consume_product_uom , vwc1.company_name, vwc1.company_type_name,
                    st.product_name,st.product_qty,st.product_uom, st.blend_percentage,
                    u.email,o.order_id,st.consume_product_Qty, opf.avg_glm, pl.process_loss,sf.fabric_width,sf.fabric_gsm,sf.mpg,sf.blend_percentage,sf.consumed_blend_percentage
            ORDER BY shipment_id DESC`, {
type: QueryTypes.SELECT,
bind: [search_text, from_date, to_date]
});




}

const getTotalCountActualProcessLoss = async (search_text, from_date, to_date) => {
    return await sequelize.query(`SELECT 
  sub.product_qty,
  sub.consume_product_Qty,
  sub.shipment_id,
  sub.product_name,
  sub.product_uom,
  sub.consume_product_name,
  sub.consume_product_uom,
  sub.master_consume_product_uom,
  sub.actual_consume_product_uom,
  sub.blended_product_qty,
  sub.blended_consume_product_qty,
  o.order_id, 
  sub.Invoice_number,
  sub.shipment_date,
  sub.seller_company_name,
  sub.seller_company_type_name,
  sub.buyer_company_name,
  sub.buyer_company_type_name,
  
  
(CASE 	
        WHEN sub.seller_company_type_name = 'GM' and sub.shipment_id < 54930 THEN 0.00
                                            
        WHEN sub.seller_company_type_name = 'FK' THEN 0.00
                                            
        WHEN sub.product_uom = 'Meter' AND sub.actual_consume_product_uom ILIKE 'kg' AND sub.blended_consume_product_qty > 0 AND opf.avg_GLM > 0 and sub.shipment_id < 54930 THEN
            ROUND( ((
                (	
                ((sub.blended_consume_product_qty * 1000)/ opf.avg_GLM) - sub.blended_product_qty)
                     /
                    ((sub.blended_consume_product_qty * 1000)/ opf.avg_GLM))*100),2)

        WHEN sub.product_uom = 'Meter' AND sub.actual_consume_product_uom = 'Metric Ton' AND sub.blended_consume_product_qty > 0 AND opf.avg_GLM > 0 and sub.shipment_id < 54930 THEN
                           ROUND( ((
                                (	
                                    ((sub.blended_consume_product_qty * 1000 * 1000)/ opf.avg_GLM) - sub.blended_product_qty)
                                                                /
                                                            ((sub.blended_consume_product_qty * 1000 * 1000)/ opf.avg_GLM)
                                                    )*100),2)
    WHEN (sub.blended_consume_product_qty > 0 and sub.shipment_id < 54930) THEN 
                                           ROUND( (((sub.blended_consume_product_qty - sub.blended_product_qty)/sub.blended_consume_product_qty)*100),2)

    WHEN sub.product_uom = 'Meter' AND sub.master_consume_product_uom = 'kg'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
    ROUND((( (sub.blended_consume_product_qty - (((sf.fabric_width/39.4) * sf.fabric_gsm * sub.blended_product_qty) / 1000)
    ) / sub.blended_consume_product_qty) * 100 ),2)

     WHEN sub.product_uom = 'Pieces' AND sub.master_consume_product_uom = 'Meter'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
         ROUND((((sub.blended_consume_product_qty-(sub.blended_product_qty * sf.mpg))/sub.blended_consume_product_qty)*100),2)

     WHEN sub.product_uom = 'Pieces' AND sub.master_consume_product_uom = 'kg'  and sub.shipment_id > 54929 and sub.blended_consume_product_qty > 0 THEN
         ROUND((((sub.blended_consume_product_qty)-(((sf.fabric_width/39.4) * sf.fabric_gsm * sub.blended_product_qty * sf.mpg)/1000))/sub.blended_consume_product_qty)*100, 2)
     WHEN (sub.product_uom = sub.master_consume_product_uom and sub.blended_consume_product_qty > 0 and sub.shipment_id > 54928) THEN  
          ROUND((((sub.blended_consume_product_qty - sub.blended_product_qty)/sub.blended_consume_product_qty)*100),2)
      ELSE
              '0.00'
                                    END) as process_loss
  
    		
FROM (
  SELECT  
    s.shipment_id AS shipment_id,
	st.shipment_product_id,
    s.Invoice_number,
    s.shipment_date,
    vwc.company_name AS seller_company_name,
    vwc.company_type_shortname AS seller_company_type_name,
    vwc1.company_name AS buyer_company_name,
    vwc1.company_type_shortname AS buyer_company_type_name,			
    st.product_name,
	MAX(st.product_uom) AS product_uom,
    st.product_qty*st.blend_percentage/100 AS blended_product_qty,
    MAX(st.product_qty) AS product_qty,
    STRING_AGG(COALESCE(st.consume_product_name, ''), ', ' ORDER BY st.consume_product_name) AS consume_product_name,
    SUM(
        CASE 
            WHEN st.consume_product_uom = 'Metric Ton' THEN st.consume_product_Qty*st.consume_product_blend_percentage/100*1000
            ELSE st.consume_product_Qty * st.consume_product_blend_percentage / 100
        END
    ) AS blended_consume_product_qty,
	SUM(
        CASE 
            WHEN st.consume_product_uom = 'Metric Ton' THEN (st.consume_product_Qty * 1000)
            ELSE st.consume_product_Qty
        END
    ) AS consume_product_Qty,
	
    STRING_AGG(
    CASE
        WHEN st.consume_product_uom = 'Metric Ton' THEN 'kg'
        ELSE st.consume_product_uom
    END, 
    ', ' ORDER BY st.consume_product_uom
) AS consume_product_uom,
   MAX(p.product_uom) as master_consume_product_uom,
   MAX(st.consume_product_uom) as actual_consume_product_uom, 
    u.email AS owner

FROM shipment s
INNER JOIN vw_shipment_product_data st ON s.shipment_id = st.shipment_id
LEFT JOIN shipment_formula sf ON sf.shipment_id = s.shipment_id AND sf.shipment_product_id = st.shipment_product_id
INNER JOIN product p ON p.product_id = st.consume_product_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
INNER JOIN users u ON u.user_id = s.created_by

WHERE  s.is_shipped = 1 
    AND s.is_cancelled = 0 
    AND s.is_rejected = 0
    AND s.is_deleted = 0
    AND st.consume_product_name != ''

GROUP BY 
    s.shipment_id, 
    s.Invoice_number, 
    s.shipment_date, 
    vwc.company_name, 
    vwc.company_type_shortname, 
    vwc1.company_name, 
    vwc1.company_type_shortname,  
    st.product_name,
	st.shipment_product_id,
    u.email,
	st.product_qty,
	st.blend_percentage,
    sf.fabric_width,sf.fabric_gsm,sf.mpg,sf.blend_percentage,sf.consumed_blend_percentage
) AS sub
LEFT JOIN shipment_formula sf ON sf.shipment_product_id = sub.shipment_product_id
LEFT OUTER JOIN order_shipments os ON os.shipment_id = sub.shipment_id AND os.is_deleted = 0			
LEFT OUTER JOIN orders o ON o.order_id = os.order_id
LEFT JOIN order_process_flow opf ON opf.order_id = o.order_id

WHERE    (
                                        sub.seller_company_name ILIKE concat( $1::varchar, '%')
                                        OR sub.product_name ILIKE concat($1::varchar, '%')  
                                    ) 
                                    AND (
                                        $2::DATE is null
                                        OR (
                                            sub.shipment_date >= CAST($2 AS DATE)  
                                            AND sub.shipment_date < DATE_ADD(CAST($3 AS DATE), INTERVAL '1 DAY')
                                        )                       
                                    )`, {
        type: QueryTypes.SELECT,
        bind: [search_text, from_date, to_date]
    })
}

const getDefinedProcessLoss = async () => {
    return await sequelize.query(`SELECT process_loss_id, process_name, min_process_loss_woven, max_process_loss_woven, min_process_loss_knits, max_process_loss_knits, min_process_loss_flatknit, max_process_loss_flatknit
		                                        FROM process_loss order by process_loss_id;`, {
        type: QueryTypes.SELECT
    })
}

const updateDefinedProcessLoss = async (results) => {
    for (var i = 0; i < results.length; i++) {
        try {
            const result = await sequelize.transaction(async (t) => {
                await sequelize.query(`UPDATE process_loss
                            SET min_process_loss_woven = $min_process_loss_woven,
                                max_process_loss_woven = $max_process_loss_woven,
                                min_process_loss_knits = $min_process_loss_knits,
                                max_process_loss_knits = $max_process_loss_knits,
                                min_process_loss_flatknit = $min_process_loss_flatknit,
                                max_process_loss_flatknit = $max_process_loss_flatknit
                            WHERE process_loss_id = $process_loss_id;`, {
                    bind: results[i],
                    type: QueryTypes.UPDATE
                })
            })
        } catch (err) {
            return err;
        }
    }
}


export default {
    getActualProcessLoss,
    getTotalCountActualProcessLoss,
    getDefinedProcessLoss,
    updateDefinedProcessLoss,
    getActualProcessLossAll
}