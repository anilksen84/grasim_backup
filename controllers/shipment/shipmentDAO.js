import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';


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


// TODO : ADD TO COMPANY MODULE
const getChildCompanyIdFromParentCompanyId = async (id) => {
    return await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE parent_company_id= $1`,
        {
            bind: [id],
            type: QueryTypes.SELECT
        })
}

const downloadIncomingShipments = async (buyerCompanyId, searchText) => {
    return await sequelize.query(`SELECT 	shipment.shipment_id,
                                    shipment.invoice_number,
                                    shipment.invoice_date,
                                    shipment.shipment_transport_mode,
                                    vwc.company_name as seller_company_name,
                                    shipment.seller_company_key_id,        
                                    vwc1.company_name as buyer_company_name,
                                    vwc1.parent_company_id as buyer_parent_company_id,
                                    pc.company_name as buyer_parent_company_name,
                                    o.order_id,
                                    o.order_number as linked_PO,
                                    shipment.asset_id,
                                    (
                                        CASE
                                            WHEN is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Rejected'
                                            WHEN is_shipped = 1 AND is_received = 1 THEN 'Received'					
                                            WHEN is_shipped = 1 THEN 'Shipped'
                                            WHEN is_received = 1 THEN 'Received'
                                            WHEN shipment.is_cancelled = 1 THEN 'Rejected'
                                            ELSE 'Open'
                                        END 
                                    ) as status,
                                    shipment.is_shipped,
                                    shipment.shipment_date,
                                    shipment.is_received,
                                    shipment.received_date,
                                    shipment.is_cancelled,
                                    shipment.cancellation_date,
                                    shipment.created_date,
                                    shipment.is_read,
                                    sc.certificate,
                                    sp.shipment_product_lot_no,
                                    p.product_name,
                                    sp.product_description,
                                    sp.product_qty,
                                    sp.product_uom,
                                    sp.blend_percentage,
                                    sp.product_qty_received,
                                    sp.product_received_description                         
                                FROM shipment     
                                INNER JOIN shipment_product sp ON sp.shipment_id = shipment.shipment_id AND sp.is_deleted=0
                                INNER JOIN product p ON p.product_id = sp.product_id
                                LEFT JOIN shipment_certificate sc on sc.shipment_id = shipment.shipment_id AND sp.is_deleted=0
                                INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.seller_company_key_id
                                INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.buyer_company_key_id
                                LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id     
                                LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id
                                LEFT JOIN orders o ON o.order_id = os.order_id
                                
                                WHERE 
                                    buyer_company_key_id = $1
                                    AND shipment.is_deleted = 0  AND os.is_deleted=0
                                    AND (is_shipped = 1 )
                                    AND (	$2::varchar is null 
                                            OR vwc.company_name like concat('%', $2::varchar, '%')
                                            OR invoice_number like concat('%', $2::varchar, '%')
                                            OR o.order_number like concat('%', $2::varchar, '%')                
                                        )
                                ORDER BY shipment.created_date DESC ;`, {
        bind: [buyerCompanyId, searchText],
        type: QueryTypes.SELECT
    })
}

const downloadOutgoingShipments = async (sellerCompanyId, searchText) => {
    return await sequelize.query(`SELECT 	shipment.shipment_id,
                                            shipment.invoice_number,
                                            shipment.invoice_date,
                                            shipment.shipment_transport_mode,			
                                            vwc.company_name as buyer_company_name,
                                            shipment.seller_company_key_id,
                                            vwc1.company_name as seller_company_name,
                                            vwc1.parent_company_id as seller_parent_company_id,
                                            pc.company_name as seller_parent_company_name,
                                            o.order_number as linked_PO,
                                            shipment.is_linked,
                                            shipment.asset_id,
                                            (
                                                CASE
                                                    WHEN is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Rejected'
                                                    WHEN is_shipped = 1 AND is_received = 1 THEN 'Received'
                                                    WHEN is_shipped = 1 THEN 'Shipped'
                                                    WHEN is_received = 1 THEN 'Received'
                                                    WHEN shipment.is_cancelled = 1 THEN 'Rejected'
                                                    ELSE 'Open'
                                                END 
                                            ) as Status,
                                            shipment.is_shipped,
                                            shipment.shipment_date,
                                            shipment.is_received,
                                            shipment.received_date,
                                            shipment.is_cancelled,
                                            shipment.cancellation_date,
                                            shipment.created_date,
                                            sc.certificate,
                                            sp.shipment_product_lot_no,
                                            p.product_name,
                                            sp.product_description,
                                            sp.product_qty,
                                            sp.product_uom,
                                            sp.blend_percentage,
                                            sp.product_qty_received,
                                            sp.product_received_description
                                            
                                    FROM shipment

                                    INNER JOIN shipment_product sp ON sp.shipment_id = shipment.shipment_id AND sp.Is_deleted=0
                                    INNER JOIN product p ON p.product_id = sp.product_id
                                    LEFT JOIN shipment_certificate sc on sc.shipment_id = shipment.shipment_id AND sp.Is_deleted=0
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.buyer_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.seller_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
                                    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id AND os.is_deleted=0
                                    LEFT JOIN orders o ON o.order_id = os.order_id
                                    
                                    WHERE 
                                        seller_company_key_id = $1
                                        AND shipment.is_deleted = 0 
                                    
                                        AND (	$2::varchar is null 
                                                OR vwc.company_name like concat('%', $2::varchar, '%')
                                                OR invoice_number like concat('%', $2::varchar, '%')
                                                OR o.order_number like concat('%', $2::varchar, '%')                
                                            )		
                                    ORDER BY created_date DESC ;`, {
        bind: [sellerCompanyId, searchText],
        type: QueryTypes.SELECT
    })
}

const getIncomingShipments = async (sellerCompanyId, searchText, fromDate, toDate, pageSize, recordStartCount) => {
    return await sequelize.query(`SELECT 	shipment.shipment_id,
		shipment.invoice_number,
		shipment.invoice_date,
		shipment.shipment_transport_mode,
        vwc.company_name as seller_company_name,
		shipment.seller_company_key_id,        
        vwc1.company_name as buyer_company_name,
		vwc1.parent_company_id as buyer_parent_company_id,
		pc.company_name as buyer_parent_company_name,
        o.order_id,
        o.order_number as linked_PO,
		shipment.buyer_company_key_id,
		shipment.seller_company_bu_id,
		shipment.buyer_company_bu_id,
		shipment.is_linked,
		shipment.asset_id,
        (
			CASE
				WHEN is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Cancelled'
                WHEN is_shipped = 1 AND shipment.is_rejected = 1 THEN 'Rejected'                
                WHEN is_shipped = 1 AND is_received = 1 THEN 'Received'					
				WHEN is_shipped = 1  THEN 'Shipped'
                WHEN is_received = 1 THEN 'Received'
                WHEN shipment.is_cancelled = 1 THEN 'Cancelled'
                ELSE 'Open'
            END 
        ) as Status,
		shipment.is_shipped,
		shipment.shipment_date,
		shipment.is_received,
		shipment.received_date,
		shipment.is_cancelled,
		shipment.cancellation_date,
        shipment.created_date,
        shipment.is_rejected,
        shipment.rejected_date,
        shipment.rejected_reason,
        shipment.is_read
        
	FROM shipment

	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.seller_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.buyer_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id     
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id
    LEFT JOIN orders o ON o.order_id = os.order_id
	
    WHERE 
		seller_company_key_id = $1
		AND shipment.is_deleted = 0 
		AND (is_shipped = 1 )
		AND (	$2::varchar is null 
				OR vwc.company_name like concat('%', $2::varchar, '%')
                OR invoice_number like concat('%', $2::varchar, '%')
                OR o.order_number like concat('%', $2::varchar, '%')                
			)
            AND (
				$3::DATE is null
                OR (
						shipment_date >= CAST($3::DATE AS DATE)  
						AND shipment_date < DATE_ADD(CAST($4::DATE AS DATE), INTERVAL '1 DAY')
					)				
			)
	ORDER BY shipment.shipment_id DESC
    LIMIT $5 OFFSET $6 `, {
        bind: [sellerCompanyId, searchText, fromDate, toDate, pageSize, recordStartCount],
        type: QueryTypes.SELECT
    })
}

const getOutgoingShipments = async (buyerCompanyId, searchText, fromDate, toDate, pageSize, recordStartCount) => {
    return await sequelize.query(`SELECT 	shipment.shipment_id,
			shipment.invoice_number,
			shipment.invoice_date,
			shipment.shipment_transport_mode,			
			vwc.company_name as buyer_company_name,
            shipment.seller_company_key_id,
            vwc1.company_name as seller_company_name,
			vwc1.parent_company_id as seller_parent_company_id,
			pc.company_name as seller_parent_company_name,
			o.order_number as linked_PO,
			shipment.buyer_company_key_id,
			shipment.seller_company_bu_id,
			shipment.buyer_company_bu_id,
			shipment.is_linked,
			shipment.asset_id,
			(
				CASE
					WHEN is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Cancelled'
					WHEN is_shipped = 1 AND shipment.is_rejected = 1 THEN 'Rejected'                
					WHEN is_shipped = 1 AND is_received = 1 THEN 'Received'					
					WHEN is_shipped = 1 THEN 'Shipped'
					WHEN is_received = 1 THEN 'Received'
					WHEN shipment.is_cancelled = 1 THEN 'Cancelled'
					ELSE 'Open'
				END 
			) as Status,
			shipment.is_shipped,
			shipment.shipment_date,
			shipment.is_received,
			shipment.received_date,
			shipment.is_cancelled,
			shipment.cancellation_date,
			shipment.created_date,
            shipment.is_rejected,
			shipment.rejected_date,
			shipment.rejected_reason
			
	FROM shipment

	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.buyer_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.seller_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id AND os.is_deleted=0
    LEFT JOIN orders o ON o.order_id = os.order_id
	
    WHERE 
        seller_company_key_id = $1
		AND shipment.is_deleted = 0 
    
		AND (	$2::varchar is null 
				OR vwc.company_name like concat('%', $2::varchar, '%')
                OR invoice_number like concat('%', $2::varchar, '%')
                OR o.order_number like concat('%', $2::varchar, '%')                
			)
		AND (
			$3::varchar is null
			 OR (
					shipment_date >= CAST($3::varchar AS DATE)  
						AND shipment_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
				) 
			 )
	 LIMIT $5 OFFSET $6 `, {
        bind: [buyerCompanyId, searchText, fromDate, toDate, pageSize, recordStartCount],
        type: QueryTypes.SELECT
    })
}

const deleteShipmentProductLotsByProductLotId = async (results) => {
    return await sequelize.query(`UPDATE shipment_product_lots
			SET is_deleted = 1,
				modified_by = $userId,
                modified_date = now(),
                
                deleted_date =  now(),
                deleted_by  = $userId
            WHERE shipment_product_lot_id = $productLotId;`, {
        bind: results,
        type: QueryTypes.UPDATE
    })
}

const getShipmentProductIdFromShipmentProductLotId = async (shipmentProductLotId) => {
    return await sequelize.query(`SELECT shipment_product_id FROM shipment_product_lots WHERE shipment_product_lot_id = $1 and is_deleted  = 0`, {
        bind: [shipmentProductLotId],
        type: QueryTypes.SELECT
    })
}

const getReceivedStatusAndShippedStatusFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $1 and is_deleted  = 0`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const getPreviousModifiedDateFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT modified_date FROM shipment WHERE shipment_id=$1`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const checkIfShipmentOrderExists = async (shipmentId) => {
    return await sequelize.query(`SELECT COUNT(*) FROM order_shipments 
		WHERE shipment_id =$1 AND is_deleted=0;`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const updateShipmentReceivedStatus = async (id, userId, t) => {
    return await sequelize.query(`UPDATE shipment
		SET is_received = 1,
			received_date = now(),
            modified_by = $2,
            modified_date = now()
		WHERE shipment_id = $1;`, {
        bind: [id, userId],
        type: QueryTypes.UPDATE,
        transaction: t
    })
}

const getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT buyer_company_key_id,seller_company_key_id FROM shipment WHERE 
                                    shipment_id = $1 limit 1`, {
        type: QueryTypes.SELECT,
        bind: [shipmentId]
    })
}

