import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getCompanyidOfstocksLot = async(results)=>{
    console.log("DAO results",results);
    const res =await sequelize.query(`SELECT company_id FROM vw_companies WHERE company_key_id=$companyKeyid;`,{
        bind: results,
        type:QueryTypes.SELECT
    });
 console.log(res);
    if (res.length>0){
        return res[0].company_id;
    }
    else{
        return 0 ;
    }

}

const getAllstocksLotsforCompany = async(results)=>{
    console.log(results);
    const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
    sl.stock_lot_id,
    sl.lot_number,
    p.product_name,
    pt.product_type_name,
    (sl.product_qty - sl.product_consume_qty) as product_qty,
    sl.product_uom,			
    sl.blend_percentage,
    sl.product_source,
    sl.created_date,
    vwc.company_name as supplier_company_name,
    s.invoice_number,
    vwc1.company_name as company_name,
    vwc1.parent_company_id as parent_company_id,
    pc.company_name as parent_company_name
    
FROM stock_lots sl
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id	
LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id

WHERE 
    sl.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE company_key_id=$companyId
        UNION
        SELECT company_key_id FROM vw_companies WHERE parent_company_id=$companyId)
    AND (sl.product_qty - sl.product_consume_qty) >0 
    AND sl.is_deleted =0
ORDER BY sl.created_date DESC;`,{
    type: QueryTypes.SELECT,
    bind: results
});

return res;

}



const getStocklotByid = async(results)=>{
    const resp = await sequelize.query(`SELECT 	sl.stock_lot_id,
    sl.lot_number,
    sl.product_id,
    (sl.product_qty - sl.product_consume_qty) as product_qty,
    sl.product_uom,
    sl.blend_percentage,
    sl.created_date
    
FROM stock_lots sl
WHERE sl.stock_lot_id = $stockLotId
    AND is_deleted=0;`,{
        type: QueryTypes.SELECT,
        bind: results
    });
    
    return resp;
}

const getTotalrecordCount = async(results)=>{

    const res = await sequelize.query(`SELECT COUNT(sl.stock_lot_id)
    FROM stock_lots sl
    INNER JOIN product p ON p.product_id = sl.product_id
    INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
    LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
    INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
    WHERE sl.company_key_id IN (
            SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
            UNION
            SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
        )
        AND (sl.product_qty - sl.product_consume_qty) > 0
        AND (
            $searchText::varchar IS NULL 
            OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT( $searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
        )
       
        AND sl.is_deleted = 0;`,{

    type: QueryTypes.SELECT,
        bind: results
});
return res[0].count;
}

const getStocklots = async(results)=>{
    console.log("results results",results);
    const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
    sl.stock_lot_id,
        sl.lot_number,
        p.product_name,
        pt.product_type_name,
        (sl.product_qty - sl.product_consume_qty) as product_qty,
        sl.product_qty as invoice_qty,
        sl.product_consume_qty,
        sl.product_uom,
        sl.blend_percentage,
        sl.product_source,
        sl.created_date,
        vwc.company_name as supplier_company_name,
        s.invoice_number,
        vwc1.company_name as company_name,
        vwc1.parent_company_id as parent_company_id,
        pc.company_name as parent_company_name
    FROM stock_lots sl
    INNER JOIN product p ON p.product_id = sl.product_id
    INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
    LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
    INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
    WHERE sl.company_key_id IN (
            SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
            UNION
            SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
        )
        AND (sl.product_qty - sl.product_consume_qty) > 0
        AND (
            $searchText::varchar IS NULL 
            OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
        )
       
        AND sl.is_deleted = 0
    ORDER BY sl.created_date DESC
    LIMIT $pageSize OFFSET $recordStartCount ;`,{ 

        type: QueryTypes.SELECT,
            bind: results
    });
    return res;
}

