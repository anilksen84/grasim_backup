import sequelize from "../../config/config.js"
import { QueryTypes } from "sequelize"


const getActualProcessLoss = async (search_text, from_date, to_date, page_size, recordStartCount) => {

    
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
                                    ) ,',')as consume_product_uom,			
                                    u.email as owner,
                                    (CASE 	
                                            WHEN vwc.company_type_shortname = 'GM' THEN 0
                                            
                                            WHEN vwc.company_type_shortname = 'FK' THEN 0
                                            
                                            
                                            WHEN product_uom = 'Meter' AND consume_product_uom = 'kg' AND opf.avg_GLM != 0 THEN
                                                ((
                                                        (	
                                                            ((consume_product_Qty * 1000)/ opf.avg_GLM) - product_qty)
                                                                /
                                                            ((consume_product_Qty * 1000)/ opf.avg_GLM)
                                                    )*100)
                                            WHEN product_uom = 'Meter' AND consume_product_uom = 'Metric Ton' AND opf.avg_GLM != 0 THEN
                                                ((
                                                        (	
                                                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM) - product_qty)
                                                                /
                                                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM)
                                                    )*100)
                                            WHEN (consume_product_Qty > 0) THEN 
                                            (((consume_product_Qty - product_qty)/consume_product_Qty)*100)
                                            ELSE --(((consume_product_Qty - product_qty)/consume_product_Qty)*100)
                                                    '0.000' 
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
                                    WHERE (
                                        vwc.company_name like concat('%', $1::varchar, '%')
                                        OR st.product_name like concat('%', $1::varchar, '%')  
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
                                                    u.email,o.order_id,st.consume_product_Qty, opf.avg_glm, pl.process_loss
                                            ORDER BY shipment_id DESC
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
    ) ,',')as consume_product_uom,			
    u.email as owner,
    (CASE 	
            WHEN vwc.company_type_shortname = 'GM' THEN 0
            
            WHEN vwc.company_type_shortname = 'FK' THEN 0
            
            
            WHEN product_uom = 'Meter' AND consume_product_uom = 'kg' AND opf.avg_GLM != 0 THEN
                ((
                        (	
                            ((consume_product_Qty * 1000)/ opf.avg_GLM) - product_qty)
                                /
                            ((consume_product_Qty * 1000)/ opf.avg_GLM)
                    )*100)
            WHEN product_uom = 'Meter' AND consume_product_uom = 'Metric Ton' AND opf.avg_GLM != 0 THEN
                ((
                        (	
                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM) - product_qty)
                                /
                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM)
                    )*100)
            WHEN (consume_product_Qty > 0) THEN 
            (((consume_product_Qty - product_qty)/consume_product_Qty)*100)
            ELSE --(((consume_product_Qty - product_qty)/consume_product_Qty)*100)
                    '0.000' 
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
    WHERE (
        vwc.company_name like concat('%', $1::varchar, '%')
        OR st.product_name like concat('%', $1::varchar, '%')  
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
                    u.email,o.order_id,st.consume_product_Qty, opf.avg_glm, pl.process_loss
            ORDER BY shipment_id DESC LIMIT 100000000000000000000`, {
type: QueryTypes.SELECT,
bind: [search_text, from_date, to_date]
});




}

const getTotalCountActualProcessLoss = async (search_text, from_date, to_date) => {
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
    ) ,',')as consume_product_uom,			
    u.email as owner,
    (CASE 	
            WHEN vwc.company_type_shortname = 'GM' THEN 0
            
            WHEN vwc.company_type_shortname = 'FK' THEN 0
            
            
            WHEN product_uom = 'Meter' AND consume_product_uom = 'kg' AND opf.avg_GLM != 0 THEN
                ((
                        (	
                            ((consume_product_Qty * 1000)/ opf.avg_GLM) - product_qty)
                                /
                            ((consume_product_Qty * 1000)/ opf.avg_GLM)
                    )*100)
            WHEN product_uom = 'Meter' AND consume_product_uom = 'Metric Ton' AND opf.avg_GLM != 0 THEN
                ((
                        (	
                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM) - product_qty)
                                /
                            ((consume_product_Qty * 1000 * 1000)/ opf.avg_GLM)
                    )*100)
            WHEN (consume_product_Qty > 0) THEN 
            (((consume_product_Qty - product_qty)/consume_product_Qty)*100)
            ELSE --(((consume_product_Qty - product_qty)/consume_product_Qty)*100)
                    '0.000' 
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
    WHERE (
        vwc.company_name like concat('%', $1::varchar, '%')
        OR st.product_name like concat('%', $1::varchar, '%')  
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
                    u.email,o.order_id,st.consume_product_Qty, opf.avg_glm, pl.process_loss
            ORDER BY shipment_id DESC`, {
        type: QueryTypes.SELECT,
        bind: [search_text, from_date, to_date]
    })
}

const getDefinedProcessLoss = async () => {
    return await sequelize.query(`SELECT process_loss_id, process_name, process_loss
		                                        FROM process_loss;`, {
        type: QueryTypes.SELECT
    })
}

const updateDefinedProcessLoss = async (results) => {
    for (var i = 0; i < results.length; i++) {
        try {
            const result = await sequelize.transaction(async (t) => {
                await sequelize.query(`UPDATE process_loss
                            SET process_loss = $process_loss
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