// TODO : ADD THIS DAO TO COMPANY MODULE
const getCompanyTypeFromCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT company_type_id FROM company_type_map 
									WHERE company_key_id=$1 limit 1`, {
        type: QueryTypes.SELECT,
        bind: [companyId]
    })
}

// TODO : ADD THIS DAO TO COMPANY MODULE
const getCompanyTypeShortNameFromCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$1;`, {
        bind: [companyId],
        type: QueryTypes.SELECT
    })
}

// TODO : ADD THIS DAO TO COMPANY MODULE
const getPulpConversionFactorFromCompanyId = async (companyId) => {
    return await sequelize.query(`SELECT conversion_factor FROM pulp_conversion_factor where company_key_id = $1 `, {
        bind: [companyId],
        type: QueryTypes.SELECT
    })
}

const updateShipmentLinkedStatus = async (id, status) => {
    return await sequelize.query(`UPDATE shipment 
			 SET is_linked =$2, 
				asset_id = asset_id_temp
        WHERE shipment_id =$1;`, {
        bind: [id, status],
        type: QueryTypes.UPDATE
    })
}


// TODO MOVE THIS DAO FUNCTION TO THE ORDER MODULE
const updateOrderStatusToPartiallyFulfilledFromShipmentId = async (id, userId) => {
    return await sequelize.query(`UPDATE orders 
                                SET  is_fulfilled_enabled = 1,
                                                    order_status = 'Partially Fulfilled',
                                                    modified_date = now(),
                                                    modified_by = $2
                                                    from orders as o1
                                    INNER JOIN order_shipments as os1
                                        ON o1.order_id = os1.order_id

                                            WHERE
                                                    os1.shipment_id=$1;`, {
        bind: [id, userId],
        type: QueryTypes.UPDATE
    })
}

const getOrderIdFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $1 and is_deleted = 0`,
        {
            bind: [shipmentId],
            type: QueryTypes.SELECT
        })
}

const updateShipmentProductOrderIdFromShipmentId = async (shipmentId, orderId, t) => {
    return await sequelize.query(`UPDATE shipment_product
				SET    order_id = $2						
				WHERE   shipment_id=$1`, {
        type: QueryTypes.UPDATE,
        bind: [shipmentId, orderId],
        transaction: t
    })
}

const insertStockLotDataFromShipmentProductTableByShipmentId = async (shipmentId, userId, stockLotsId, t) => {
    return await sequelize.query(`INSERT INTO stock_lots (stock_lot_id, lot_number, shipment_id, 
							product_id, product_qty, product_consume_qty, product_uom, blend_percentage,
							company_key_id, supplier_company_key_id, 
							created_date, created_by)
                            
                        SELECT 	$3, sp.shipment_product_lot_no, sp.shipment_id, 
                                sp.product_id, sp.product_qty_received,0, sp.product_uom, sp.blend_percentage,
                                s.buyer_company_key_id, s.seller_company_key_id,
                                now(), $2
                            FROM shipment_product sp
                            
                                INNER JOIN shipment s ON s.shipment_id = sp.shipment_id
                                
                                WHERE s.shipment_id = $1 and sp.is_deleted = 0;`, {
        bind: [shipmentId, userId, stockLotsId],
        type: QueryTypes.INSERT,
        transaction: t
    })
}

// TODO MOVE TO ORDER 
const getSumOfProductQuantityFromOrderProductByOrderId = async (orderId) => {
    return await sequelize.query(`SELECT SUM(product_qty) FROM order_product WHERE order_id = $1`, {
        bind: [orderId],
        type: QueryTypes.SELECT
    })
}

// TODO : MOVE TO PRODUCT MODULE
const getShipmentProducts = async (companyId, companyTypeId) => {
    return await sequelize.query(`SELECT DISTINCT p.product_name, pt.product_type_name 
                                FROM product p , product_type pt
                                WHERE p.product_type_id IN (
                                                                        SELECT DISTINCT product_type_id FROM product_access_map 
                                                                            WHERE $2 IN (
                                                                                    SELECT company_role_id FROM company_roles_mapping 
                                                                                        WHERE company_key_id=$1
                                                                            ) 
                                                                            AND map_type= 'SHP'
                                                                    )
                                                                    
                                                    AND p.is_deleted=0 
                                                    
                                                    and p.product_type_id = pt.product_type_id order by pt.product_type_name Desc;`, {
        bind: [companyId, companyTypeId],
        type: QueryTypes.SELECT
    })
}

const getSumOfProductQuantityFromShipmentProductByOrderId = async (orderId) => {
    return await sequelize.query(`SELECT SUM(product_qty_received) FROM shipment_product WHERE order_id=$1 AND is_deleted = 0`, {
        bind: [orderId],
        type: QueryTypes.SELECT
    })
}

const updateOrderStatusToFulfilledFromOrderId = async (orderId, t) => {
    return await sequelize.query(`UPDATE orders
				SET is_fulfilled = 1,
				order_status = 'Fulfilled',
                fulfilled_date=now()
				WHERE
						order_id =$1`, {
        bind: [orderId],
        type: QueryTypes.UPDATE,
        transaction: t
    })
}


const getSumProductQuantity = async (orderId) => {
    return await sequelize.query(`select sp.product_id, sp.order_id, 
                                    CASE 
                                    when op.product_qty <= SUM(sp.product_qty_received) then  0 else 1
                                    end as total
                                    from shipment_product sp
                                    JOIN order_product op ON op.order_id = sp.order_id
                                    where sp.order_id = $1 AND sp.shipment_id 
                                                    IN (select shipment_id from order_shipments
                                                    where order_id = $1) AND sp.is_deleted = 0 AND sp.product_id =  op.product_id 
                                                     group by sp.product_id,sp.order_id,op.product_qty; `,
        {
            bind: [orderId],
            type: QueryTypes.SELECT
        })
}


const getExternalVendorShipmentFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT ext_vendor_shipment_id,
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
                            WHERE shipment_id = $1 AND evs.is_deleted=0;`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const addExternalShipmentProduct = async (results) => {
    return await sequelize.query(`INSERT INTO ext_vendor_shipment_product
                                    (ext_vendor_shipment_product_id,ext_vendor_shipment_id, shipment_id, blend_percentage,
                                    product_id, product_description, product_qty, product_uom, created_by)
                                    VALUES ($ext_vendor_shipment_product_id,$ext_vendor_shipment_id, $shipment_id, $blend_percentage,
                                            $product_id, $product_description, $product_qty, $product_uom, $created_by);`, {
        bind: results,
        type: QueryTypes.INSERT

    })
}

const getProductQuantityFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT product_qty from shipment_product where shipment_id = $1 and is_deleted =0`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const getAssetIdFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT asset_id FROM shipment where shipment_id =$1`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const addShipmentProductFromForestProductMapping = async (shipmentId, userId, generatedShipmentId) => {
    return await sequelize.query(`INSERT INTO shipment_product (
            shipment_id, 
            product_id, product_qty, 
            product_uom, blend_percentage,product_qty_received,
            is_deleted, created_date, created_by)
        SELECT 
            $3,   
            fpm.product_id as product_id,
            forest_product_qty as product_qty ,
            'odmt', sp.blend_percentage,sp.product_qty,
            0, now(), $2            
            FROM forest_product_mapping fpm 
            INNER JOIN shipment_product sp 
            ON (sp.shipment_id= $1)
            AND fpm.forest_company_key_id = (SELECT linked_forest_key_id from shipment where shipment_id = $1)
                                    WHERE sp.is_deleted = 0 and fpm.is_deleted=0;`, {
        bind: [shipmentId, userId, generatedShipmentId]
    })
}

const getShipmentProductIdFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT shipment_product_id from shipment_product where shipment_id = $1 and is_deleted =0 LIMIT 1`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const getStockLotIdFromShipmentId = async (shipmentId) => {
    return await sequelize.query(`SELECT stock_lot_id from stock_lots where shipment_id = $1 and is_deleted =0`, {
        bind: [shipmentId],
        type: QueryTypes.SELECT
    })
}

const getShipmentOrderIDShip = async (value) => {
    const orderIdShip = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId;`,
        {
            type: QueryTypes.SELECT,
            bind: value
        }
    );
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
    const orderIdShipTemp = await sequelize.query(`SELECT COUNT(*) FROM temp_rec_ship
   WHERE  order_id = $orderId and total = 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return orderIdShipTemp;
}
const getProductDetailsByOrderProduct = async (value) => {
    // const orderIdShip = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId;`);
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
const getProductDetailsByOrderProducts = async (value) => {
    return await sequelize.query(`
    SELECT 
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
const getProductDetailsByOrderShipment = async (value) => {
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
        sp.product_qty  as product_qty
        -- os.order_id,
        --  (od.product_qty) as product_qty_requested
    FROM shipment_product sp 
        INNER JOIN product p ON p.product_id = sp.product_id
   LEFT JOIN order_shipments os 
             on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
       LEFT JOIN order_product od   
          on od.order_id = os.order_id AND od.is_deleted=0				  
         WHERE sp.is_deleted = 0
                AND sp.shipment_id = $shipmentId     
             GROUP BY sp.product_id, p.product_name , 
             sp.shipment_product_id,
             sp.shipment_id,
             sp.shipment_product_lot_no,				
             sp.product_id,
             sp.product_description,
             sp.product_qty_received,
             sp.product_uom,
             sp.blend_percentage, 
             od.product_qty,
             sp.product_qty;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const patchShipment = async (value) => {
    return await sequelize.query(`UPDATE shipment SET is_read = 1 WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        }
    );
}
const deleteShipment = async (value, t) => {
    return await sequelize.query(`UPDATE shipment
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE,
            transaction: t
        }
    );
}
const deleteShipmentProducts = async (value, t) => {
    return await sequelize.query(`UPDATE shipment_product
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE,
            transaction: t
        }
    );
}
const deleteShipmentLots = async (value, t) => {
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
            type: QueryTypes.UPDATE,
            transaction: t
        }
    );
}
const deleteFromOrderShipment = async (value) => {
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
    return await sequelize.query(`SELECT shipment_product_id from shipment_product WHERE shipment_id = $shipmentId LIMIT 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const deleteFromShipmentProductLots = async (value) => {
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
    const OrderShipmentId = await sequelize.query(`SELECT order_shipment_id FROM order_shipments 
   WHERE order_id = $orderId AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return OrderShipmentId;
}
const restoreOrderShipments = async (value) => {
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
    return await sequelize.query(`INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
    VALUES ($incrementedOrderShipmentID,$orderId, $shipmentId, $userId);`,
        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}
const selectAssetID = async (value) => {
    const assetID = await sequelize.query(`SELECT asset_id from orders WHERE order_id = $orderId limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return assetID
}
const linkedShipment = async (value) => {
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
    let shipmentProductId = 0
    shipmentProductId = await sequelize.query(`Select shipment_product_id from shipment_product WHERE shipment_id = $shipmentId AND product_id= $productId AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return shipmentProductId;
}
const insertIntoShipmentProductShipment = async (value) => {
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

const selectIsReceived = async (value) => {
    return await sequelize.query(`SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const deleteShipmentProductLots = async (value) => {
    await sequelize.transaction(async (t) => {
        await sequelize.query(`UPDATE shipment_product
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_product_id  = $shipmentProductId ;`,
            {
                bind: value,
                type: QueryTypes.UPDATE,
                transaction: t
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
                type: QueryTypes.UPDATE,
                transaction: t
            }
        );
    }
    )
}
const selectProductId = async (value) => {
    return await sequelize.query(`SELECT shipment_id,product_id FROM shipment_product WHERE shipment_product_id  = $shipmentProductId  limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const selectOrderId = async (value) => {
    return await sequelize.query(`SELECT order_id,created_date FROM order_shipments  WHERE shipment_id = $shipmentId limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
}
const insertIntoTempRec = async (value) => {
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

const checkIfShipmentExists = async (shipmentId) => {
    const count = await sequelize.query(`SELECT COUNT(*) FROM shipment WHERE shipment_id = $1 and is_deleted = 0`, {
        type: QueryTypes.SELECT,
        bind: [shipmentId]
    })
    return count[0].count > 0
}
const getUomWithoutType = async (value) => {
    const res = await sequelize.query(`SELECT distinct u.uom_id, u.uom  FROM uom u`,
    {
         bind: value,
         type: QueryTypes.SELECT
    });
    
    return res;
    }
    const getUomWithType = async (value) => {
    
        const res = await sequelize.query(`SELECT distinct u.uom_id, u.uom 
        FROM uom u
            INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
                WHERE u.is_deleted = 0 and uam.product_type_id IN (
                                            SELECT product_type_id FROM product_access_map 
                                                WHERE is_deleted = 0 and company_type_id IN (
                                                        SELECT company_role_id FROM company_roles_mapping 
                                                            WHERE company_key_id=$companyKeyId
                                                ) 
                                                AND map_type=$unitMapType AND is_deleted=0
                                        )`,
        {
             bind: value,
             type: QueryTypes.SELECT
        });
    
        return res;
    }
    const getBuyerCompanies = async (value) => {
        const res = await sequelize.query(`	SELECT DISTINCT vwc.company_key_id,vwc.company_name,vwc.company_type_shortname , vwc.company_type_name 
		FROM vw_companies vwc 
		INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
        INNER JOIN company c ON c.company_id = vwc.company_key_id
		WHERE crm.company_role_id IN (
							
							SELECT company_type_id FROM company_type_access_map 
								WHERE access_company_type_id IN (
									
									SELECT company_role_id FROM company_roles_mapping 
										WHERE company_key_id=$companyKeyId)
						) AND vwc.is_external = 0 AND vwc.company_key_id <> $companyKeyId
                        AND  c.is_active = 1 AND vwc.company_key_id <> 1636
                        UNION
	SELECT vwc1.company_key_id, vwc1.company_name, vwc1.company_type_shortname , vwc1.company_type_name 
		FROM vw_companies vwc1
        INNER JOIN company_vendor_mapping cvm ON vwc1.company_key_id = cvm.vendor_company_key_id
        AND vwc1.is_external = 1 AND cvm.company_key_id=$companyKeyId
        AND vwc1.company_key_id <> $companyKeyId ;`,
        {
             bind: value,
             type: QueryTypes.SELECT
        });
    
        return res;
    }
    const getCompanyBu = async (value) => {
        const res = await sequelize.query(`SELECT cb.company_bu_id,
        cb.company_bu_name,
        cb.company_bu_address,
        cb.country,
        cb.state,
        cb.city,
        cb.zip,
        cb.phone_number,
        cb.email_address,
        cb.created_date,
        cb.created_by
FROM company_bu cb
INNER JOIN company_type_map ctm ON ctm.company_id = cb.company_id
WHERE cb.is_deleted = 0 AND ctm.company_key_id = $companyKeyId ;;`,
        {
             bind: value,
             type: QueryTypes.SELECT
        });
    
        return res;
    }
export default {
    getCompanyTypeShortNameFromCompanyId,
    checkIfShipmentExists, getStockLotIdFromShipmentId,
    getShipmentProductIdFromShipmentId, addShipmentProductFromForestProductMapping,
    getAssetIdFromShipmentId, getProductQuantityFromShipmentId,
    getPulpConversionFactorFromCompanyId, addExternalShipmentProduct,
    addExternalShipmentProduct, getShipmentProducts,
    getExternalVendorShipmentFromShipmentId,
    updateOrderStatusToFulfilledFromOrderId, getSumProductQuantity, getChildCompanyIdFromParentCompanyId, getSumOfProductQuantityFromShipmentProductByOrderId, getSumOfProductQuantityFromOrderProductByOrderId, downloadIncomingShipments, updateShipmentProductOrderIdFromShipmentId, downloadOutgoingShipments, updateOrderStatusToPartiallyFulfilledFromShipmentId, getCompanyTypeFromCompanyId, updateShipmentLinkedStatus, getIncomingShipments, updateShipmentReceivedStatus, checkIfShipmentOrderExists, insertStockLotDataFromShipmentProductTableByShipmentId, getOrderIdFromShipmentId, getOutgoingShipments, getShipmentProductIdFromShipmentProductLotId, deleteShipmentProductLots, getReceivedStatusAndShippedStatusFromShipmentId, getPreviousModifiedDateFromShipmentId, getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId
    , getShipmentDetailsInvoice, getShipmentDetailsReceivedInvoice, getShipmentOrderIDShip
    , getShipmentCheckExist, getShipmentCheckExistTemp, getProductDetailsByOrderProduct, getProductDetailsByOrderProducts, getProductDetailsByOrderShipment, patchShipment, deleteShipment, deleteShipmentProducts, deleteShipmentLots, deleteFromOrderShipment, deleteFromShipment,
    deleteFromShipmentProduct, getShipmentProductId, deleteFromShipmentProductLots, CheckExistOrderShipment, OrderShipmentId, restoreOrderShipments, insertIntoOrderShipments, selectMaxValue, selectAssetID, linkedShipment
    , CheckExistShipmentProduct, insertIntoShipmentProduct, getShipmentProductLotsByShipmentId, getExternalShipmentDetails, getShipmentProductIdByProduct, insertIntoShipmentProductShipment
    , selectIsReceived, deleteShipmentProductLots, selectProductId, insertIntoTempRec, selectOrderId, insertIntoExtShipment, viewExtShipment, insertIntoShipment, checkDuplicateInvoiceShipment
    , checkExistCompanyRolesMapping,getUomWithoutType,getUomWithType,getBuyerCompanies,getCompanyBu//,selectCreatedDate,getShipmentsProductByOrderId
};