const getStocklotsDownload = async(results)=>{
    const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
    sl.stock_lot_id,
        sl.lot_number,
        p.product_name,
        pt.product_type_name,
        (sl.product_qty - sl.product_consume_qty) as product_qty,
        sl.product_qty as invoice_qty,
        sl.product_consume_qty,
        sl.product_uom,
        sl.blend_percentage,
        sl.product_source,
        sl.created_date,
        vwc.company_name as supplier_company_name,
        s.invoice_number,
        vwc1.company_name as company_name,
        vwc1.parent_company_id as parent_company_id,
        pc.company_name as parent_company_name
    FROM stock_lots sl
    INNER JOIN product p ON p.product_id = sl.product_id
    INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
    LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
    INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
    WHERE sl.company_key_id IN (
            SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
            UNION
            SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
        )
        AND (sl.product_qty - sl.product_consume_qty) > 0
        AND (
            $searchText::varchar IS NULL 
            OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT($searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT( $searchText::varchar, '%')
        )
       
        AND sl.is_deleted = 0
    ORDER BY sl.created_date DESC;`,{ 

        type: QueryTypes.SELECT,
            bind: results
    });
    return res;
}

// DAO to get all the permissible stocks basis count value, blend percentage and selected process.
const getStockLotsByShipmentProductId = async(results)=>{
    console.log("KHANS ", results)
        const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
        sl.stock_lot_id,
            sl.lot_number,
            p.product_name,
            pt.product_type_name,
            (sl.product_qty - sl.product_consume_qty) as product_qty,
            sl.product_uom,
            sl.blend_percentage,
            sl.product_source,
            sl.created_date,
            vwc.company_name as supplier_company_name,
            s.invoice_number,
            vwc1.company_name as company_name,
            vwc1.parent_company_id as parent_company_id,
            pc.company_name as parent_company_name
        FROM stock_lots sl
        INNER JOIN product p ON p.product_id = sl.product_id
        INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
        LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
        INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
        WHERE  
         ($countValue::varchar IS NULL OR string_to_array(p.count_value, ', ') <@ string_to_array($countValue::varchar, ', ') OR p.product_type_id NOT IN (2,3)) 
        AND (($consumedBlendPercentage::varchar IS NULL AND ((sl.blend_percentage between $minBlend and $maxBlend OR (sl.blend_percentage = 100 AND p.product_type_id in (1, 2)))) OR ($consumedBlendPercentage::varchar LIKE '100' AND sl.blend_percentage = 100) OR ($consumedBlendPercentage::varchar NOT LIKE '100' AND sl.blend_percentage between $minBlend and $maxBlend)))  
        AND ($productTypeId = 0 OR p.product_type_id = $productTypeId) AND p.product_classification = $productClassification
         AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
            )
           
            AND sl.is_deleted = 0
        ORDER BY sl.created_date DESC
        LIMIT $pageSize OFFSET $recordStartCount ;`,{
   
            type: QueryTypes.SELECT,
                bind: results
        });
        return res;
    }

    const getStockLotsByShipmentProductIdCount = async(results)=>{

        const res = await sequelize.query(`SELECT COUNT(sl.stock_lot_id)
        FROM stock_lots sl
        INNER JOIN product p ON p.product_id = sl.product_id
        INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
        LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
        INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
        WHERE  ($countValue::varchar IS NULL OR string_to_array(p.count_value, ', ') <@ string_to_array($countValue::varchar, ', ') OR p.product_type_id NOT IN (2,3)) 
        AND (($consumedBlendPercentage::varchar IS NULL AND ((sl.blend_percentage between $minBlend and $maxBlend OR (sl.blend_percentage = 100 AND p.product_type_id in (1, 2)))) OR ($consumedBlendPercentage::varchar LIKE '100' AND sl.blend_percentage = 100) OR ($consumedBlendPercentage::varchar NOT LIKE '100' AND sl.blend_percentage between $minBlend and $maxBlend)))       
        AND ($productTypeId = 0 OR p.product_type_id = $productTypeId) AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
            )
           
            AND sl.is_deleted = 0;`,{
    
        type: QueryTypes.SELECT,
            bind: results
    });
    return res[0].count;
    }

    const getShipmentProductById = async(shipmentProductId)=>{
        console.log("getShipmentProductById ", shipmentProductId)
            const res = await sequelize.query(`SELECT 
                sp.selected_process,
                sp.blend_percentage,
                sp.product_id,
                p.product_type_id,
                p.count_value,
                p.birla_fibre_name,
                p.product_classification            
                FROM shipment_product sp
            INNER JOIN product p ON p.product_id = sp.product_id
            WHERE sp.shipment_product_id = $shipmentProductId and sp.is_deleted = 0;`,{
       
                type: QueryTypes.SELECT,
                    bind: { shipmentProductId }
            });
            console.log("res res", res)
            return res[0];
        }

        const getConsumedBlendPercentage = async(shipmentProductId)=>{
            console.log("getConsumedBlendPercentage ", shipmentProductId)
                const res = await sequelize.query(`SELECT 
                    sl.blend_percentage             
                    FROM shipment_product sp
                INNER JOIN shipment_product_lots spl ON spl.shipment_product_id = sp.shipment_product_id
                INNER JOIN stock_lots sl ON sl.stock_lot_id = spl.consume_stock_lot_id
                WHERE sp.shipment_product_id = $shipmentProductId and sp.is_deleted = 0 AND spl.is_deleted = 0;;`,{
           
                    type: QueryTypes.SELECT,
                        bind: { shipmentProductId }
                });
                console.log("res getConsumedBlendPercentage", res)
                return res[0]?.blend_percentage;
            }

