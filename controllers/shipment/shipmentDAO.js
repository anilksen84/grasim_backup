import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getNewShipmentCount = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment 
							WHERE buyer_company_key_id = $buyer_company_keyid AND is_deleted=0
								AND is_read = 0 AND is_shipped =1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const getShipmentDetailsInvoice = async (value) => {
    return await sequelize.query(` 
   SELECT
		s.invoice_number as r_invoice_number
		from shipment_product_lots spl
		inner join shipment_product sp ON sp.shipment_product_id= spl.shipment_product_id and spl.is_deleted = 0
		inner join shipment s2 ON s2.shipment_id=sp.shipment_id
		inner join stock_lots sl ON sl.stock_lot_id= spl.consume_stock_lot_id
		inner join shipment s ON sl.shipment_id= s.shipment_id
		where s.shipment_id = $shipmentId  and s.is_deleted = 0;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    );
}

const dropTemp = async () => {
    await sequelize.query(`
     DROP TABLE IF EXISTS shipment_temp_invoice2;`,
        {
            type: QueryTypes.DELETE
        }
    );

}

const getShipmentDetailsReceivedInvoice = async (value) => {
    return await sequelize.query(` 
    SELECT	sp.shipment_id,
    sp.invoice_number,
    sp.invoice_date,
    sp.shipment_transport_mode,
    sp.shipment_description,
    sp.seller_company_key_id,
    vwc.company_name as seller_company_name,
    sp.buyer_company_key_id,
    vwc1.company_name as buyer_company_name,
    sp.seller_company_bu_id,
    (select company_bu_name from company_bu where company_bu_id=sp.seller_company_bu_id)as seller_company_bu_name,
    sp.buyer_company_bu_id,
    (select company_bu_name from company_bu where company_bu_id=sp.buyer_company_bu_id)as buyer_company_bu_name,
    sp.linked_forest_key_id,
    (select company_name from vw_companies where company_key_id=sp.linked_forest_key_id)as linked_forest_name,
    sp.is_linked,
    sp.asset_id,
    sp.is_shipped,
    sp.shipment_date,
    sp.is_received,
    sp.received_date,
    sp.is_cancelled,
    sp.is_rejected,
    sp.rejected_reason,
    sp.rejected_date,
    sp.cancellation_date,
    sp.cancellation_reason,
    o.order_id,
    o.order_number
    
FROM shipment sp

INNER JOIN vw_companies vwc ON vwc.company_key_id = sp.seller_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sp.buyer_company_key_id

    LEFT OUTER JOIN order_shipments os 
        on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
    
    LEFT OUTER JOIN orders o 
        on o.order_id = os.order_id
    
    WHERE sp.shipment_id = $shipmentId AND sp.is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}

const getShipmentDetailsInvoiceAndReceived = async () => {
    return await sequelize.query(`
    SELECT t1.*,string_agg(td.r_invoice_number,',') as r_invoice_number FROM shipment_temp_invoice1 td RIGHT join shipment_temp_invoice2 t1 on t1.shipment_id = td.shipment_id group by td.shipment_id,t1.invoice_number,t1.shipment_id,t1.invoice_date
    ,t1.shipment_transport_mode,t1.shipment_description,t1.seller_company_key_id,t1.seller_company_name,
    t1.buyer_company_key_id,t1.buyer_company_name,t1.seller_company_bu_id,t1.seller_company_bu_name,
    t1.buyer_company_bu_id,t1.buyer_company_bu_name,t1.linked_forest_key_id,t1.linked_forest_name,t1.is_linked,
    t1.asset_id,t1.is_shipped,t1.shipment_date,t1.is_received,t1.received_date,t1.is_cancelled,t1.is_rejected,t1.rejected_reason,
    t1.rejected_date,t1.cancellation_date,t1.cancellation_reason,t1.order_id,t1.order_number  
    ;`,
        {
            type: QueryTypes.SELECT
        }
    );
}
const getShipmentOrderIDShip = async (value) => {
    console.log("getShipmentOrderShipment", value)
    const orderIdShip = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    );
    console.log("orderIdShip", orderIdShip)
    return (orderIdShip)
}
const getShipmentCheckExist = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment_product sp
                    INNER JOIN product p ON p.product_id = sp.product_id        
                    JOIN order_product od   
                    on od.product_id = sp.product_id AND od.is_deleted=0
                    WHERE sp.is_deleted = 0
                    AND sp.shipment_id = $shipmentId                      
                    AND od.order_id = $orderId
                    GROUP BY sp.product_id limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getShipmentCheckExistTemp = async (value) => {
    console.log("getShipmentProductTemp", value)
    const orderIdShipTemp = await sequelize.query(`SELECT COUNT(*) FROM temp_rec_ship
   WHERE  order_id = $orderId and total = 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return orderIdShipTemp;
}
const getShipmentIf = async (value) => {
    console.log("getShipmentProduct", value)
    const orderIdShip = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId;`);
    console.log("orderIdShip", orderIdShip)
    return await sequelize.query(`SELECT 
    p.product_name,                
    sp.shipment_product_id,
    sp.shipment_id,
    sp.shipment_product_lot_no,				
    sp.product_id,
    sp.product_description,
    -- sp.product_qty,
    sp.product_qty_received,
    sp.product_uom,
    sp.blend_percentage, 
    od.product_qty  as original_product_qty,
    sp.product_qty  as product_qty,
    od.order_id
    --  (od.product_qty) as product_qty_requested

     
FROM shipment_product sp 
    INNER JOIN product p ON p.product_id = sp.product_id
    
--   LEFT JOIN order_shipments os 
-- on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
 JOIN order_product od   
      on od.product_id = sp.product_id AND od.is_deleted=0
          
    
     WHERE sp.is_deleted = 0
            AND sp.shipment_id = $shipmentId                      
             AND od.order_id = $orderId
GROUP BY sp.product_id , p.product_name , sp.shipment_product_id,
sp.shipment_id,
sp.shipment_product_lot_no,				
sp.product_id,
sp.product_description,sp.product_qty_received,
sp.product_uom,
sp.blend_percentage, 
od.product_qty,
sp.product_qty,
od.order_id;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getShipmentElseif = async (value) => {
    console.log("getShipmentProduct", value)
    return await sequelize.query(`SELECT 
   p.product_name,                
   sp.shipment_product_id,
   sp.shipment_id,
   sp.shipment_product_lot_no,				
   sp.product_id,
   sp.product_description,
   -- sp.product_qty,
   sp.product_qty_received,
   sp.product_uom,
   sp.blend_percentage, 
   od.product_qty  as original_product_qty,
   sp.product_qty  as product_qty,
   od.order_id
   --  (od.product_qty) as product_qty_requested
FROM shipment_product sp 
   INNER JOIN product p ON p.product_id = sp.product_id
--   LEFT JOIN order_shipments os 
-- on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
JOIN order_product od   
     on od.product_id = sp.product_id AND od.is_deleted=0
 WHERE sp.is_deleted = 0
           AND sp.shipment_id = $shipmentId                      
         AND od.order_id = $orderId
             GROUP BY sp.product_id, p.product_name,sp.shipment_product_id,
             sp.shipment_id,
             sp.shipment_product_lot_no,				
             sp.product_id,
             sp.product_description,
             
             sp.product_qty_received,
             sp.product_uom,
             sp.blend_percentage, 
             od.product_qty,
             sp.product_qty,
             od.order_id ;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getShipmentElse = async (value) => {
    console.log("getShipmentProductElse", value)
    return await sequelize.query(`SELECT 
   p.product_name,                
   sp.shipment_product_id,
   sp.shipment_id,
   sp.shipment_product_lot_no,				
   sp.product_id,
   sp.product_description,
   -- sp.product_qty,
   sp.product_qty_received,
   sp.product_uom,
   sp.blend_percentage, 
   od.product_qty  as original_product_qty,
   sp.product_qty  as product_qty,
   od.order_id
   --  (od.product_qty) as product_qty_requested
FROM shipment_product sp 
   INNER JOIN product p ON p.product_id = sp.product_id
--   LEFT JOIN order_shipments os 
-- on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
JOIN order_product od   
     on od.product_id = sp.product_id AND od.is_deleted=0
 WHERE sp.is_deleted = 0
           AND sp.shipment_id = $shipmentId                      
         AND od.order_id = $orderId
             GROUP BY sp.product_id, p.product_name ,  sp.shipment_product_id,
             sp.shipment_id,
             sp.shipment_product_lot_no,				
             sp.product_id,
             sp.product_description,
             sp.product_qty_received,
             sp.product_uom,
             sp.blend_percentage, 
             od.product_qty,
             sp.product_qty,
             od.order_id;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const shipmentRead = async (value) => {
    console.log("shipmentRead", value)
    return await sequelize.query(`UPDATE shipment SET is_read = 1 WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteShipment = async (value) => {
    console.log("shipmentRead", value)
    return await sequelize.query(`UPDATE shipment
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteShipmentProducts = async (value) => {
    console.log("shipmentRead", value)
    return await sequelize.query(`UPDATE shipment_product
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteShipmentLots = async (value) => {
    console.log("shipmentRead", value)
    return await sequelize.query(`UPDATE shipment_product_lots
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now(),
        deleted_date =  now(),
        deleted_by  = $userId
    WHERE shipment_product_id IN (SELECT shipment_product_id FROM shipment_product
                                    WHERE shipment_id = $shipmentId);`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteFromOrderShipment = async (value) => {
    console.log("deleteFromOrderShipment", value)
    return await sequelize.query(`UPDATE order_shipments
    SET is_deleted = 1,
        modified_date = now(),
        modified_by = $userId
    WHERE 	order_id= $orderId AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteFromShipment = async (value) => {
    console.log("deleteFromOrderShipment", value)
    return await sequelize.query(`	
    UPDATE shipment
			SET is_linked = 0,
				asset_id=NULL,
				modified_date = now(),
				modified_by = $userId
			WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteFromShipmentProduct = async (value) => {
    return await sequelize.query(`UPDATE shipment_product
    SET is_deleted = 1,
    modified_by = $userId,
    modified_date = now()
    WHERE shipment_id  = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const getShipmentProductId = async (value) => {
    console.log("getShipmentProductId", value)
    return await sequelize.query(`SELECT shipment_product_id from shipment_product WHERE shipment_id = $shipmentId LIMIT 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const deleteFromShipmentProductLots = async (value) => {
    console.log("deleteFromShipmentProductLots", value)
    return await sequelize.query(`UPDATE shipment_product_lots
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now(),
        deleted_date =  now(),
        deleted_by  = $userId
    WHERE shipment_product_id = $shipmentProductId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const CheckExistOrderShipment = async (value) => {
    console.log("getShipmentProductTemp", value)
    const orderShipment = await sequelize.query(` SELECT COUNT(*) FROM order_shipments 
   WHERE order_id = $orderId AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return orderShipment;
}
const OrderShipmentId = async (value) => {
    console.log("getShipmentProductTemp", value)
    const OrderShipmentId = await sequelize.query(`SELECT order_shipment_id FROM order_shipments 
   WHERE order_id = $orderId AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    console.log("OrderShipmentIdHere", OrderShipmentId)
    return OrderShipmentId;
}
const restoreOrderShipments = async (value) => {
    console.log("restoreOrderShipments", value)
    return await sequelize.query(`UPDATE order_shipments
    SET is_deleted = 0,
        modified_date = now(),
        modified_by = $userId
    WHERE 	order_shipment_id = $orderShipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const selectMaxValue = async (value) => {
    const orderShipmentId = await sequelize.query(`SELECT max(order_shipment_id) FROM order_shipments;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return orderShipmentId
}
const insertIntoOrderShipments = async (value) => {
    console.log("restoreOrderShipments", value)
    return await sequelize.query(`INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
    VALUES ($incrementedOrderShipmentID,$orderId, $shipmentId, $userId);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}
const selectAssetID = async (value) => {
    console.log("selectAssetID")
    const assetID = await sequelize.query(`SELECT asset_id from orders WHERE order_id = $orderId limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return assetID
}
const linkedShipment = async (value) => {
    console.log("restoreOrderShipments", value)
    return await sequelize.query(`UPDATE shipment 
    SET is_linked = 1,
        asset_id=$assetId,
        modified_date = now(),
        modified_by = $userId
    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const CheckExistShipmentProduct = async (value) => {
    console.log("CheckExistShipmentProduct", value)
    const orderShipment = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
   WHERE shipment_id = $shipmentId and is_deleted=0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return orderShipment;
}
const insertIntoShipmentProduct = async (value) => {
    console.log("insertIntoShipmentProduct", value)
    return await sequelize.query(`INSERT INTO shipment_product(shipment_id, product_id, product_description, product_qty, product_qty_received, product_uom, blend_percentage, created_by)
    SELECT shipmentid, product_id, product_description, product_qty, product_qty, product_uom, blend_percentage, user_id
        FROM order_product where order_id = $orderId AND  product_id NOT IN (select product_id from temp_rec_ship where total = 0 and order_id = $orderId group by product_id);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}
const getShipmentProductLotsByShipmentId = async (value) => {
    console.log("getShipmentProductLotsByShipmentId", value)
    return await sequelize.query(`SELECT 	spl.shipment_product_lot_id,
   spl.consume_lot_number,
   spl.consume_product_id,
   p.product_name,
   spl.consume_product_qty,
   sl.product_uom,
   sl.blend_percentage,
   s2.invoice_number
FROM shipment s 
INNER JOIN shipment_product sp ON sp.shipment_id = s.shipment_id
INNER JOIN shipment_product_lots spl ON spl.shipment_product_id = sp.shipment_product_id        
INNER JOIN stock_lots sl ON sl.stock_lot_id = spl.consume_stock_lot_id
INNER JOIN product p ON p.product_id = sl.product_id
INNER JOIN shipment s2 ON s2.shipment_id = sl.shipment_id
           WHERE s.shipment_id = $shipmentId 
               AND sp.is_deleted = 0 AND spl.is_deleted = 0 ;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getExternalShipmentDetails = async (value) => {
    console.log("getShipmentProductLotsByShipmentId", value)
    return await sequelize.query(` SELECT ext_vendor_shipment_id,
   shipment_id,
   Invoice_number,
   invoice_date,
   order_number,
   shipment_transport_mode,
   shipment_description,
   buyer_company_key_id,
   seller_company_key_id,
   vwc.company_name as seller_company_name,
   seller_company_type_name,
   shipment_date,
   created_date,
   created_by,
   modified_date,
   modified_by
FROM ext_vendor_shipment evs
INNER JOIN vw_companies vwc ON vwc.company_key_id = evs.seller_company_key_id

WHERE shipment_id = $shipmentId AND evs.is_deleted=0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const getShipmentProductIdByProduct = async (value) => {
    console.log("getShipmentProductIdByProductDAO", value)
    return await sequelize.query(`Select shipment_product_id from shipment_product WHERE shipment_id = $shipmentId AND product_id= $productId AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const insertIntoShipmentProductShipment = async (value) => {
    console.log("addShipmentProductService", value)
    return await sequelize.query(`INSERT INTO shipment_product(shipment_product_id,shipment_id, shipment_product_lot_no, blend_percentage,
    product_id, product_description, product_qty, product_qty_received, product_uom, created_by)
VALUES ((SELECT MAX(shipment_product_id) from shipment_product)+1,$shipmentId, $productLotNumber, $blendPercentage,
    $productId, $productDescription, $productQty, $productQty, $productUom, $userId);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}
// const selectShipmentId = async (value) => {
//     console.log("getShipmentProductIdByProductDAO",value)
//    return await sequelize.query(`SELECT shipment_id FROM shipment_product WHERE shipment_product_id = $shipmentProductId and is_deleted  = 0;`,
//     {
//         bind: value,
//         type: QueryTypes.SELECT
//     }
//     );
// }
const selectIsReceived = async (value) => {
    console.log("getShipmentProductIdByProductDAO", value)
    return await sequelize.query(`SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $shipmentId and is_deleted  = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const deleteShipmentProductLots = async (value) => {
    console.log("restoreOrderShipments", value)
    await sequelize.query(`UPDATE shipment_product
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_product_id  = $shipmentProductId ;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
    await sequelize.query(`UPDATE shipment_product_lots
        SET is_deleted = 1,
            modified_by = $userId,
            modified_date = now(),
            deleted_date =  now(),
            deleted_by  = $userId
        WHERE shipment_product_id = $shipmentProductId ;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const selectProductId = async (value) => {
    console.log("selectProductId", value)
    return await sequelize.query(`SELECT shipment_id,product_id FROM shipment_product WHERE shipment_product_id  = $shipmentProductId  limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const selectOrderId = async (value) => {
    console.log("selectProductId", value)
    return await sequelize.query(`SELECT order_id,created_date FROM order_shipments  WHERE shipment_id = $shipmentId limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const insertIntoTempRec = async (value) => {
    console.log("restoreOrderShipments", value)
    return await sequelize.query(`INSERT INTO temp_rec_ship (product_id,order_id,total)
    VALUES ($productId,$orderId,1);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}
const insertIntoExtShipment = async (value) => {
    return await sequelize.query(`INSERT INTO ext_vendor_shipment (ext_vendor_shipment_id,shipment_id, invoice_number, invoice_date, order_number, 
shipment_transport_mode, shipment_description,buyer_company_key_id, seller_company_key_id, seller_company_type_name,shipment_date, created_by, created_date, modified_date)
VALUES ((SELECT MAX(ext_vendor_shipment_id) from ext_vendor_shipment)+1,$shipmentId, $invoiceNumber, $invoiceDate, $orderNumber, 
$shipmentTransportMode, $shipmentDescription,$buyerCompanyKeyId,$sellerCompanyKeyId, $sellerCompanyTypeName,$shipmentDate,$userId,$createdDate,$modifiedDate);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        });
}
const viewExtShipment = async (value) => {
    return await sequelize.query(`SELECT ext_vendor_shipment_product_id,
ext_vendor_shipment_id,
shipment_id,
p.product_name,
evsp.product_description,
evsp.product_uom,
evsp.product_qty,
evsp.blend_percentage,
evsp.created_date,
evsp.created_by,
evsp.modified_date,
evsp.modified_by
FROM ext_vendor_shipment_product evsp
INNER JOIN product p ON p.product_id = evsp.product_id
WHERE ext_vendor_shipment_product_id = $shipmentProductId AND evsp.is_deleted=0;
    `,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
const checkDuplicateInvoiceShipment = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment 
    WHERE 	invoice_number = $invoiceNumber and is_deleted=0 and is_cancelled=0
            AND seller_company_key_id = $sellerCompanyKeyId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
const checkExistCompanyRolesMapping = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $sellerCompanyKeyId AND cr.company_role_shortname = 'PF';`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
const insertIntoShipment = async (value) => {
    return await sequelize.query(` INSERT INTO shipment (shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
        seller_company_key_id, buyer_company_key_id, seller_company_bu_id, buyer_company_bu_id, linked_forest_key_id,created_by)
VALUES ((SELECT MAX(shipment_id) from shipment)+1, $invoiceNumber, $invoiceDate, $shipmentTransportMode, $shipmentDescription
,$sellerCompanyKeyId,$buyerCompanyKeyId,$sellerCompanyBuId,$buyerCompanyBuId,$forestCompanyKeyId,$userId);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        });
}
//  const selectCreatedDate = async (value) => {
//    return await sequelize.query(`SELECT created_date FROM shipment  WHERE shipment_id = $shipmentId and is_deleted = 0 limit 1;`,
//     {
//         bind: value,
//         type: QueryTypes.SELECT
//     }
//     );
// }
// const getShipmentsProductByOrderId = async (value) => {
//     return await sequelize.query(`SELECT distinct
//     p.product_name,                
//     sp.shipment_product_id,
//     sp.shipment_id,
//     sp.shipment_product_lot_no,				
//     sp.product_id,
//     sp.product_description,
//     -- sp.product_qty,
//     sp.product_qty_received,
//     sp.product_uom,
//     sp.blend_percentage, 
//     sp.created_date,
//     od.product_qty  as original_product_qty,
//     sp.product_qty  as product_qty,
//     od.order_id,
//     s.shipment_date,
//     s.invoice_number


//     --  (od.product_qty) as product_qty_requested

// FROM shipment_product sp 
// INNER JOIN product p ON p.product_id = sp.product_id 
// -- LEFT JOIN order_shipments os 
//         -- on os.shipment_id = sp.shipment_id AND os.is_deleted = 0

// -- inner JOIN order_product od   
//     -- on od.order_id = orderid AND od.is_deleted=0

// inner JOIN order_shipments os 
// on os.shipment_id = sp.shipment_id AND os.is_deleted = 0


// LEFT JOIN order_product od   
//     on od.order_id = os.order_id AND od.is_deleted=0

// RIGHT JOIN shipment s on s.shipment_id = sp.shipment_id and s.is_deleted = 0 and s.is_received = 1


//     WHERE sp.is_deleted = 0 and s.created_date <= $createdDate::timestamp
// and sp.shipment_id in (select  CAST(STRING_AGG(shipment_id::TEXT, ', ') AS INTEGER) from order_shipments where order_id = 17 group by shipment_id) group by  sp.shipment_product_id,
// od.product_qty, -- added to avoid error, not part of the logic
// od.order_id, -- added to avoid error, not part of the logic
// s.shipment_date, -- added to avoid error, not part of the logic
// s.invoice_number, -- added to avoid error, not part of the logic
// p.product_name -- added to avoid error, not part of the logic
// ORDER BY sp.created_date DESC;`,
//      {
//          bind: value,
//          type: QueryTypes.SELECT
//      }
//      );
//  }
export default {
    getNewShipmentCount, getShipmentDetailsInvoice, getShipmentDetailsReceivedInvoice, getShipmentDetailsInvoiceAndReceived, getShipmentOrderIDShip
    , getShipmentCheckExist, getShipmentCheckExistTemp, getShipmentIf, getShipmentElseif, getShipmentElse, dropTemp, shipmentRead, deleteShipment, deleteShipmentProducts, deleteShipmentLots, deleteFromOrderShipment, deleteFromShipment,
    deleteFromShipmentProduct, getShipmentProductId, deleteFromShipmentProductLots, CheckExistOrderShipment, OrderShipmentId, restoreOrderShipments, insertIntoOrderShipments, selectMaxValue, selectAssetID, linkedShipment
    , CheckExistShipmentProduct, insertIntoShipmentProduct, getShipmentProductLotsByShipmentId, getExternalShipmentDetails, getShipmentProductIdByProduct, insertIntoShipmentProductShipment
    , selectIsReceived, deleteShipmentProductLots, selectProductId, insertIntoTempRec, selectOrderId, insertIntoExtShipment, viewExtShipment, insertIntoShipment, checkDuplicateInvoiceShipment
    , checkExistCompanyRolesMapping//,selectCreatedDate,getShipmentsProductByOrderId
};