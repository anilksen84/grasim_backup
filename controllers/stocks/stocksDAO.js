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

    const res = await sequelize.query(`SELECT distinct COUNT(sl.stock_lot_id)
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
            OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
        )
           
       AND (
                $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = ''
                OR (
                    s.invoice_date >= CAST($fromDate::date AS DATE)  
                    AND s.invoice_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                ) 
            )
       
         AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))

        AND ( $productType :: VARCHAR = '' OR  $productType :: VARCHAR IS NULL
            OR pt.product_type_name ILIKE  concat('%', $productType::varchar, '%'))

        AND (CAST($blendPercent AS INTEGER) = 0 OR sl.blend_percentage = CAST($blendPercent AS INTEGER))

       
        AND sl.is_deleted = 0;
        `,{

    type: QueryTypes.SELECT,
        bind: results
});
return res[0].count;
}

const getStocklots = async(results)=>{
    // console.log("results results",results);
    const res = await sequelize.query(`SELECT distinct ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
    sl.stock_lot_id,
        sl.lot_number,
        p.product_name,
        p.birla_fibre_name,
        p.count_value,
        p.product_classification,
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
        TO_CHAR(s.invoice_date, 'DD-MM-YYYY') as invoice_date,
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
            OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT('%',$searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
            OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
            
        )
       AND (
                $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = ''
                OR (
                    s.invoice_date >= CAST($fromDate::date AS DATE)  
                    AND s.invoice_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                ) 
            )
        AND sl.is_deleted = 0
        AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))

        AND ( $productType:: VARCHAR = '' OR  $productType :: VARCHAR IS NULL
            OR pt.product_type_name ILIKE  concat('%', $productType::varchar, '%'))


        AND (CAST($blendPercent AS INTEGER) = 0 OR sl.blend_percentage = CAST($blendPercent AS INTEGER))


            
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
        p.birla_fibre_name,
        p.count_value,
        p.product_classification,
        pt.product_type_name,
       -- (sl.product_qty - sl.product_consume_qty) as product_qty,
       -- sl.product_qty as invoice_qty,
       -- sl.product_consume_qty,
        sl.product_uom,
        CASE       
        when sl.product_uom = 'kg' then (sl.product_qty - sl.product_consume_qty)/1000   
        ELSE (sl.product_qty - sl.product_consume_qty)
        END AS product_qty,

        CASE       
        when sl.product_uom = 'kg' then (sl.product_consume_qty)/1000   
        ELSE sl.product_consume_qty
        END AS product_consume_qty,

        CASE       
        when sl.product_uom = 'kg' then (sl.product_qty)/1000   
        ELSE sl.product_qty
        END AS invoice_qty,

        CASE       
        when sl.product_uom = 'kg' then 'Metric Ton'   
        ELSE sl.product_uom
        END AS product_uom ,

        sl.blend_percentage,
        sl.product_source,
        sl.created_date,
        vwc.company_name as supplier_company_name,
        s.invoice_number,
        TO_CHAR(s.invoice_date, 'DD-MM-YYYY') as invoice_date,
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
            OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%') 
            OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
            OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
        )
        AND (
                $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = ''
                OR (
                    s.invoice_date >= CAST($fromDate::date AS DATE)  
                    AND s.invoice_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                ) 
            )
        AND sl.is_deleted = 0

         AND ( $birlaProduct :: VARCHAR = '' OR  $birlaProduct :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $birlaProduct::varchar, '%'))

        AND ( $productType:: VARCHAR = '' OR  $productType :: VARCHAR IS NULL
            OR pt.product_type_name ILIKE  concat('%', $productType::varchar, '%'))


        AND (CAST($blendPercent AS INTEGER) = 0 OR sl.blend_percentage = CAST($blendPercent AS INTEGER))
    ORDER BY sl.created_date DESC;`,{ 

        type: QueryTypes.SELECT,
            bind: results
    });
    return res;
}

/* 
 DAO to get all the permissible stocks basis count value, blend percentage, product classification, product UOM and selected process.
 COUNT VALUE - Filtration basis count value is applicable if the consumed product is Greige or Yarn and shipped product is finish or greige. (NEED TO CONFIRM ON THE CASES WHERE COUNT_VALUE IS NA FOR SHIPPED AND CONSUMED PRODUCT).
 PRODUCT CLASSIFICATION - Filtration basis product classification is applicable if and only if the consumed product is either Finish or Greige.
 BLEND PERCENTAGE - Stock lots with +/- 2 and 100% blends are allowed if consumed product is either Yarn or Fibre, otherwise +/- 2 of shipped product blend percentage is applicable. Once a lot is attached then on subequent attachment, if 1st lot is at 100 then all shall be at 100, otherwise +/- 2 shall be followed.
 If consumed product is Yarn, all stock lots with blend ranging from -2% of blend % of the selected product to 100% will be visible. Once user selects first stock, it’ll only be permitted to attach additional stocks with blend between +-2% of the blend of first stock lot attached. - Revised to handle china cases on 06.10.2025.
 PRODUCT UOM - Case 1 - To filter stock lots by unit of measurement, ensuring that if the shipment product is in kg, only stock lots in kg are available, and likewise for meters (Currently, applicable when shipment product is Finished Fabric and consumed product is Greige Fabric). 
               Case 2 - At the time of the first stock attachment while shipping a garment product, knits can be selected in either kg or meters. Once the initial selection is made, the system will lock subsequent stock attachments to the same unit (Currently, applicable when shipment product is Garment and consumed product is either Finished or Greige Fabric).
 SELECTED PROCESS - Used when shipment is placed from IP login. Basis selected process we shall be displaying the stock lots and only one type of lot shall be allowed for a single product in a shipment.
 */
const getStockLotsByShipmentProductId = async(results)=>{
    // console.log("KHANS ", results)
        const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id,
        sl.stock_lot_id,
            sl.lot_number,
            p.product_name,
            p.product_classification,
            p.birla_fibre_name, 
            p.count_value,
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
         ($countValue::varchar IS NULL OR 
    array(
        SELECT trim(both ' ' from unnest(string_to_array(p.count_value, ',')))
    ) <@ 
    array(
        SELECT trim(both ' ' from unnest(string_to_array($countValue::varchar, ',')))
    )
 OR p.product_type_id NOT IN (2,3) OR $shipmentProductTypeId = 5) 
         AND ($productTypeId = 0 OR p.product_type_id = $productTypeId)
         AND ((p.product_type_id IN (3,4) AND p.product_classification = $productClassification)
         OR (p.product_type_id NOT IN (3,4)))
        AND (($blendPercentage = 0 AND ((sl.blend_percentage between $minBlend and $maxBlend OR (sl.blend_percentage = 100 AND p.product_type_id in (1, 2)))) OR sl.blend_percentage between $minBlend and $maxBlend))  
        AND (
            -- Case 1: To ensure consistency in Product UoM.
            NOT (p.product_type_id = 3 AND $shipmentProductTypeId = 4)
            OR sl.product_uom = $shipmentProductUom
        )
        AND (
            -- Case 2: When shipment product is garment enforce same UOM as first attached stock
            $shipmentProductTypeId != 5 OR $attachedStockUom = ''
            OR sl.product_uom = $attachedStockUom
        )
         AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
            )
           
            AND sl.is_deleted = 0
             
        ORDER BY sl.created_date DESC;`,{
   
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
        WHERE  
        sl.is_deleted = 0
        AND ($countValue::varchar IS NULL OR 
    array(
        SELECT trim(both ' ' from unnest(string_to_array(p.count_value, ',')))
    ) <@ 
    array(
        SELECT trim(both ' ' from unnest(string_to_array($countValue::varchar, ',')))
    )
 OR p.product_type_id NOT IN (2,3) OR $shipmentProductTypeId = 5) 
         AND ($productTypeId = 0 OR p.product_type_id = $productTypeId)
         AND ((p.product_type_id IN (3,4) AND p.product_classification = $productClassification)
         OR (p.product_type_id NOT IN (3,4)))
        AND (($blendPercentage = 0 AND ((sl.blend_percentage between $minBlend and $maxBlend OR (sl.blend_percentage = 100 AND p.product_type_id in (1, 2)))) OR sl.blend_percentage between $minBlend and $maxBlend))   
        AND ($shipmentProductTypeId = 1 OR 
         string_to_array(p.birla_fibre_name, ' & ') <@ 
         string_to_array($birlaFibreName::varchar, ' & ')) 
        AND sl.company_key_id IN (
                SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyid
                UNION
                SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
            )
            AND (sl.product_qty - sl.product_consume_qty) > 0
            AND (
                $searchText::varchar IS NULL
                OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
            );`,{
    
        type: QueryTypes.SELECT,
            bind: results
    });
    return res[0].count;
    }

    const getShipmentProductById = async(shipmentProductId)=>{
        // console.log("getShipmentProductById ", shipmentProductId)
            const res = await sequelize.query(`SELECT 
                sp.selected_process,
                sp.blend_percentage,
                sp.product_id,
                sp.product_uom,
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
            return res[0];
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
                OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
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
                OR sl.lot_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR p.product_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR pt.product_type_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR s.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR vwc1.company_name ILIKE CONCAT('%',$searchText::varchar, '%')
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
    getStockLotsByShipmentProductIdAndBlendPercentage,
    getStockLotsForTradersAndBuyingHouseCount
}