// DAO to get all the permissible stocks basis product and bled% i.e, only those lot which contains shipped products with exact blend% shall be visible.
const getStockLotsByShipmentProductIdAndBlendPercentage = async(results)=>{
        const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
        sl.stock_lot_id,
            sl.lot_number,
            p.product_name,
            pt.product_type_name,
            (sl.product_qty - sl.product_consume_qty) as product_qty,
            sl.product_uom,
            sl.blend_percentage,
            sl.product_source,
            sl.created_date,
            vwc.company_name as supplier_company_name,
            s.invoice_number,
            vwc1.company_name as company_name,
            vwc1.parent_company_id as parent_company_id,
            pc.company_name as parent_company_name
        FROM stock_lots sl
        INNER JOIN product p ON p.product_id = sl.product_id
        INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
        LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
        INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
        WHERE  
              p.product_id = $productId AND sl.blend_percentage = $blendPercentage AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
            )
           
            AND sl.is_deleted = 0
        ORDER BY sl.created_date DESC
        LIMIT $pageSize OFFSET $recordStartCount ;`,{
   
            type: QueryTypes.SELECT,
                bind: results
        });
        return res;
    }

    const getStockLotsForTradersAndBuyingHouseCount = async(results)=>{

        const res = await sequelize.query(`SELECT COUNT(sl.stock_lot_id)
        FROM stock_lots sl
        INNER JOIN product p ON p.product_id = sl.product_id
        INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
        LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
        INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
        LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
        WHERE  
              p.product_id = $productId AND sl.blend_percentage = $blendPercentage AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT( $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT($searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT( $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT( $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT($searchText::varchar, '%')
            )
           
            AND sl.is_deleted = 0;`,{
    
        type: QueryTypes.SELECT,
            bind: results
    });
    return res[0].count;
    }
 
export default {
    getCompanyidOfstocksLot,
    getAllstocksLotsforCompany,
    getStocklots,
    getTotalrecordCount,
    getStocklotByid,
    getStocklotsDownload,
    getStockLotsByShipmentProductId,
    getStockLotsByShipmentProductIdCount,
    getShipmentProductById,
    getConsumedBlendPercentage,
    getStockLotsByShipmentProductIdAndBlendPercentage,
    getStockLotsForTradersAndBuyingHouseCount
}