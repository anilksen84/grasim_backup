import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

// 1) REMOVE CONSOLE STATEMENTS

const getNewShipmentCount = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment 
							WHERE buyer_company_key_id = $buyer_company_keyid AND is_deleted=0
								AND is_read = 0 AND is_shipped =1`, {
        bind: value,
        type: QueryTypes.SELECT
    }
    );
}


const updateShipmentDocument = async (value) => {

    return await sequelize.query(`UPDATE shipment_document 
                                    SET is_approved = 0,
                                        remarks = $rejectRemarks,
                                        modified_date = now(),
                                        modified_by = $userId
                                WHERE shipment_document_id = $shipmentDocumentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}

// WRONG SPELLING
const checkShipmentProductDublicate = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId 
                                        AND shipment_product_id != $shipmentProductId
                                        AND product_id= $productId                                        
                                        AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const updateShipmentProduct = async (value) => {
    console.log('Value', value);
    //console.log('shipment',$shipmentProductId);
    return await sequelize.query(`UPDATE shipment_product
                                SET shipment_product_lot_no = $productLotNumber,
                                    product_id = $productId,
                                    product_description = $productDescription,
                                    product_qty = $productQty,
                                    product_qty_received = $productQty,
                                    product_uom = $productUom,
                                    blend_percentage = $blendPercentage,
                                    modified_by = $userId,
                                    modified_date = now()
                                    
                                WHERE shipment_product_id = $shipmentProductId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}


const checkCompanyPulp = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*)
                                        FROM company_roles_mapping crm
                                        INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                        WHERE company_key_id = $sellerCompanykeyId AND cr.company_role_shortname = 'PF'`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;
}

const updateShipment = async (value) => {
    console.log('Value', value);
    //console.log('shipment',$shipmentProductId);
    return await sequelize.query(` UPDATE shipment
    
                                SET invoice_number = $invoiceNumber,
                                    invoice_date = $invoiceDate ,
                                    shipment_transport_mode = $shipmentTransportMode,
                                    shipment_description = $shipmentDescription,
                                    seller_company_key_id = $sellerCompanykeyId,
                                    buyer_company_key_id = $buyerCompanykeyId,
                                    seller_company_bu_id = $sellerCompanybuId,
                                    buyer_company_bu_id = $buyerCompanybuId,
                                    linked_forest_key_id = $forestKeyId,
                                    modified_date = now(),
                                    modified_by = $userId

                                WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
}

const cancelShipment = async (value) => {
    console.log('Value', value);
    //console.log('shipment',$shipmentProductId);
    await sequelize.query(`UPDATE shipment
                                    SET is_cancelled = 1,
                                        cancellation_date =  now(),
                                        cancellation_reason = $cancelReason,
                                        modified_by = $userId,
                                        modified_date = now()
                                    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const rejectShipment = async (value) => {
    console.log('Value', value);
    //console.log('shipment',$shipmentProductId);
    await sequelize.query(`UPDATE shipment
                                        SET is_rejected = 1,
			                            rejected_date =  now(),
                                        rejected_reason = $cancelReason,		
                                        modified_by = $userId,
                                        modified_date = now()
                                    WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}


const getShipmentPlacedVal = async (value) => {

    const res = await sequelize.query(`SELECT is_shipped FROM shipment WHERE shipment_id=$shipmentId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].is_shipped;
}


const getShipmentOrderId = async (value) => {

    const res = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id=$shipmentId and is_deleted =0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {

        return res[0].order_id;
    } else {
        return 0;
    }
}

const checkStockLotsCount = async (value) => {

    const res = await sequelize.query(`select sl.stock_lot_id from stock_lots as sl

                                            INNER JOIN shipment_product_lots as spl 
                                                ON spl.consume_stock_lot_id = sl.stock_lot_id AND spl.is_deleted=0  

                                            WHERE spl.shipment_product_id IN 
                                                (SELECT shipment_product_id FROM shipment_product
                                                    WHERE shipment_id = $shipmentId and is_deleted=0 ) group by stock_lot_id;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;

}

const getCountFromStockTemp = async (value) => {

    const res = await sequelize.query(`select count(*)  from temp_stockcheck`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;
}

const updateStockFirst = async (value) => {

    await sequelize.query(`UPDATE stock_lots as sl1
                            SET sl1.product_consume_qty = (sl1.product_consume_qty - spl2.consume_product_qty)
                            from shipment_product_lots as spl2 
                                INNER JOIN shipment_product_lots as spl3 
                                    ON spl2.consume_stock_lot_id = sl2.stock_lot_id AND spl3.is_deleted=0
                                                
                                WHERE spl3.shipment_product_id IN 
                                        (SELECT shipment_product_id FROM shipment_product
                                                WHERE shipment_id = $shipmentId);`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const getConsumeProductQty = async (value) => {

    const res = await sequelize.query(`select sum(spl4.consume_product_qty) as pqty from stock_lots as sl7
                                        INNER JOIN shipment_product_lots as spl4 
                                        ON spl4.consume_stock_lot_id = sl7.stock_lot_id AND spl4.is_deleted=0
                                        WHERE spl4.shipment_product_id IN 
                                            (SELECT shipment_product_id FROM shipment_product
                                                WHERE shipment_id = $shipmentId and is_deleted=0)`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].pqty;
}

const updateStockSecond = async (value) => {

    await sequelize.query(`UPDATE stock_lots as sl5
                            SET product_consume_qty = (sl5.product_consume_qty - $consumeProductQty)
                            from stock_lots as sl6
                            INNER JOIN shipment_product_lots as spl5 
                                ON spl5.consume_stock_lot_id = sl6.stock_lot_id AND spl5.is_deleted=0                               
                                 WHERE spl5.shipment_product_id IN 
                                    (SELECT shipment_product_id FROM shipment_product
                                            WHERE shipment_id = $shipmentId);`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const updateOrderStatus = async (value) => {

    await sequelize.query(`UPDATE orders
                                    SET is_fulfilled = 0,
                                        order_status = 'Placed',
                                        modified_date=now(),
                                        modified_by= $userId
                                            WHERE order_id = $shipmentOrderId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const extVendorShipmentCount = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM ext_vendor_shipment
    WHERE shipment_id = $shipmentId AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;
}


const extVendorShipmentProductCount = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM ext_vendor_shipment_product
    WHERE shipment_id = $shipmentId AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;
}

const updateShipmentStatus = async (value) => {

    await sequelize.query(`UPDATE shipment
                                SET is_shipped = 1,
                                    shipment_date = now(),
                                    modified_by = $userId,
                                    modified_date = now()
                                        WHERE shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const updateAddStockPlace = async (value) => {

    await sequelize.query(`UPDATE stock_lots as sl1
                            SET sl1.product_consume_qty = (sl1.product_consume_qty + spl.consume_product_qty)  
                            from shipment_product_lots as spl1
                            INNER JOIN shipment_product_lots as spl1 
                                ON spl1.consume_stock_lot_id = sl.stock_lot_id AND spl1.is_deleted=0
                                
                            WHERE spl1.shipment_product_id IN 
                                    (SELECT shipment_product_id FROM shipment_product
                                            WHERE shipment_id = $shipmentId and is_deleted=0);
                            `,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const updateAddStockPlaceSecond = async (value) => {

    await sequelize.query(`UPDATE stock_lots as sl5
                            SET product_consume_qty = (sl5.product_consume_qty + $consumeProductQty)
                            from stock_lots as sl6
                            INNER JOIN shipment_product_lots as spl5 
                                ON spl5.consume_stock_lot_id = sl6.stock_lot_id AND spl5.is_deleted=0                               
                                 WHERE spl5.shipment_product_id IN 
                                    (SELECT shipment_product_id FROM shipment_product
                                            WHERE shipment_id = $shipmentId);`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const getStockLotProductId = async (value) => {

    const res = await sequelize.query(`SELECT product_id FROM stock_lots 
                                            WHERE stock_lot_id = $stockLotId AND is_deleted=0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].product_id;
}

const getCountStockLotProduct = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product_lots 
                                         WHERE shipment_product_id = $shipmentProductId 
                                         consume_stock_lot_id = $stockLotId
                                             AND consume_product_id = $stockLotProductId
                                                    AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;
}
const getshipmentProductLotId = async (value) => {

    const res = await sequelize.query(`SELECT shipment_product_lot_id FROM shipment_product_lots 
                                         WHERE shipment_product_id = $shipmentProductId 
                                         consume_stock_lot_id = $stockLotId
                                             AND consume_product_id = $stockLotProductId
                                                    AND is_deleted = 0 limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].shipment_product_lot_id;
}

const updateConsumeProductQty = async (value) => {

    await sequelize.query(`UPDATE shipment_product_lots
                            SET consume_product_qty = $consumeProductQty
                            WHERE shipment_product_lot_id = $shipmentProductLotId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const insertShipmentProductLots = async (value) => {

    await sequelize.query(`INSERT INTO shipment_product_lots 
                                (shipment_product_id, 
                                consume_stock_lot_id,
                                consume_lot_number, 
                                consume_product_id, 
                                consume_product_qty, 
                                created_by)
                                
                            SELECT 	$shipmentProductId, 
                                $stockLotId,
                                lot_number, 
                                product_id, 
                                $consumeProductQty, 
                                $userId 
                                
                            FROM stock_lots 
                            WHERE stock_lot_id = $stockLotId 
                            AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const deleteExtVendorShipment = async (value) => {
    console.log(value)
    await sequelize.query(`UPDATE ext_vendor_shipment
                                SET is_deleted = 1,
                                    modified_by = $userId,
                                    modified_date = now()
                                WHERE ext_vendor_shipment_id = $extVendorShipmentId AND shipment_id = $shipmentId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const deleteExtVendorShipmentProduct = async (value) => {

    await sequelize.query(`UPDATE ext_vendor_shipment_product
                            SET is_deleted = 1,
                                modified_by = $userId,
                                modified_date = now()
                            WHERE shipment_id = $shipmentId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const deleteExtVendorShipmentProductFromExt = async (value) => {

    await sequelize.query(` UPDATE ext_vendor_shipment_product
                                SET is_deleted = 1,
                                    modified_by = $userId,
                                    modified_date = now()
                                WHERE ext_vendor_shipment_product_id  = $extVendorShipmentProductId ;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const dropTempTableShipmentConsumeStockQty = async () => {

    await sequelize.query(`DROP TABLE IF EXISTS temp_shipment_consume_stock_qty`,
        {
            type: QueryTypes.DELETE
        });

}

const createTempTableShipmentConsumeStockQty = async (value) => {

    await sequelize.query(`CREATE TEMPORARY TABLE temp_shipment_consume_stock_qty 
                            AS
                            SELECT spl.consume_stock_lot_id, spl.consume_product_id, SUM(spl.consume_product_qty) AS consume_product_qty
                                FROM shipment s
                                INNER JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted=0
                                    AND s.shipment_id = $shipmentId
                                INNER JOIN shipment_product_lots spl ON spl.shipment_product_id = sp.shipment_product_id 
                                    AND spl.is_deleted=0
                                GROUP BY spl.consume_stock_lot_id, spl.consume_product_id;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

}

const getCountShipmentConsumeStock = async (value) => {
    console.log('test2')
    const res = await sequelize.query(`SELECT COUNT(*) FROM temp_shipment_consume_stock_qty tscsq
                                INNER JOIN stock_lots sl ON sl.stock_lot_id = tscsq.consume_stock_lot_id
                                    WHERE (sl.product_qty - sl.product_consume_qty) < tscsq.consume_product_qty`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getShipmentProductId = async (value) => {
    // Avoid duplicate data entry by validating, if same product is already added for same shipment
    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId AND product_id= $productId
                                            AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    const checkExist = res[0].count;

    if (checkExist > 0) {

        const res1 = await sequelize.query(`SELECT shipment_product_id FROM shipment_product 
                                                WHERE shipment_id = $shipmentId AND product_id= $productId
                                                     AND is_deleted = 0 limit 1`,
            {
                bind: value,
                type: QueryTypes.SELECT
            });
        // CAN THROW ERROR IF THE RESPONSE IS EMPTY

        return res1[0].shipment_product_id;

    } else {

        return 0;
    }

}

const getShipmentProductCsvId = async (value) => {
    // Avoid duplicate data entry by validating, if same product is already added for same shipment
    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId AND product_id= $productId
                                            AND is_deleted = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    // WHY IT IS NOT IN SERVICE
    const checkExist = res[0].count;

    if (checkExist > 0) {

        const res1 = await sequelize.query(`SELECT shipment_product_id FROM shipment_product 
                                                WHERE shipment_id = $shipmentId AND product_id= $productId
                                                     AND is_deleted = 0 limit 1`,
            {
                bind: value,
                type: QueryTypes.SELECT
            });

        const shipmentProductId = res1[0].shipment_product_id;

        if ($is_add == 0 || $is_add == null) {

            const res2 = await sequelize.query(`SELECT product_qty FROM shipment_product 
                                                        WHERE shipment_product_id = $shipmentProductId limit 1`,
                {
                    bind: value,
                    type: QueryTypes.SELECT
                });

            const totalProductQty = res2[0].product_qty;

            const finalProductQty = totalProductQty + $productQty


            const res3 = await sequelize.query(`update shipment_product set product_qty = final_product_qty WHERE  shipment_id = shipmentid AND product_id= productid
                 AND is_deleted = 0 `,
                {
                    bind: value,
                    type: QueryTypes.UPDATE
                });


        }

        return shipmentProductId;

    } else {

        return 0;
    }

}

const getShipmentLots = async (value) => {

    const res = await sequelize.query(`SELECT 	spl.shipment_product_lot_id,
                                                spl.consume_lot_number,
                                                spl.consume_product_id,
                                                p.product_name,
                                                spl.consume_product_qty,
                                                sl.product_uom,
                                                spl.consume_stock_lot_id,
                                                sl.blend_percentage
                                                FROM shipment_product_lots spl
                                                    INNER JOIN stock_lots sl ON sl.stock_lot_id = spl.consume_stock_lot_id  
                                                    INNER JOIN product p ON p.product_id = sl.product_id
                                                    WHERE spl.is_deleted = 0
                                                        AND spl.shipment_product_id = $shipmentProductId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];

}

const checkShipmentLotsBlank = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
                                    WHERE 	shipment_id = $shipmentId AND is_deleted=0
                                     AND ((shipment_product_lot_no = '') OR (shipment_product_lot_no is null));`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;

}


const getAssetsId = async (value) => {

    const res = await sequelize.query(`SELECT asset_id FROM orders WHERE order_id=$orderId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].asset_id;

}


const getShipmentTraceByOrderId = async (value) => {

    const res = await sequelize.query(`SELECT shipment_id FROM shipment
                                        WHERE asset_id = $assetsId AND is_deleted=0
                                            order by created_date desc limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res[0].shipment_id) {
        return res[0].shipment_id;
    } else {
        return 0;
    }

}

const getShipmentIdByInvoiceNumber = async (value) => {
    // WHY NOT A SERVICE
    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment
                                        WHERE 	invoice_number = $invoiceNumber AND is_deleted=0
                                        AND seller_company_key_id = $companyKeyId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    const checkExist = res[0].count;

    if (checkExist > 0) {

        const res2 = await sequelize.query(`SELECT shipment_id FROM shipment
                                        WHERE invoice_number = $invoiceNumber AND is_deleted=0
                                        AND seller_company_key_id = $companyKeyId limit 1`,
            {
                bind: value,
                type: QueryTypes.SELECT
            });

        return res2[0].shipment_id;
    } else {

        return 0;
    }

}

const getShipmentIdByInvoiceNumberCsv = async (value) => {
    // WHY NOT A SERVICE
    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment
                                        WHERE 	invoice_number = $invoiceNumber AND is_deleted=1  and added_from = 1
                                        AND seller_company_key_id = $companyKeyId;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    const checkExist = res[0].count;

    if (checkExist > 0) {

        const res2 = await sequelize.query(`SELECT shipment_id FROM shipment
                                        WHERE invoice_number = $invoiceNumber AND is_deleted=1  and added_from = 1
                                        AND seller_company_key_id = $companyKeyId limit 1`,
            {
                bind: value,
                type: QueryTypes.SELECT
            });
        // CAN THROW ERROR IF THE RESPONSE IS EMPTY
        return res2[0].shipment_id;
    } else {

        return 0;
    }

}


const insertTempShipmentIds = async () => {

    const res = await sequelize.query(`INSERT INTO tbl_shipmentids (shipment_id, is_read)
                            SELECT  distinct s.shipment_id, 0 FROM vw_shipment_product_data vpd
                            INNER JOIN shipment s ON s.shipment_id = vpd.shipment_id
                            WHERE s.asset_id = order_asset_id AND s.is_cancelled = 0;`);


}

const insertCertTempShipmentIds = async () => {

    const res = await sequelize.query(`INSERT INTO tbl_shipmentids (shipment_id, is_read)
    SELECT  distinct shipment_id, 0 FROM vw_shipment_product_data vpd
    WHERE vpd.shipment_id = $shipmentId;`);


}

const getTracerResult = async (value) => {

    // PARAMETERS PASSING IS INCORRECT

    const res = await sequelize.query(`SELECT distinct
                                        s.asset_id,
                                        s.shipment_id AS shipment_id,
                                        s.Invoice_number,
                                        s.Invoice_date,
                                        s.shipment_transport_mode,
                                        s.seller_company_key_id,
                                        vwc.company_name as seller_company_name,
                                        vwc.company_type_name as seller_company_type_name,
                                        s.buyer_company_key_id,
                                        vwc1.company_name as buyer_company_name,
                                        vwc1.company_type_name as buyer_company_type_name,
                                        s.seller_company_bu_id,
                                        (select company_bu_name from company_bu where company_bu_id=s.seller_company_bu_id)as seller_company_bu_name,
                                        s.buyer_company_bu_id,
                                        (select company_bu_name from company_bu where company_bu_id=s.buyer_company_bu_id)as buyer_company_bu_name,  
                                        s.shipment_date,
                                        s.received_date,
                                        o.order_id,
                                        o.order_number,
                                        st.product_id,
                                        st.product_name,
                                        st.product_description,
                                        st.product_qty,
                                        st.product_uom,
                                        st.blend_percentage,
                                        s.modified_date,
                                        u.email as owner,
                                        vwc.latitude as seller_lat,
                                        vwc.longitude as seller_lng,
                                        vwc1.latitude as buyer_lat,
                                        vwc1.longitude as buyer_lng

                                    FROM shipment s
                                    inner join vw_shipment_product_data st ON st.shipment_id = s.shipment_id
                                    INNER JOIN users u ON u.user_id = s.created_by
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
                                    LEFT OUTER JOIN order_shipments os on os.shipment_id = s.shipment_id AND os.is_deleted = 0			
                                    LEFT OUTER JOIN orders o on o.order_id = os.order_id
                                    where st.shipment_id IN (${value.shipmentIdVals})

                                    UNION
                                    SELECT 
                                        asset_id, ext_vendor_shipment_id, Invoice_number, Invoice_date,
                                        shipment_transport_mode, null, seller_company_name, seller_company_type_name,
                                        buyer_company_key_id, buyer_company_name, buyer_company_type_name,
                                        null, null,null,null, shipment_date, null,
                                        null, order_number, null,
                                        product_name,
                                        product_description,
                                        product_qty,
                                        product_uom,
                                        blend_percentage,
                                        modified_date,
                                        null, 
                                        seller_lat,
                                        seller_lng,
                                        buyer_lat,
                                        buyer_lng
                                    FROM vw_ext_shipment_product_data
                                    WHERE shipment_id IN (${value.shipmentIdVals})
                                    ORDER BY modified_date DESC, seller_company_type_name;`,

        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;

}


const getCountConsusmeShipmentIds = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT consume_shipment_id FROM vw_shipment_product_data
    WHERE shipment_id in ($inVal)`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;

}

const getTracerGeoResult = async (value) => {

    // PARAMETERS PASSING IS INCORRECT
    const res = await sequelize.query(`SELECT 
                                        s.asset_id,
                                        s.shipment_id AS shipment_id,
                                        s.Invoice_number,
                                        s.Invoice_date,
                                        s.shipment_transport_mode,
                                        s.seller_company_key_id,
                                        vwc.company_name as seller_company_name,
                                        vwc.company_type_name as seller_company_type_name,
                                        s.buyer_company_key_id,
                                        vwc1.company_name as buyer_company_name,
                                        vwc1.company_type_name as buyer_company_type_name,
                                        s.seller_company_bu_id,
                                        (select company_bu_name from company_bu where company_bu_id=s.seller_company_bu_id)as seller_company_bu_name,
                                        s.buyer_company_bu_id,
                                        (select company_bu_name from company_bu where company_bu_id=s.buyer_company_bu_id)as buyer_company_bu_name,  
                                        s.shipment_date,
                                        s.received_date,
                                        o.order_id,
                                        o.order_number,
                                        st.product_id,
                                        st.product_name,
                                        st.product_description,
                                        st.product_qty,
                                        st.product_uom,
                                        st.blend_percentage,
                                        s.modified_date,
                                        u.email as owner,
                                        vwc.latitude as seller_lat,
                                        vwc.longitude as seller_lng,
                                        vwc1.latitude as buyer_lat,
                                        vwc1.longitude as buyer_lng,
                                        vwc.city as seller_city, 
                                        vwc.state as seller_state,
                                        vwc.country as seller_country,
                                        vwc1.city as buyer_city, 
                                        vwc1.state as buyer_state,
                                        vwc1.country as buyer_country,
                                        st.consume_product_Qty as consume_product_qty,
                                        st.consume_product_uom as consume_product_uom,
                                        st.consume_product_name as consume_product_name,
                                        st.consume_product_id as consume_product_id,
                                        st.consume_lot_number as consume_lot_number,
                                        st.consume_stock_lot_id as consume_stock_lot_id,
                                        st.consume_product_blend_percentage as consume_product_blend_percentage,
                                        sp.product_qty_received

                                    FROM shipment s
                                    inner join vw_shipment_product_data st ON st.shipment_id = s.shipment_id and s.is_shipped = 1 and s.is_cancelled=0
                                    INNER JOIN shipment_product sp on sp.shipment_id = st.shipment_id AND sp.product_id = st.product_id AND sp.is_deleted = 0
                                    INNER JOIN users u ON u.user_id = s.created_by
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
                                    LEFT OUTER JOIN order_shipments os on os.shipment_id = s.shipment_id AND os.is_deleted = 0			
                                    LEFT OUTER JOIN orders o on o.order_id = os.order_id
                                    where st.shipment_id IN (${value.shipmentIdVals})

                                    UNION

                                    SELECT 
                                    asset_id, ext_vendor_shipment_id, Invoice_number,
                                    Invoice_date,
                                    shipment_transport_mode, null, seller_company_name, seller_company_type_name,
                                    buyer_company_key_id, buyer_company_name, buyer_company_type_name,
                                    null, null,null,null, shipment_date, null,
                                    null, order_number, null,
                                    product_name,
                                    product_description,
                                    product_qty,
                                    product_uom,
                                    blend_percentage,
                                    modified_date,
                                    null, 
                                    seller_lat,
                                    seller_lng,
                                    buyer_lat,
                                    buyer_lng,
                                    seller_city,
                                    seller_state,
                                    seller_country,
                                    buyer_city,
                                    buyer_state,
                                    buyer_country,
                                    null, null, null, null, null, null,null ,null
                                    FROM vw_ext_shipment_product_data
                                    WHERE shipment_id IN (${value.shipmentIdVals})
                                    ORDER BY modified_date DESC, seller_company_type_name;`,

        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;

}


const getViewShipmentsIds = async (value) => {

    const res = await sequelize.query(`SELECT  distinct s.shipment_id FROM vw_shipment_product_data vpd
                                        INNER JOIN shipment s ON s.shipment_id = vpd.shipment_id
                                        WHERE s.asset_id = $assetsId AND s.is_cancelled = 0;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;

}

const updateTempConsumeShipmentIds = async () => {
    // WHY THIS DAO IS USED
    await sequelize.query(`UPDATE tbl_shipmentids SET is_read = 1 where shipment_id > 0;`);
    await sequelize.query(`INSERT INTO tbl_shipmentids (shipment_id, is_read)
    SELECT shipment_id, is_read FROM tbl_consume_shipmentids`);
    await sequelize.query(`DELETE FROM tbl_consume_shipmentids`);

}


const getAssetsIdForTrace = async (value) => {

    const res = await sequelize.query(`SELECT asset_id FROM shipment WHERE shipment_id=$shipmentId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].asset_id;
    } else {
        return 0;
    }



}

const checkProductLotsDuplicate = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product 
                                        WHERE 	shipment_id = $shipmentId AND shipment_product_lot_no = $productLotNumber 
                                        and is_deleted = 0
                                        AND ( shipment_product_id = null OR shipment_product_id != $shipmentProductId)`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    // CAN THROW ERROR IF THE RESPONSE IS EMPTY
    return res[0].count;

}

const fetchShipmentUploadData = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT invoice_number,
                                        invoice_date,
                                        buyer_name,
                                        product,            
                                        product_description,
                                        product_quantity,
                                        product_unit,
                                        product_lot_number,
                                        blend_percentage,
                                        seller_unit,
                                        buyer_unit, 
                                        transport_mode, 
                                        linked_forest,
                                        shipment_description,
                                        buyer_order_number,
                                        received_invoice_number,
                                        supplier_name,
                                        consumed_product,
                                        consumed_quantity,
                                        consumed_unit
                                        FROM shipment_upload WHERE created_by = $userId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res;
}

const getBuyerCompanyId = async (value) => {
    console.log(value);
    // WILL BE IN COMPANY MODULE
    const res = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name=$buyerName AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].company_key_id;
    } else {
        return 0;
    }

}

const getBuyerCompanyBuId = async (value) => {
    // WILL BE IN BUSINESS UNIT MODULE
    const res = await sequelize.query(`SELECT company_bu_id FROM company_bu 
    WHERE company_bu_name=$buyerunit AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].company_bu_id;

}

const getSellerCompanyBuId = async (value) => {
    // WILL BE IN BUSINESS UNIT MODULE
    const res = await sequelize.query(`SELECT company_bu_id FROM company_bu 
    WHERE company_bu_name=$sellerunit AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].company_bu_id;

}

const getCompanyType = async (value) => {
    // WILL BE IN COMPANY MODULE
    const res = await sequelize.query(`SELECT company_type_id FROM vw_companies 
    WHERE company_key_id =$companyKeyId AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].company_type_id;
    } else {
        return 0;
    }


}

const getLinkForestId = async (value) => {
    // WILL BE IN COMPANY MODULE
    const res = await sequelize.query(`SELECT company_key_id FROM vw_companies 
    WHERE company_name=$linkedForest AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].company_key_id;
    } else {
        return 0;
    }

}

const getShipmentCountIsAdded = async (value) => {

    const res = await sequelize.query(`SELECT  COUNT(*) FROM shipment 
    WHERE invoice_number = $invoiceNumber and is_deleted = 0 and created_by = $userId and created_date <= NOW() - INTERVAL '2 MINUTE'`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getShipmentUploadDataCount = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_upload 
    WHERE invoice_number = $invoicenumber and buyer_order_number is not null;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getShipmentUploadDataCountSecond = async (value) => {

    const res = await sequelize.query(`SELECT  COUNT(*) FROM shipment_upload 
    WHERE buyer_order_number = $Buyerordernumber and buyer_order_number is not null`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getShipmentUploadDataCountThird = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_upload 
    WHERE invoice_number = $invoicenumber and (buyer_order_number = '' OR buyer_order_number is null)`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getShipmentUploadDataCountFour = async (value) => {

    const res = await sequelize.query(`SELECT  COUNT(*) INTO CheckExists4 FROM shipment_upload 
    WHERE buyer_order_number is null`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;

}

const getSupplierCompanyId = async (value) => {

    const res = await sequelize.query(`SELECT company_key_id FROM vw_companies 
    WHERE company_name=$suppliername AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].company_key_id;

}

const getReceivedShipmentId = async (value) => {

    const res = await sequelize.query(`SELECT shipment_id FROM shipment WHERE seller_company_key_id = $suppliercompanyid 
    AND invoice_number = $receivedinvoicenumber AND is_deleted=0
    AND is_shipped=1 AND is_received=1 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].shipment_id;

}

const getStockLotId = async (value) => {

    const res = await sequelize.query(`SELECT stock_lot_id FROM stock_lots 
    WHERE shipment_id=received_shipment_id 
        AND product_id = consume_productid 
        AND company_key_id =companykey_id AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].stock_lot_id;

}

const getLinkOrderId = async (value) => {

    const res = await sequelize.query(`SELECT order_id FROM orders 
    WHERE order_number = Buyerordernumber AND is_deleted=0
    AND supplier_company_key_id=companykey_id AND is_order_placed = 1 and is_cancelled = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].order_id;

}

const deleteShipmentDocument = async (value) => {

    const res = await sequelize.query(`UPDATE shipment_document 
                                        SET is_deleted = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                    WHERE shipment_document_id = $documentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const deleteLinkedDocument = async (value) => {

    const res = await sequelize.query(`UPDATE linked_forest_document 
                                        SET is_deleted = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                    WHERE linked_forest_document_id = $documentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const approveShipmentDoc = async (value) => {

    const res = await sequelize.query(`UPDATE shipment_document 
                                        SET is_approved = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                            WHERE shipment_document_id = $documentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;

}

const checkIsShipmentReceived = async (value) => {

    const res = await sequelize.query(`SELECT is_received FROM shipment WHERE shipment_id=$shipmentId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].is_received;
}

const updateStockReturn = async (value) => {

    const res = await sequelize.query(`UPDATE stock_lots sl
                                            
                                            SET product_consume_qty = 
                                                        (sl.product_consume_qty - 
                                                            (spl1.consume_product_qty * 
                                                                (   
                                                                    (sp.product_qty - sp.product_qty_received)/sp.product_qty)
                                                                ) 
                                                        )
                                            from stock_lots as sl2

                                            INNER JOIN shipment_product_lots as spl1 
                                                ON spl1.consume_stock_lot_id = sl2.stock_lot_id AND spl1.is_deleted=0
                                            INNER JOIN shipment_product sp 
                                                ON sp.shipment_id = $shipmentId and sp.is_deleted=0
                                            WHERE spl1.shipment_product_id IN 
                                                    (SELECT shipment_product_id FROM shipment_product
                                                            WHERE shipment_id = $shipmentId);`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const updateOrderStatusReturn = async (value) => {

    const res = await sequelize.query(` UPDATE orders
                                            SET is_fulfilled = 0,
                                                modified_date=now(),
                                                modified_by= $userId
                                        WHERE order_id = $shipmentOrderId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const updateShipmentProductLot = async (value) => {

    const res = await sequelize.query(` UPDATE shipment_product_lots
                                            SET consume_product_qty = $consumeProductQty,
                                                modified_by = $userId,
                                                modified_date = now()
                                            WHERE shipment_product_lot_id = $shipmentProductlotId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const getCountShipmentCertificateByShipmentId = async (value) => {

    const res = await sequelize.query(` SELECT COUNT(shipment_certificate_id) FROM shipment_certificate WHERE shipment_id = $shipmentId AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getCertificateNumber = async (value) => {

    const res = await sequelize.query(`SELECT certificate FROM shipment_certificate WHERE shipment_id = $shipmentId AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].certificate;
}

const insertCertificateNumber = async (value) => {

    const res = await sequelize.query(`INSERT INTO shipment_certificate (shipment_certificate_id,shipment_id, certificate)
    VALUES ((select MAX(shipment_certificate_id) from shipment_certificate) + 1, $shipmentId, $certificateNumber)`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return 1;
}


const getShipmentCreateDate = async (value) => {
    const res = await sequelize.query(`SELECT created_date FROM shipment WHERE shipment_id=$shipmentId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    const createDate = res[0].created_date;

    return createDate;

}

const extVendorUpdate = async (value) => {

    const res = await sequelize.query(` UPDATE ext_vendor_shipment    
                                        SET invoice_number = $invoiceNumber,
                                            invoice_date = $invoiceDate ,
                                            order_number = $orderNumber,
                                            shipment_transport_mode = $shipmentTransportMode,
                                            shipment_description = $shipmentDescription,
                                            seller_company_key_id = $sellerCompanyKeyId,
                                            seller_company_type_name = $sellerCompanyTypeName,
                                            shipment_date = $shipmentDate,
                                            modified_date = $modifiedDate,
                                            modified_by = $userId

                                        WHERE ext_vendor_shipment_id = $extVendorShipmentId AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}


const extVendorProductUpdate = async (value) => {

    const res = await sequelize.query(` UPDATE ext_vendor_shipment_product
                                        SET product_id = $productId,
                                            product_description = $productDescription,
                                            product_qty = $productQty,
                                            product_uom = $productUom,
                                            blend_percentage = $blendPercentage,
                                            modified_by = $userId,
                                            modified_date = now()
                                            
                                        WHERE ext_vendor_shipment_product_id = $extVendorShipmentProductId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const getExportDocumentShipmentId = async (value) => {

    const res = await sequelize.query(`SELECT  er.export_rebate_id,
                                            er.shipment_id,
                                            er.document_name,
                                            er.document_file_name,
                                            er.document_number,
                                            er.is_bill,
                                            er.is_submitted,
                                            er.is_approved,
                                            er.is_rejected,
                                            er.remarks,
                                            s.is_shipped,
                                            er.created_date,
                                            er.modified_date,
                                            vsp.product_name,
                                            vsp.product_qty,
                                            co.company_name,
                                            vsp.product_uom
                                        FROM export_rebate er

                                        INNER JOIN shipment s ON s.shipment_id = er.shipment_id AND s.is_deleted=0
                                        INNER JOIN vw_shipment_product_data vsp ON vsp.shipment_id = er.shipment_id
                                        INNER JOIN company co ON co.company_id =s.seller_company_key_id
                                        WHERE er.shipment_id = $shipmentId AND er.is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];
}

const getShipmentDocument = async (value) => {

    const res = await sequelize.query(`SELECT  sd.shipment_document_id,
                                            sd.shipment_id,
                                            sd.document_name,
                                            sd.document_file_name,
                                            sd.is_approved,
                                            sd.remarks,
                                            s.is_shipped,
                                            sd.created_date,
                                            sd.modified_date
                                            
                                        FROM shipment_document sd
                                        INNER JOIN shipment s ON s.shipment_id = sd.shipment_id AND s.is_deleted=0
                                        WHERE sd.shipment_id = $shipmentId AND sd.is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];
}

const getStockLotIdByShipmentId = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT stock_lot_id FROM stock_lots WHERE shipment_id=$shipmentId`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].stock_lot_id;

}

const updateShipmentRece = async (value) => {

    const res = await sequelize.query(`UPDATE shipment 
                                            SET 
                                                is_received = 0,
                                                received_date = NULL,
                                                modified_by = $userId,
                                                modified_date = NULL
                                            WHERE
                                                shipment_id = $shipmentId`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const updateStockLot = async (value) => {

    const res = await sequelize.query(`UPDATE stock_lots
                                            SET 
                                                is_deleted = 1
                                            WHERE
                                                stock_lot_id = $stockLotId
                                                    AND shipment_id = $shipmentId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const getShipmentEmailUsers = async (value) => {

    const res = await sequelize.query(`SELECT 
        (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
            else email
        end) as email
    FROM users WHERE company_key_id IN 
        (SELECT seller_company_key_id FROM shipment WHERE shipment_id=$shipmentId) and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com')
UNION
SELECT 
        (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
            else email
        end) as email
    FROM users WHERE company_key_id IN 
        (SELECT buyer_company_key_id FROM shipment WHERE shipment_id=$shipmentId) and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com');`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];
}

const updateShipmentProductReceQty = async (value) => {

    const res = await sequelize.query(`UPDATE shipment_product
                                        SET product_qty_received = $productReceiveQty,
                                            product_received_description = $productDescription,
                                            modified_by = $userId,
                                            modified_date = now()
                                            
                                        WHERE shipment_product_id = $shipmentProductId;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });

    return 1;
}

const countShipmentProductLots = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product_lots		
		                                    WHERE shipment_product_id IN (SELECT shipment_product_id FROM shipment_product
										    WHERE shipment_id = $shipmentId AND is_deleted=0)
			                                AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const countProductsLots = async (value) => {

    const res = await sequelize.query(`SELECT count(distinct shipment_product_id)   FROM                              
                shipment_product_lots spl WHERE spl.shipment_product_id IN (SELECT shipment_product_id FROM shipment_product
                    WHERE shipment_id = $shipmentId 
                AND is_deleted=0 ) AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const countShipmentProducts = async (value) => {

    const res = await sequelize.query(`SELECT count(distinct shipment_product_id)
                                                FROM shipment_product
                                                WHERE shipment_id = $shipmentId
                                                AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getShipmentIdByAssetsId = async (value) => {

    const res = await sequelize.query(`SELECT shipment_id FROM shipment
                WHERE asset_id = $assetsId AND is_deleted=0 order by created_date desc limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];
}

const getVCompanyType = async (value) => {

    const res = await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$companyKeyId AND is_deleted=0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].company_type_shortname;
}

const getProductTypeId = async (value) => {

    const res = await sequelize.query(`SELECT product_type_id FROM product WHERE product_name = $productName AND is_deleted = 0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].product_type_id;
    } else {
        return 0;
    }
}

const getVproductTypeId = async (value) => {
    console.log(value)
    const res = await sequelize.query(`SELECT product_type_id FROM product_access_map 
                                         WHERE company_type_id IN (
                                        SELECT company_role_id FROM company_roles_mapping 
                                        WHERE company_key_id=$companyKeyId
                                        ) 
                                        AND map_type='SHP' AND product_type_id = $productTypeId LIMIT 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    if (res.length > 0) {
        return res[0].product_type_id;
    } else {
        return 0;
    }

}

const getProductCountByProductName = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM product 
                                        WHERE product_name like concat('%',$productName::char,'%') AND ((company_key_id is null) OR (company_key_id = $companyKeyId))
                                        AND product_type_id = $vProductTypeId AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getProductIdByProductName = async (value) => {

    const res = await sequelize.query(`SELECT product_id FROM product 
                                        WHERE product_name like concat('%',$productName::char,'%') AND ((company_key_id is null) OR (company_key_id = $companyKeyId))
                                        AND product_type_id = $vProductTypeId AND is_deleted=0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].product_id;
}

const getShipmentCreatedDate = async (value) => {

    const res = await sequelize.query(`select created_date from shipment where shipment_id = $shipmentId and is_deleted = 0 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].created_date;
}

const getShipmentOrderProduct = async (value) => {

    const res = await sequelize.query(`SELECT distinct
                                        p.product_name,                
                                        sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,				
                                        sp.product_id,
                                        sp.product_description,
                                        sp.product_qty_received,
                                        sp.product_uom,
                                        sp.blend_percentage, 
                                        od.product_qty  as original_product_qty,
                                        sp.product_qty  as product_qty,
                                        od.order_id,
                                        s.shipment_date,
                                        s.invoice_number,
                                        sp.created_date                                       
                                    
                                    FROM shipment_product sp 
                                    INNER JOIN product p ON p.product_id = sp.product_id 
                                    
                                    INNER JOIN order_shipments os 
                                    on os.shipment_id = sp.shipment_id AND os.is_deleted = 0


                                    LEFT JOIN order_product od   
                                        on od.order_id = os.order_id AND od.is_deleted=0
                                        
                                    RIGHT JOIN shipment s on s.shipment_id = sp.shipment_id and s.is_deleted = 0 and s.is_received = 1                       
                                        
                                        			
                                    WHERE sp.is_deleted = 0 and s.created_date <= $createdDate::timestamp
                                    and sp.shipment_id in (select  CAST(STRING_AGG(shipment_id::TEXT, ', ') AS INTEGER) from order_shipments where order_id = $orderId group by shipment_id) group by  sp.shipment_product_id,
                                    od.product_qty,
                                    od.order_id, 
                                    s.shipment_date, 
                                    s.invoice_number,
                                    p.product_name 
                                    ORDER BY sp.created_date DESC`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0];
}

const getCountShipmentProduct = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM shipment_product sp
                                        INNER JOIN product p ON p.product_id = sp.product_id        
                                        JOIN order_product od   
                                        on od.product_id = sp.product_id AND od.is_deleted=0
                                        WHERE sp.is_deleted = 0
                                        AND sp.shipment_id = $shipmentId                      
                                        AND od.order_id = $shipmentOrderId
                                        GROUP BY sp.product_id limit 1;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getCountRecShipment = async (value) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM temp_rec_ship
                                        WHERE order_id = $shipmentOrderId and total = 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });

    return res[0].count;
}

const getProductDetailsRecShipment = async (value) => {

    const res = await sequelize.query(`SELECT 
                                        p.product_name,                
                                        sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,				
                                        sp.product_id,
                                        sp.product_description,
                                        sp.product_qty_received,
                                        sp.product_uom,
                                        sp.blend_percentage, 
                                        od.product_qty  as original_product_qty,
                                        sp.product_qty  as product_qty,
                                        od.order_id                                        
                                    FROM shipment_product sp 
                                        INNER JOIN product p ON p.product_id = sp.product_id
                                        JOIN order_product od   
                                        on od.product_id = sp.product_id AND od.is_deleted=0
                                        WHERE sp.is_deleted = 0
                                                AND sp.shipment_id = $shipmentId                      
                                                AND od.order_id = $shipmentOrderId
                                                GROUP BY sp.product_id, p.product_name,sp.shipment_product_id,
                                                sp.shipment_id,
                                                sp.shipment_product_lot_no,		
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
        });

    return res[0];
}

const getProductDetailsWithoutRecShipment = async (value) => {

    const res = await sequelize.query(`SELECT 
                                        p.product_name,                
                                        sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,				
                                        sp.product_id,
                                        sp.product_description,
                                        sp.product_qty_received,
                                        sp.product_uom,
                                        sp.blend_percentage, 
                                        od.product_qty  as original_product_qty,
                                        sp.product_qty  as product_qty,
                                        od.order_id
                                                                            
                                    FROM shipment_product sp 
                                        INNER JOIN product p ON p.product_id = sp.product_id
                                    
                                    JOIN order_product od   
                                        on od.product_id = sp.product_id AND od.is_deleted=0
                                            
                                    WHERE sp.is_deleted = 0
                                                AND sp.shipment_id = $shipmentId                      
                                            AND od.order_id = $shipmentOrderId
                                            GROUP BY sp.product_id, p.product_name,sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,		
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
        });

    return res[0];
}

const getProductDetailsWithShipmentId = async (value) => {

    const res = await sequelize.query(`SELECT 
                                        p.product_name,                
                                        sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,				
                                        sp.product_id,
                                        sp.product_description,
                                        sp.product_qty_received,
                                        sp.product_uom,
                                        sp.blend_percentage, 
                                        od.product_qty  as original_product_qty,
                                        sp.product_qty  as product_qty,
                                        od.order_id
                                                                            
                                    FROM shipment_product sp 
                                    INNER JOIN product p ON p.product_id = sp.product_id
                                    LEFT JOIN order_shipments os 
                                              on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
                                        LEFT JOIN order_product od   
                                           on od.order_id = os.order_id AND od.is_deleted=0				  
                                         
                                          WHERE sp.is_deleted = 0
                                                 AND sp.shipment_id = $shipmentId                     
                                            GROUP BY sp.product_id, p.product_name,sp.shipment_product_id,
                                        sp.shipment_id,
                                        sp.shipment_product_lot_no,		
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
        });

    return res[0];
}


export default {
    updateShipmentDocument, getNewShipmentCount, checkShipmentProductDublicate, updateShipmentProduct, checkCompanyPulp, updateShipment, cancelShipment, getShipmentOrderId, getShipmentPlacedVal, checkStockLotsCount, getCountFromStockTemp, updateStockFirst, getConsumeProductQty, updateStockSecond, updateOrderStatus, extVendorShipmentProductCount, extVendorShipmentCount, updateShipmentStatus, updateAddStockPlace, updateAddStockPlaceSecond, getStockLotProductId, getCountStockLotProduct, getshipmentProductLotId, updateConsumeProductQty, insertShipmentProductLots, deleteExtVendorShipment, deleteExtVendorShipmentProduct, deleteExtVendorShipmentProductFromExt, dropTempTableShipmentConsumeStockQty, createTempTableShipmentConsumeStockQty, getCountShipmentConsumeStock, getShipmentProductId, getShipmentProductCsvId, getShipmentTraceByOrderId, getAssetsId, getShipmentIdByInvoiceNumber, getShipmentIdByInvoiceNumberCsv, insertTempShipmentIds, updateTempConsumeShipmentIds, getAssetsIdForTrace, getShipmentLots, checkShipmentLotsBlank, checkProductLotsDuplicate, rejectShipment, getBuyerCompanyId, getBuyerCompanyBuId, getSellerCompanyBuId, getCompanyType,
    getLinkForestId, getShipmentCountIsAdded, getShipmentUploadDataCount, getShipmentUploadDataCountSecond, getShipmentUploadDataCountThird, getShipmentUploadDataCountFour, getSupplierCompanyId, getReceivedShipmentId, getStockLotId, getLinkOrderId, fetchShipmentUploadData, insertCertTempShipmentIds, deleteShipmentDocument, deleteLinkedDocument, approveShipmentDoc, checkIsShipmentReceived, updateStockReturn, updateOrderStatusReturn, updateShipmentProductLot, getCountShipmentCertificateByShipmentId, getCertificateNumber, insertCertificateNumber, extVendorUpdate, getShipmentCreateDate, extVendorProductUpdate, getExportDocumentShipmentId, getShipmentDocument, getStockLotIdByShipmentId, updateShipmentRece, updateStockLot, getShipmentEmailUsers, updateShipmentProductReceQty, countShipmentProductLots, countProductsLots, countShipmentProducts, getShipmentIdByAssetsId, getVCompanyType, getProductTypeId, getVproductTypeId, getProductCountByProductName, getProductIdByProductName, getShipmentCreatedDate, getShipmentOrderProduct, getViewShipmentsIds, getTracerResult, getTracerGeoResult, getCountConsusmeShipmentIds, getCountShipmentProduct, getCountRecShipment, getProductDetailsRecShipment, getProductDetailsWithoutRecShipment, getProductDetailsWithShipmentId

}

