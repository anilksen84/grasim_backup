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

const getParentCompanyIdFromChildCompanyId = async (id) => {
    return await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE parent_company_id= $1`,
        {
            bind: [id],
            type: QueryTypes.SELECT
        })
}

const downloadIncomingShipments = async (id, search_text) => {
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
        bind: [id, search_text],
        type: QueryTypes.SELECT
    })
}

const downloadOutgoingShipments = async (id, search_text) => {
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
        bind: [id, search_text],
        type: QueryTypes.SELECT
    })
}

const getIncomingShipments = async (id, search_text, from_date, to_date, page_size, recordStartCount) => {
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
        bind: [id, search_text, from_date, to_date, page_size, recordStartCount],
        type: QueryTypes.SELECT
    })
}

const getOutgoingShipments = async (id, search_text, from_date, to_date, page_size, recordStartCount) => {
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
        bind: [id, search_text, from_date, to_date, page_size, recordStartCount],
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
        bind: [results],
        type: QueryTypes.UPDATE
    })
}

const getShipmentProductIdFromShipmentProductLotId = async (id) => {
    return await sequelize.query(`SELECT shipment_product_id FROM shipment_product_lots WHERE shipment_product_lot_id = $1 and is_deleted  = 0`, {
        bind: [id],
        type: QueryTypes.SELECT
    })
}

const getReceivedStatusAndShippedStatusFromShipmentId = async (id) => {
    return await sequelize.query(`SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $1 and is_deleted  = 0`, {
        bind: [id],
        type: QueryTypes.SELECT
    })
}

const getPreviousModifiedDateFromShipmentId = async (id) => {
    return await sequelize.query(`SELECT modified_date FROM shipment WHERE shipment_id=$1`, {
        bind: [id],
        type: QueryTypes.SELECT
    })
}

const checkIfShipmentOrderExists = async (id) => {
    return await sequelize.query(`SELECT COUNT(*) FROM order_shipments 
		WHERE shipment_id =$1 AND is_deleted=0;`, {
        bind: [id],
        type: QueryTypes.SELECT
    })
}

const getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId = async (id) => {
    return await sequelize.query(`SELECT buyer_company_key_id,seller_company_key_id FROM shipment WHERE 
                                    shipment_id = $1 limit 1`, {
        type: QueryTypes.SELECT,
        bind: [id]
    })
}

// TODO : ADD THIS DAO TO COMPANY MODULE
const getCompanyTypeFromCompanyId = async (id) => {
    return await sequelize.query(`SELECT company_type_id FROM company_type_map 
									WHERE company_key_id=$1 limit 1`, {
        type: QueryTypes.SELECT,
        bind: [id]
    })
}

const updateLinkedStatusOfShipment = async (id, _status) => {
    return await sequelize.query(`UPDATE shipment 
			 SET is_linked =$2, 
				asset_id = asset_id_temp
        WHERE shipment_id =$1;`, {
        bind: [id, _status],
        type: QueryTypes.UPDATE
    })
}

export default { getNewShipmentCount, getParentCompanyIdFromChildCompanyId, downloadIncomingShipments, downloadOutgoingShipments, getCompanyTypeFromCompanyId, updateLinkedStatusOfShipment, getIncomingShipments, checkIfShipmentOrderExists, getOutgoingShipments, getShipmentProductIdFromShipmentProductLotId, deleteShipmentProductLots, getReceivedStatusAndShippedStatusFromShipmentId, getPreviousModifiedDateFromShipmentId, getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId };