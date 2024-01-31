import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getNewShipmentCount = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment 
							WHERE buyer_company_key_id = $buyer_company_keyid AND is_deleted=0
								AND is_read = 0 AND is_shipped =1`, {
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

const deleteShipmentProductLots = async (results) => {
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

export default {
    getCompanyTypeShortNameFromCompanyId, getStockLotIdFromShipmentId,
    getShipmentProductIdFromShipmentId, addShipmentProductFromForestProductMapping,
    getAssetIdFromShipmentId, getProductQuantityFromShipmentId,
    getPulpConversionFactorFromCompanyId, addExternalShipmentProduct,
    addExternalShipmentProduct, getShipmentProducts,
    getExternalVendorShipmentFromShipmentId, getNewShipmentCount,
    updateOrderStatusToFulfilledFromOrderId, getSumProductQuantity, getChildCompanyIdFromParentCompanyId, getSumOfProductQuantityFromShipmentProductByOrderId, getSumOfProductQuantityFromOrderProductByOrderId, downloadIncomingShipments, updateShipmentProductOrderIdFromShipmentId, downloadOutgoingShipments, updateOrderStatusToPartiallyFulfilledFromShipmentId, getCompanyTypeFromCompanyId, updateShipmentLinkedStatus, getIncomingShipments, updateShipmentReceivedStatus, checkIfShipmentOrderExists, insertStockLotDataFromShipmentProductTableByShipmentId, getOrderIdFromShipmentId, getOutgoingShipments, getShipmentProductIdFromShipmentProductLotId, deleteShipmentProductLots, getReceivedStatusAndShippedStatusFromShipmentId, getPreviousModifiedDateFromShipmentId, getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId
};