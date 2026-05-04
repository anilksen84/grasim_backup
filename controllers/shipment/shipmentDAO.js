
import sequelize from "../../config/config.js";
import { QueryTypes } from "sequelize";

const getShipmentDetailsInvoice = async (value) => {
  return await sequelize.query(
    ` 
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

// DAO TO GET INVOICE NUMBER AND OTHER FIELDS(IF REQ) FOR AUTO-EMAIL ALERT
const getInvoiceNumberByShipmentId = async (value) => {
  console.log(value, "I am fetching");

  const res = await sequelize.query(`SELECT invoice_number FROM shipment
    WHERE 	shipment_id = $shipmentId
    AND is_deleted = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT
    });
  return res[0].invoice_number

}



const updateShipmentDocument = async (value) => {
  await sequelize.query(
    `UPDATE shipment_document 
                                    SET is_approved = 0,
                                        remarks = $rejectRemarks,
                                        modified_date = now(),
                                        modified_by = $userId
                                WHERE shipment_document_id = $shipmentDocumentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return true;
};

const checkShipmentProductDuplicate = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId 
                                        AND shipment_product_id != $shipmentProductId
                                        AND product_id= $productId                                        
                                        AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const updateShipmentProduct = async (value) => {
  return await sequelize.query(
    `UPDATE shipment_product
                                SET shipment_product_lot_no = $shipment_product_lot_no,
                                    product_id = $product_id,
                                    product_description = $product_description,
                                    product_qty = $product_qty,
                                    product_qty_received = 0,
                                    product_uom = $product_uom,
                                    blend_percentage = $blend_percentage,
                                    modified_by = $created_by,
                                    modified_date = now(),
                                    mpg = $mpg,
                                    glm = $glm,
                                    fabric_gsm = $fabric_gsm,
                                    fabric_width = $fabric_width,
                                    epi = $epi,
                                    ppi = $ppi,                                  
                                    gpg = $gpg,                                  
                                    gauge = $gauge,   
                                    yarn_count = $yarn_count, 
                                    diameter = $diameter, 
                                    stitch_length = $stitch_length, 
                                    course_length = $course_length,                            
                                    selected_process = $selected_process,                                  
                                    process_loss_garmenter = $process_loss_garmenter,                                  
                                    process_loss_ffm = $process_loss_ffm,                                  
                                    process_loss_gfm = $process_loss_gfm,                                  
                                    process_loss_spinner = $process_loss_spinner,                                  
                                    process_loss_flatknitting = $process_loss_flatknitting                                  
                                WHERE shipment_product_id = $shipment_product_id;`,
    {
      bind: {
        ...value,
        mpg: value.mpg || null,
        glm: value.glm || null,
        fabric_gsm: value.fabric_gsm || null,
        fabric_width: value.fabric_width || null,
        epi: value.epi || null,
        ppi: value.ppi || null,
        gpg: value.gpg || null,
        gauge: value.gauge || null,
        yarn_count: value.yarn_count || null,
        diameter: value.diameter || null,
        stitch_length: value.stitch_length || null,
        course_length: value.course_length || null,
        process_loss_garmenter: value.process_loss_garmenter || null,
        process_loss_ffm: value.process_loss_ffm || null,
        process_loss_gfm: value.process_loss_gfm || null,
        process_loss_spinner: value.process_loss_spinner || null,
        process_loss_flatknitting: value.process_loss_flatknitting || null,
      },
      type: QueryTypes.UPDATE,
    }
  );
};

const checkCompanyPulp = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*)
                                        FROM company_roles_mapping crm
                                        INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                        WHERE company_key_id = $sellerCompanykeyId AND cr.company_role_shortname = 'PF'`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const updateShipment = async (value) => {
  return await sequelize.query(
    ` UPDATE shipment
    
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
      type: QueryTypes.UPDATE,
    }
  );
};

const cancelShipment = async (value, t) => {
  await sequelize.query(
    `UPDATE shipment
                                    SET is_cancelled = 1,
                                        cancellation_date =  now(),
                                        cancellation_reason = $cancelReason,
                                        modified_by = $userId,
                                        modified_date = now()
                                    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );

  return 1;
};

const rejectShipment = async (value, t) => {
  await sequelize.query(
    `UPDATE shipment
                                        SET is_rejected = 1,
			                            rejected_date =  now(),
                                        rejected_reason = $cancelReason,		
                                        modified_by = $userId,
                                        modified_date = now()
                                    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );

  return 1;
};

const getShipmentPlacedVal = async (value, t) => {
  const res = await sequelize.query(
    `SELECT is_shipped FROM shipment WHERE shipment_id=$shipmentId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );

  if (res.length > 0) {
    return res[0].is_shipped;
  } else {
    return 0;
  }
};

const getShipmentOrderId = async (value) => {
  const res = await sequelize.query(
    `SELECT order_id FROM order_shipments WHERE shipment_id=$shipmentId and is_deleted =0 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].order_id;
  } else {
    return 0;
  }
};

const checkStockLotsCount = async (value, t) => {
  // // console.log(value)
  const res = await sequelize.query(
    `select sl.stock_lot_id from stock_lots as sl

                                            INNER JOIN shipment_product_lots as spl 
                                                ON spl.consume_stock_lot_id = sl.stock_lot_id AND spl.is_deleted=0  

                                            WHERE spl.shipment_product_id IN 
                                                (SELECT shipment_product_id FROM shipment_product
                                                    WHERE shipment_id = $shipmentId and is_deleted=0 ) group by stock_lot_id;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );

  return res;
};

const getCountFromStockTemp = async (value) => {
  const res = await sequelize.query(`select count(*)  from temp_stockcheck`, {
    bind: value,
    type: QueryTypes.SELECT,
  });
  // CAN THROW ERROR IF THE RESPONSE IS EMPTY
  return res[0].count;
};

const updateStockFirst = async (value) => {
  await sequelize.query(
    ` UPDATE stock_lots as sl1 
    SET product_consume_qty = (sl1.product_consume_qty - spl2.consume_product_qty)
    from shipment_product_lots as spl2  
                where  spl2.consume_stock_lot_id = sl1.stock_lot_id AND spl2.is_deleted=0             
                                    AND spl2.shipment_product_id IN 
                                            (SELECT shipment_product_id FROM shipment_product
                                                    WHERE shipment_id = $shipmentId);`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const getConsumeProductQty = async (value, t) => {
  const res = await sequelize.query(
    `select sum(spl4.consume_product_qty) as pqty from stock_lots as sl7
                                        INNER JOIN shipment_product_lots as spl4 
                                        ON spl4.consume_stock_lot_id = sl7.stock_lot_id AND spl4.is_deleted=0
                                        WHERE spl4.shipment_product_id IN 
                                            (SELECT shipment_product_id FROM shipment_product
                                                WHERE shipment_id = $shipmentId and is_deleted=0)`,
    {
      bind: value,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );

  if (res.length > 0) {
    return res[0].pqty;
  } else {
    return 0;
  }
};

// DAO TO CHECK WHETHER THE QUANTITY CONSUMED FOR ALL THE ATTACHED LOT IS STILL AVAILABLE IN STOCK OR NOT.
const checkSufficientStockAvailable = async (shipmentId, t) => {
  const res = await sequelize.query(
    `WITH total_consumed AS (
    SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        SUM(spl.consume_product_qty) AS total_consumed_qty
    FROM shipment_product_lots AS spl
    WHERE spl.shipment_product_id IN (
        SELECT shipment_product_id
        FROM shipment_product
        WHERE shipment_id = $shipmentId AND is_deleted = 0
    ) AND spl.is_deleted = 0
    GROUP BY spl.consume_stock_lot_id
),
stock_lots_check AS (
    SELECT 
        sl.stock_lot_id,
        sl.product_qty,
        sl.product_consume_qty,
        COALESCE(sl.product_qty - sl.product_consume_qty, 0) AS available_qty,
        tc.total_consumed_qty
    FROM stock_lots sl
    JOIN total_consumed tc ON sl.stock_lot_id = tc.stock_id
    WHERE sl.is_deleted = 0
)
SELECT 
    CASE
        WHEN EXISTS (
            SELECT 1
            FROM stock_lots_check
            WHERE available_qty < total_consumed_qty
        ) THEN 0  -- Return 0 if any stock_lot fails the condition
        ELSE 1  -- Return 1 if all stock_lots satisfy the condition
    END AS condition_satisfied;
`,
    {
      bind: { shipmentId },
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );
  return res;
};

const getProductAndLotsDataGroupByConsumedLotProductId = async (
  shipmentId,
  t
) => {
  return await sequelize.query(
    `WITH shipment_products AS (
SELECT shipment_product_id, 
  shipment_id,
	product_qty as shipped_qty,
	sp.blend_percentage,
  sp.product_uom,
  mpg,
  gpg,
  fabric_gsm,
  fabric_width,
  selected_process,
  process_loss_garmenter,
  process_loss_ffm,
  process_loss_gfm,
  process_loss_spinner,
  process_loss_flatknitting,
	p.product_type_id as shipped_product_type_id,
  p.product_classification,
  p.birla_fibre_name
        FROM shipment_product AS sp
	INNER JOIN product AS p
	  ON sp.product_id = p.product_id
        WHERE sp.shipment_id = $shipmentId AND sp.is_deleted = 0),
total_stocks_consumed AS (
SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        spl.consume_product_qty,
        p.product_type_id AS consumed_product_type_id,
        p.birla_fibre_name AS consumed_birla_fibre_name,   
        sp.shipment_id,
	sp.shipment_product_id, 
	sp.shipped_qty,
	sp.blend_percentage,
  sp.product_uom as shipped_product_uom,
  sp.mpg,
  sp.gpg,
  sp.fabric_gsm,
  sp.fabric_width,
  sp.selected_process,
  sl.product_uom,
  sl.blend_percentage as consumed_blend_percentage,
	sp.shipped_product_type_id,
  sp.product_classification,
  sp.birla_fibre_name,
  sp.process_loss_garmenter,
  sp.process_loss_ffm,
  sp.process_loss_gfm,
  sp.process_loss_spinner,
  sp.process_loss_flatknitting
      FROM shipment_product_lots AS spl
	INNER JOIN shipment_products AS sp
	  ON sp.shipment_product_id = spl.shipment_product_id
	  INNER JOIN stock_lots AS sl
	  ON sl.stock_lot_id = spl.consume_stock_lot_id
      INNER JOIN product AS p
	  ON sl.product_id = p.product_id
	where spl.is_deleted = 0
	)

SELECT sum(consume_product_qty) as total_consumed_qty, max(product_uom) as consumed_product_uom, max(shipment_id) as shipment_id, shipment_product_id, 
consumed_product_type_id, max(shipped_qty) as shipped_qty, max(blend_percentage) as blend_percentage, max(shipped_product_uom) as shipped_product_uom, max(mpg) as mpg, max(gpg) as gpg, max(fabric_gsm) as fabric_gsm, 
max(fabric_width) as fabric_width, max(selected_process) as selected_process, shipped_product_type_id, max(consumed_blend_percentage) as consumed_blend_percentage,
max(product_classification) as product_classification, max(process_loss_garmenter) as process_loss_garmenter, max(process_loss_ffm) as process_loss_ffm,
max(process_loss_gfm) as process_loss_gfm, max(process_loss_spinner) as process_loss_spinner, max(process_loss_flatknitting) as process_loss_flatknitting, 
max(birla_fibre_name) as birla_fibre_name, STRING_AGG(consumed_birla_fibre_name, ', ') AS consumed_birla_fibre_name
FROM total_stocks_consumed
group by shipment_product_id, consumed_product_type_id, shipped_product_type_id order by consumed_product_type_id desc;`,
    {
      bind: { shipmentId },
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );
};

const updateConsumedProductQuantities = async (shipmentId, t) => {
  await sequelize.query(
    `
    WITH total_consumed AS (
      SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        SUM(spl.consume_product_qty) AS total_consumed_qty
      FROM shipment_product_lots AS spl
      WHERE spl.shipment_product_id IN (
        SELECT shipment_product_id
        FROM shipment_product
        WHERE shipment_id = $shipmentId AND is_deleted = 0
      ) AND spl.is_deleted = 0
      GROUP BY spl.consume_stock_lot_id
    )
    UPDATE stock_lots
    SET product_consume_qty = product_consume_qty + total_consumed.total_consumed_qty
    FROM total_consumed
    WHERE stock_lots.stock_lot_id = total_consumed.stock_id AND stock_lots.is_deleted = 0;
    `,
    {
      bind: { shipmentId },
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const revertConsumedProductQuantities = async (shipmentId, t) => {
  await sequelize.query(
    `
    WITH total_consumed AS (
      SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        SUM(spl.consume_product_qty) AS total_consumed_qty
      FROM shipment_product_lots AS spl
      WHERE spl.shipment_product_id IN (
        SELECT shipment_product_id
        FROM shipment_product
        WHERE shipment_id = $shipmentId AND is_deleted = 0
      ) AND spl.is_deleted = 0
      GROUP BY spl.consume_stock_lot_id
    )
    UPDATE stock_lots
    SET product_consume_qty = product_consume_qty - total_consumed.total_consumed_qty
    FROM total_consumed
    WHERE stock_lots.stock_lot_id = total_consumed.stock_id AND stock_lots.is_deleted = 0;
    `,
    {
      bind: { shipmentId },
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const revertConsumedProductQuantitiesBulkUpload = async (shipmentId) => {
  await sequelize.query(
    `
    WITH total_consumed AS (
      SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        SUM(spl.consume_product_qty) AS total_consumed_qty
      FROM shipment_product_lots AS spl
      WHERE spl.shipment_product_id IN (
        SELECT shipment_product_id
        FROM shipment_product
        WHERE shipment_id = $shipmentId AND is_deleted = 0
      ) AND spl.is_deleted = 0
      GROUP BY spl.consume_stock_lot_id
    )
    UPDATE stock_lots
    SET product_consume_qty = product_consume_qty - total_consumed.total_consumed_qty
    FROM total_consumed
    WHERE stock_lots.stock_lot_id = total_consumed.stock_id AND stock_lots.is_deleted = 0;
    `,
    {
      bind: { shipmentId },
      type: QueryTypes.UPDATE,

    }
  );
};

const updateStockSecond = async (value) => {
  await sequelize.query(
    `UPDATE stock_lots as sl5
                            SET product_consume_qty = (sl5.product_consume_qty - $consumeProductQty)
                            from stock_lots as sl6
                            INNER JOIN shipment_product_lots as spl5 
                                ON spl5.consume_stock_lot_id = sl6.stock_lot_id AND spl5.is_deleted=0                               
                                 WHERE spl5.shipment_product_id IN 
                                    (SELECT shipment_product_id FROM shipment_product
                                            WHERE shipment_id = $shipmentId);`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateOrderStatus = async (value) => {
  await sequelize.query(
    `UPDATE orders
                                    SET is_fulfilled = 0,
                                        order_status = 'Placed',
                                        modified_date=now(),
                                        modified_by= $userId
                                            WHERE order_id = $shipmentOrderId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const extVendorShipmentCount = async (value) => {
  // // console.log('value',value)
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM ext_vendor_shipment
    WHERE shipment_id = $shipmentId AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const extVendorShipmentProductCount = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM ext_vendor_shipment_product
    WHERE shipment_id = $shipmentId AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const updateShipmentStatus = async (value, t) => {
  await sequelize.query(
    `UPDATE shipment
                                SET is_shipped = 1,
                                    shipment_date = now(),
                                    modified_by = $userId,
                                    modified_date = now()
                                        WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );

  return 1;
};

const updateAddStockPlace = async (value, t) => {
  await sequelize.query(
    `UPDATE stock_lots as sl
    SET product_consume_qty = (sl.product_consume_qty + spl.consume_product_qty)  
    from shipment_product_lots as spl   
    WHERE spl.consume_stock_lot_id = sl.stock_lot_id AND spl.is_deleted=0 AND spl.shipment_product_id IN 
            (SELECT shipment_product_id FROM shipment_product
                    WHERE shipment_id = $shipmentId and is_deleted=0);
                            `,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );

  return 1;
};
// STOCK DEDUCTION ISSUE
const updateAddStockPlaceSecond = async (value, t) => {
  await sequelize.query(
    `
    UPDATE stock_lots as sl
                            SET product_consume_qty = (sl.product_consume_qty + $consumeProductQty)
                            from shipment_product_lots as spl                              
                                 WHERE spl.consume_stock_lot_id = sl.stock_lot_id AND spl.is_deleted=0 AND spl.shipment_product_id IN 
                                    (SELECT shipment_product_id FROM shipment_product
                                            WHERE shipment_id = $shipmentId and is_deleted = 0);`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const getStockLotProductId = async (value) => {
  const res = await sequelize.query(
    `SELECT product_id, fibre_product_names, fibre_product_qty_per_unit, birla_fibre_names, birla_fibre_qty_per_unit FROM stock_lots 
                                            WHERE stock_lot_id = $stockLotId AND is_deleted=0 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0];
  } else {
    return 0;
  }
};

const getCountStockLotProduct = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product_lots 
                                         WHERE shipment_product_id = $shipmentProductId AND
                                         consume_stock_lot_id = $stockLotId
                                             AND consume_product_id = $stockLotProductId
                                                    AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};
const getshipmentProductLotId = async (value) => {
  const res = await sequelize.query(
    `SELECT shipment_product_lot_id FROM shipment_product_lots 
                                         WHERE shipment_product_id = $shipmentProductId AND
                                         consume_stock_lot_id = $stockLotId
                                             AND consume_product_id = $stockLotProductId
                                                    AND is_deleted = 0 limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].shipment_product_lot_id;
  } else {
    return 0;
  }
};

const updateConsumeProductQty = async (value) => {
  await sequelize.query(
    `UPDATE shipment_product_lots
                            SET consume_product_qty = $consumeProductQty,
                                fibre_product_names = $fibreProductNames,
                                fibre_product_quantities = $fibreProductQuantities,
                                birla_fibre_names = $birlaFibreNames,
                                birla_fibre_quantities = $birlaFibreQuantities
                            WHERE shipment_product_lot_id = $shipmentProductLotId`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateConsumeProductQtyCsv = async (value) => {
  await sequelize.query(
    `UPDATE shipment_product_lots
                            SET consume_product_qty = $totalQty
                            WHERE shipment_product_lot_id = $shipmentProductLotId`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateStockConsumeProductQtyCsv = async (value) => {
  await sequelize.query(
    `Update stock_lots 
    SET product_consume_qty = $stockConsumeQty
    where stock_lot_id = $stockLotId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const totalConsumeProductQtyCsv = async (value) => {
  const res = await sequelize.query(
    `SELECT sum(consume_product_qty) as total FROM shipment_product_lots 
    WHERE shipment_product_id = $shipmentProductId AND
    consume_stock_lot_id = $stockLotId
        AND consume_product_id = $stockLotProductId
               AND is_deleted = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].total;
};

const checkStockConsumeQtyCsv = async (value) => {
  const res = await sequelize.query(
    `Select product_consume_qty from stock_lots where stock_lot_id = $stockLotId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].product_consume_qty;
  } else {
    return 0;
  }
};

const checkStockProductQtyCsv = async (value) => {
  const res = await sequelize.query(
    `Select product_qty from stock_lots where stock_lot_id = $stockLotId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].product_qty;
  } else {
    return 0;
  }
};

const insertShipmentProductLots = async (value) => {
  //console.log(value);
  await sequelize.query(
    `INSERT INTO shipment_product_lots 
                                (shipment_product_lot_id,
                                shipment_product_id, 
                                consume_stock_lot_id,
                                consume_lot_number, 
                                consume_product_id, 
                                consume_product_qty, 
                                fibre_product_names,
                                fibre_product_quantities,
                                birla_fibre_names,
                                birla_fibre_quantities,
                                created_by)
                                
                            SELECT 	(select MAX(shipment_product_lot_id) from shipment_product_lots) + 1,
                            $shipmentProductId, 
                                $stockLotId,
                                lot_number, 
                                product_id, 
                                $consumeProductQty, 
                                $fibreProductNames,
                                $fibreProductQuantities,
                                $birlaFibreNames,
                                $birlaFibreQuantities,
                                $userId 
                                
                            FROM stock_lots 
                            WHERE stock_lot_id = $stockLotId 
                            AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );

  return 1;
};

const deleteExtVendorShipment = async (value) => {
  // // console.log(value)
  await sequelize.query(
    `UPDATE ext_vendor_shipment
                                SET is_deleted = 1,
                                    modified_by = $userId,
                                    modified_date = now()
                                WHERE ext_vendor_shipment_id = $extVendorShipmentId AND shipment_id = $shipmentId`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const deleteExtVendorShipmentProduct = async (value) => {
  await sequelize.query(
    `UPDATE ext_vendor_shipment_product
                            SET is_deleted = 1,
                                modified_by = $userId,
                                modified_date = now()
                            WHERE shipment_id = $shipmentId`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const deleteExtVendorShipmentProductFromExt = async (value) => {
  console.log(value);
  await sequelize.query(
    ` UPDATE ext_vendor_shipment_product
                                SET is_deleted = 1,
                                    modified_by = $userId,
                                    modified_date = now()
                                WHERE ext_vendor_shipment_product_id  = $extVendorShipmentProductId ;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const dropTempTableShipmentConsumeStockQty = async () => {
  await sequelize.query(
    `DROP TABLE IF EXISTS temp_shipment_consume_stock_qty`,
    {
      type: QueryTypes.DELETE,
    }
  );
};

const createTempTableShipmentConsumeStockQty = async (value) => {
  await sequelize.query(
    `CREATE TEMPORARY TABLE temp_shipment_consume_stock_qty 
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
      type: QueryTypes.SELECT,
    }
  );
};

const getCountShipmentConsumeStock = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM temp_shipment_consume_stock_qty tscsq
                                INNER JOIN stock_lots sl ON sl.stock_lot_id = tscsq.consume_stock_lot_id
                                    WHERE (sl.product_qty - sl.product_consume_qty) < tscsq.consume_product_qty`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getShipmentProductIdValue = async (value) => {
  // Avoid duplicate data entry by validating, if same product is already added for same shipment
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId AND product_id= $productId
                                            AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  const checkExist = res[0].count;

  if (checkExist > 0) {
    const res1 = await sequelize.query(
      `SELECT shipment_product_id FROM shipment_product 
                                                WHERE shipment_id = $shipmentId AND product_id= $productId
                                                     AND is_deleted = 0 limit 1`,
      {
        bind: value,
        type: QueryTypes.SELECT,
      }
    );

    if (res.length > 0) {
      return res[0].shipment_product_id;
    } else {
      return 0;
    }
  } else {
    return 0;
  }
};

const getShipmentProductCsvId = async (value) => {
  console.log("checked till here", value);
  // Avoid duplicate data entry by validating, if same product is already added for same shipment
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
                                        WHERE shipment_id = $shipmentId AND product_id= $productId
                                            AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  const checkExist = res[0].count;

  if (checkExist > 0) {
    const res1 = await sequelize.query(
      `SELECT shipment_product_id FROM shipment_product 
                                                WHERE shipment_id = $shipmentId AND product_id= $productId
                                                     AND is_deleted = 0 limit 1`,
      {
        bind: value,
        type: QueryTypes.SELECT,
      }
    );

    const shipmentProductId = res1[0].shipment_product_id;

    //if ($is_add == 0 || $is_add == null) {

    const res2 = await sequelize.query(
      `SELECT product_qty FROM shipment_product 
                                                        WHERE shipment_product_id = ${shipmentProductId} limit 1`,
      {
        bind: value,
        type: QueryTypes.SELECT,
      }
    );
    const requestProductQty = value.productQty;

    const totalProductQty = res2[0].product_qty;

    const finalProductQty = Number(totalProductQty) + Number(requestProductQty);

    await sequelize.query(
      `update shipment_product set product_qty = ${finalProductQty} WHERE  shipment_id = $shipmentId AND product_id= $productId AND is_deleted = 0 `,
      {
        bind: value,
        type: QueryTypes.UPDATE,
      }
    );

    return shipmentProductId;
  } else {
    return 0;
  }
};

const getShipmentLots = async (value) => {
  // console.log("value v value", value);
  const res = await sequelize.query(
    `SELECT 	spl.shipment_product_lot_id,
                                                spl.shipment_product_id,
                                                spl.consume_lot_number,
                                                spl.consume_product_id,
                                                p.product_name,
                                                p.birla_fibre_name,
                                                spl.consume_product_qty,
                                                sl.product_uom,
                                                spl.consume_stock_lot_id,
                                                sl.blend_percentage,
												                        s.invoice_number
                                                FROM shipment_product_lots spl
                                                    INNER JOIN stock_lots sl ON sl.stock_lot_id = spl.consume_stock_lot_id  
													                          INNER JOIN shipment s ON sl.shipment_id = s.shipment_id 
                                                    INNER JOIN product p ON p.product_id = sl.product_id
                                                    WHERE spl.is_deleted = 0
                                                        AND spl.shipment_product_id = $shipmentProductId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res;
  } else {
    return 0;
  }
};

const checkShipmentLotsBlank = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
                                    WHERE 	shipment_id = $shipmentId AND is_deleted=0
                                     AND ((shipment_product_lot_no = '') OR (shipment_product_lot_no is null));`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getAssetsId = async (value) => {
  const res = await sequelize.query(
    `SELECT asset_id FROM orders WHERE order_id=$orderId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].asset_id;
  } else {
    return 0;
  }
};

const getShipmentTraceByOrderId = async (value) => {
  const res = await sequelize.query(
    `SELECT shipment_id FROM shipment
                                        WHERE asset_id = $assetsId AND is_deleted=0
                                            order by created_date desc limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res[0].shipment_id) {
    return res[0].shipment_id;
  } else {
    return 0;
  }
};

const getShipmentIdByInvoiceNumber = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment
                                        WHERE 	invoice_number = $invoiceNumber AND is_deleted=0
                                        AND seller_company_key_id = $companyKeyId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  const checkExist = res[0].count;

  if (checkExist > 0) {
    const res2 = await sequelize.query(
      `SELECT shipment_id FROM shipment
                                        WHERE invoice_number = $invoiceNumber AND is_deleted=0
                                        AND seller_company_key_id = $companyKeyId limit 1`,
      {
        bind: value,
        type: QueryTypes.SELECT,
      }
    );

    if (res2.length > 0) {
      return res2[0].shipment_id;
    } else {
      return 0;
    }
  } else {
    return 0;
  }
};

const getShipmentIdByInvoiceNumberCsv = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment
                                        WHERE invoice_number = $invoiceNumber AND is_deleted= 0  and added_from = '1'
                                        AND seller_company_key_id = $companyKeyId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  console.log("check1", value);
  const checkExist = res[0].count;

  if (checkExist > 0) {
    const res2 = await sequelize.query(
      `SELECT shipment_id FROM shipment
                                        WHERE invoice_number = $invoiceNumber AND added_from = '1'
                                        AND seller_company_key_id = $companyKeyId limit 1`,
      {
        bind: value,
        type: QueryTypes.SELECT,
      }
    );
    if (res2.length > 0) {
      return res2[0].shipment_id;
    } else {
      return 0;
    }
  } else {
    return 0;
  }
};

// DAO TO GET AUDIT TRAIL DATA
const getTracerResult = async (value) => {
  const res = await sequelize.query(
    `SELECT distinct s.shipment_id AS shipment_id,
                                        s.asset_id,
                                        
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
                                        s.is_received,
                                        s.received_date,
                                        o.order_id,
                                        o.order_number,
                                        o.created_date as order_created_date,
                                        st.product_id,
                                        st.product_name,
                                        st.product_description,
                                        CAST (st.product_qty AS DOUBLE PRECISION),
                                        CAST (st.product_qty_received AS DOUBLE PRECISION),
                                        st.product_uom,
                                        trim(TO_CHAR(st.blend_percentage,'9999')) as blend_percentage,
                                        st.consume_product_name,
                                        st.consume_product_qty,
                                        st.consume_product_uom,
                                        st.fibre_product_names,
                                        st.fibre_product_qty_per_unit,
                                        st.birla_fibre_names,
                                        st.birla_fibre_qty_per_unit,
                                        s.modified_date,
                                        u.email as owner,
                                        vwc.latitude as seller_lat,
                                        vwc.longitude as seller_lng,
                                        vwc1.latitude as buyer_lat,
                                        vwc1.longitude as buyer_lng,
                                        sc.certificate,
                                        vwc.state as seller_state,
                                        vwc.city as seller_city,
                                        vwc.country as seller_country,
                                        vwc1.state as buyer_state,
                                        vwc1.city as buyer_city,
                                        vwc1.country as buyer_country
                                        
                                      

                                    FROM shipment s
                                    inner join vw_shipment_product_data st ON st.shipment_id = s.shipment_id
                                    INNER JOIN users u ON u.user_id = s.created_by
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
                                    LEFT OUTER JOIN order_shipments os on os.shipment_id = s.shipment_id AND os.is_deleted = 0	
                                    LEFT JOIN shipment_certificate sc on sc.shipment_id = s.shipment_id AND sc.is_deleted = 0				
                                    LEFT OUTER JOIN orders o on o.order_id = os.order_id
                                    where s.shipment_id IN (${value.shipmentIdVals}) and s.is_shipped = 1

                                    UNION
                                    SELECT 
                                        ext_vendor_shipment_id, asset_id,  Invoice_number, Invoice_date,
                                        shipment_transport_mode, null, seller_company_name, seller_company_type_name,
                                        buyer_company_key_id, buyer_company_name, buyer_company_type_name,
                                        null, null,null,null, shipment_date, 0, null,
                                        null, order_number, null, null,
                                        product_name,
                                        product_description,
                                        CAST (product_qty AS DOUBLE PRECISION),
                                        null,
                                        product_uom,
                                        trim(TO_CHAR(blend_percentage,'9999')) as blend_percentage,
                                        '',
                                        null,
                                        '',
                                        '',
                                        '',
                                        '',
                                        '',
                                        modified_date,
                                        null, 
                                        seller_lat,
                                        seller_lng,
                                        buyer_lat,
                                        buyer_lng,
                                        '',
                                        '',
                                        '',
                                        '',
                                        '',
                                        '',
                                        ''
                                    FROM vw_ext_shipment_product_data
                                    WHERE shipment_id IN (${value.shipmentIdVals}) 

                                    ORDER BY modified_date DESC, seller_company_type_name;`,

    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getCountConsusmeShipmentIds = async (value) => {
  const temp_restOfWorld = value.inVal.replace("'", "");
  // console.log("temp_restOfWorld", temp_restOfWorld);
  const res = await sequelize.query(
    `SELECT consume_shipment_id FROM vw_shipment_product_data
    WHERE shipment_id in (${temp_restOfWorld})`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getTracerGeoResult = async (value) => {
  const res = await sequelize.query(
    `SELECT 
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
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getViewShipmentsIds = async (value) => {
  const res = await sequelize.query(
    `SELECT  distinct s.shipment_id FROM vw_shipment_product_data vpd
                                        INNER JOIN shipment s ON s.shipment_id = vpd.shipment_id
                                        WHERE s.asset_id = $assetsId AND s.is_cancelled = 0 AND s.is_rejected = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getViewShipmentsIdsForNotCompleted = async (value) => {
  // const res = await sequelize.query(
  //   `SELECT  distinct vpd.shipment_id FROM vw_shipment_product_data vpd
  //   where vpd.shipment_id = $shipmentId;`,
  //   {
  //     bind: value,
  //     type: QueryTypes.SELECT,
  //   }
  // );

  const res = await sequelize.query(
    `select distinct sl.shipment_id,sp.product_id,sp.shipment_product_id from stock_lots sl
    INNER JOIN shipment_product_lots spl ON spl.consume_stock_lot_id = sl.stock_lot_id
    LEFT JOIN shipment_product sp ON sp.shipment_product_id = spl.shipment_product_id
    where sp.shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getCompanyTypeWithShipmentId = async (value) => {
  const res = await sequelize.query(
    `select vwc.company_type_name from vw_companies vwc
    INNER JOIN shipment s ON s.seller_company_key_id = vwc.company_key_id
    where s.shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].company_type_name;
};

const getFibreProductName = async (value) => {
  // const res = await sequelize.query(
  //   `select string_agg(p.product_name::text, ',') as product_name,string_agg(s.invoice_number::text, ',') as invoice_number from shipment_product sp
  //   INNER JOIN product p  ON p.product_id = sp.product_id
  //   INNER JOIN shipment s  ON s.shipment_id = sp.shipment_id

  //   where sp.shipment_id = $shipmentId
  // group by s.invoice_number;`,
  //   {
  //     bind: value,
  //     type: QueryTypes.SELECT,
  //   }
  // );

  const res = await sequelize.query(
    `select sp.product_id,p.product_name,s.invoice_number from shipment_product sp
    INNER JOIN product p  ON p.product_id = sp.product_id
    INNER JOIN shipment s  ON s.shipment_id = sp.shipment_id
    
    where sp.shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getProductName = async (value) => {
  const res = await sequelize.query(
    `select p.product_name from  product p    
    where p.product_id = $productId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].product_name;
};

const getAssetsIdForTrace = async (value) => {
  const res = await sequelize.query(
    `SELECT asset_id FROM shipment WHERE shipment_id=$shipmentId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].asset_id;
  } else {
    return 0;
  }
};

const checkProductLotsDuplicate = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
                                        WHERE 	shipment_id = $shipmentId AND shipment_product_lot_no = $shipmentProductLotNo 
                                        and is_deleted = 0
                                        AND ( shipment_product_id = null OR shipment_product_id != $shipmentProductId)`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const fetchShipmentUploadData = async (value) => {
  // // console.log(value)
  const res = await sequelize.query(
    `SELECT invoice_number,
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
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getBuyerCompanyId = async (value) => {
  // WILL BE IN COMPANY MODULE
  const res = await sequelize.query(
    `SELECT company_key_id FROM vw_companies WHERE company_name=$buyerName AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_key_id;
  } else {
    return 0;
  }
};

// DAO to fetch the company_key_id on behalf of buery name, by also checking over the real and dummy accounts.
const getBuyerCompanyIdEliminateDummyAccounts = async (value) => {
  // WILL BE IN COMPANY MODULE
  const res = await sequelize.query(
    `SELECT company_key_id FROM vw_companies WHERE company_name=$buyerName AND is_deleted=0 AND is_active = 1
        ${value.isDummy == 'No' ? "AND vw_companies.company_key_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_key_id;
  } else {
    return 0;
  }
};

const getBuyerCompanyBuId = async (value) => {
  // WILL BE IN BUSINESS UNIT MODULE
  console.log("bu", value);
  const res = await sequelize.query(
    `SELECT company_bu_id FROM company_bu 
    WHERE company_id=$companyId AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_bu_id;
  } else {
    return 0;
  }
};

const getSellerCompanyBuId = async (value) => {
  // WILL BE IN BUSINESS UNIT MODULE
  const res = await sequelize.query(
    `SELECT company_bu_id FROM company_bu 
    WHERE company_bu_name=$sellerUnit AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_bu_id;
  } else {
    return 0;
  }
};

const getCompanyType = async (value) => {
  // WILL BE IN COMPANY MODULE
  const res = await sequelize.query(
    `SELECT company_type_id,company_type_name FROM vw_companies 
    WHERE company_key_id =$companyKeyId AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0];
  } else {
    return 0;
  }
};

const getLinkForestId = async (value) => {
  // WILL BE IN COMPANY MODULE
  const res = await sequelize.query(
    `SELECT company_key_id FROM vw_companies 
    WHERE company_name=$linkedForest AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_key_id;
  } else {
    return 0;
  }
};

const getShipmentCountIsAdded = async (value, t) => {
  const res = await sequelize.query(
    `SELECT  COUNT(*) FROM shipment 
    WHERE LOWER(invoice_number) = LOWER($invoiceNumber) and is_deleted = 0 and is_cancelled = 0 and created_by = $userId and created_date <= NOW() - INTERVAL '1 MINUTE'`,
    {
      bind: value,
      type: QueryTypes.SELECT,
      transaction: t
    }
  );

  return res[0]?.count;
};

const getShipmentUploadDataCount = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_upload 
    WHERE invoice_number = $invoicenumber and buyer_order_number is not null;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getShipmentUploadDataCountSecond = async (value) => {
  const res = await sequelize.query(
    `SELECT  COUNT(*) FROM shipment_upload 
    WHERE buyer_order_number = $Buyerordernumber and buyer_order_number is not null`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getShipmentUploadDataCountThird = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_upload 
    WHERE invoice_number = $invoicenumber and (buyer_order_number = '' OR buyer_order_number is null)`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getShipmentUploadDataCountFour = async (value) => {
  const res = await sequelize.query(
    `SELECT  COUNT(*) INTO CheckExists4 FROM shipment_upload 
    WHERE buyer_order_number is null`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getSupplierCompanyId = async (value) => {
  console.log("test1", value);
  const res = await sequelize.query(
    `SELECT company_key_id FROM vw_companies 
    WHERE company_name=$suppliername AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_key_id;
  } else {
    return 0;
  }
};

const getReceivedShipmentId = async (value) => {
  console.log('getReceivedShipmentId', value)
  const res = await sequelize.query(
    `SELECT shipment_id FROM shipment WHERE seller_company_key_id = $suppliercompanyid 
    AND invoice_number = $receivedinvoicenumber AND is_deleted=0
    AND is_shipped=1 AND is_received=1 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].shipment_id;
  } else {
    return 0;
  }
};

const getStockLotId = async (value) => {
  console.log('getStockLotId', value)
  const res = await sequelize.query(
    `SELECT stock_lot_id, blend_percentage, fibre_product_names, fibre_product_qty_per_unit,
    birla_fibre_names,  birla_fibre_qty_per_unit , (product_qty - product_consume_qty) as available_qty,
    product_id FROM stock_lots 
    WHERE shipment_id=$receivedShipmentId 
        AND product_id = $consumeProductId 
         AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return res
  //AND company_key_id =$companyKeyId

  // if (res.length > 0) {
  //   return res[0].stock_lot_id;
  // } else {
  //   return 0;
  // }
};

const getLinkOrderId = async (value) => {
  const res = await sequelize.query(
    `SELECT * FROM orders 
    WHERE order_number = $buyerOrderNumber AND is_deleted=0
    AND supplier_company_key_id=$companyKeyId AND is_order_placed = 1 and is_cancelled = 0 and is_fulfilled = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0];
  } else {
    return 0;
  }
};

const deleteShipmentDocument = async (value) => {
  const res = await sequelize.query(
    `UPDATE shipment_document 
                                        SET is_deleted = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                    WHERE shipment_document_id = $documentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return true;
};

const deleteLinkedDocument = async (value) => {
  const res = await sequelize.query(
    `UPDATE linked_forest_document 
                                        SET is_deleted = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                    WHERE linked_forest_document_id = $documentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return true;
};

const approveShipmentDoc = async (value) => {
  const res = await sequelize.query(
    `UPDATE shipment_document 
                                        SET is_approved = 1,
                                            modified_date = now(),
                                            modified_by = $userId
                                            WHERE shipment_document_id = $documentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return true;
};

const checkIsShipmentReceived = async (value) => {
  const res = await sequelize.query(
    `SELECT is_received FROM shipment WHERE shipment_id=$shipmentId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].is_received;
};

const updateStockReturn = async (value) => {
  const res = await sequelize.query(
    `UPDATE stock_lots sl
                                            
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
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateOrderStatusReturn = async (value) => {
  const res = await sequelize.query(
    ` UPDATE orders
                                            SET is_fulfilled = 0,
                                                modified_date=now(),
                                                modified_by= $userId
                                        WHERE order_id = $shipmentOrderId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateShipmentProductLot = async (value) => {
  console.log("valuesssssssssssssssss", value)
  const res = await sequelize.query(
    ` UPDATE shipment_product_lots
                                            SET consume_product_qty = $consumeProductQty,
                                                fibre_product_names = $fibreProductNames,
                                                fibre_product_quantities = $fibreProductQuantities,
                                                birla_fibre_names = $birlaFibreNames,
                                                birla_fibre_quantities = $birlaFibreQuantities,
                                                modified_by = $userId,
                                                modified_date = now()
                                            WHERE shipment_product_lot_id = $shipmentProductLotId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const getCountShipmentCertificateByShipmentId = async (value) => {
  const res = await sequelize.query(
    ` SELECT COUNT(shipment_certificate_id) FROM shipment_certificate WHERE shipment_id = $shipmentId AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getCertificateNumber = async (value) => {
  const res = await sequelize.query(
    `SELECT certificate FROM shipment_certificate WHERE shipment_id = $shipmentId AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].certificate;
  } else {
    return 0;
  }
};

const insertCertificateNumber = async (value) => {
  const res = await sequelize.query(
    `INSERT INTO shipment_certificate (shipment_certificate_id,shipment_id, certificate)
    VALUES ((select MAX(shipment_certificate_id) from shipment_certificate) + 1, $shipmentId, $certificateNumber)`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return 1;
};

const getShipmentCreateDate = async (value) => {
  const res = await sequelize.query(
    `SELECT created_date FROM shipment WHERE shipment_id=$shipmentId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].created_date;
  } else {
    return 0;
  }
};

const extVendorUpdate = async (value) => {
  const res = await sequelize.query(
    ` UPDATE ext_vendor_shipment    
                                        SET invoice_number = $invoice_number,
                                            invoice_date = $invoice_date ,
                                            order_number = $order_number,
                                            shipment_transport_mode = $shipment_transport_mode,
                                            shipment_description = $shipment_description,
                                            seller_company_key_id = $seller_company_key_id,
                                            seller_company_type_name = $seller_company_type_name,
                                            shipment_date = $shipment_date,
                                            modified_date = $modifiedDate,
                                            modified_by = $created_by

                                        WHERE ext_vendor_shipment_id = $ext_vendor_shipment_id AND shipment_id = $shipment_id;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const extVendorProductUpdate = async (value) => {
  console.log(value);
  const res = await sequelize.query(
    ` UPDATE ext_vendor_shipment_product
                                        SET product_id = $product_id,
                                            product_description = $product_description,
                                            product_qty = $product_qty,
                                            product_uom = $product_uom,
                                            blend_percentage = $blend_percentage,
                                            modified_by = $created_by,
                                            modified_date = now()
                                            
                                        WHERE ext_vendor_shipment_product_id = $ext_vendor_shipment_product_id;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return res;
};

const getExportDocumentShipmentId = async (value) => {
  const res = await sequelize.query(
    `SELECT  er.export_rebate_id,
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
      type: QueryTypes.SELECT,
    }
  );

  return res[0];
};

const getShipmentDocument = async (value) => {
  const res = await sequelize.query(
    `SELECT  sd.shipment_document_id,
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
      type: QueryTypes.SELECT,
    }
  );
  console.log("res", res)
  return res;
};

const getStockLotIdByShipmentId = async (value) => {
  const res = await sequelize.query(
    `SELECT stock_lot_id FROM stock_lots WHERE shipment_id=$shipmentId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].stock_lot_id;
  } else {
    return 0;
  }
};

const updateShipmentRece = async (value) => {
  const res = await sequelize.query(
    `UPDATE shipment 
                                            SET 
                                                is_received = 0,
                                                received_date = NULL,
                                                modified_by = $userId,
                                                modified_date = NULL
                                            WHERE
                                                shipment_id = $shipmentId`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const updateStockLot = async (value) => {
  const res = await sequelize.query(
    `UPDATE stock_lots
                                            SET 
                                                is_deleted = 1
                                            WHERE
                                                stock_lot_id = $stockLotId
                                                    AND shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

// const getShipmentEmailUsers = async (value) => {

//     const res = await sequelize.query(`SELECT 
//         (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
//             else email
//         end) as email
//     FROM users WHERE company_key_id IN 
//         (SELECT seller_company_key_id FROM shipment WHERE shipment_id=$shipmentId) and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com')
// UNION
// SELECT 
//         (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
//             else email
//         end) as email
//     FROM users WHERE company_key_id IN 
//         (SELECT buyer_company_key_id FROM shipment WHERE shipment_id=$shipmentId) and is_deleted =0 and is_active= 1 and email not in ('labchina@marketing.com','william.xiao@adityabirla.com','jiang.fang@adityabirla.com','ravi.k.sharma@adityabirla.com','zhang.qun@adityabirla.com');`,
//         {
//             bind: value,
//             type: QueryTypes.SELECT
//         });

//     return res[0];
// }

const getShipmentEmailUsers = async (value) => {
  const res = await sequelize.query(`
        SELECT 
            (CASE WHEN notify_users_email IS NOT NULL THEN concat(email, ',', notify_users_email) 
                  ELSE email
             END) as email
        FROM users 
        WHERE company_key_id IN (
            SELECT seller_company_key_id FROM shipment WHERE shipment_id=$shipmentId
        ) 
        AND is_deleted = 0 
        AND is_active = 1 
        AND email NOT IN (
            'labchina@marketing.com', 'william.xiao@adityabirla.com', 'jiang.fang@adityabirla.com', 
            'ravi.k.sharma@adityabirla.com', 'zhang.qun@adityabirla.com'
        ) AND txn_notification = 0
        
        UNION
        
        SELECT 
            (CASE WHEN notify_users_email IS NOT NULL THEN concat(email, ',', notify_users_email) 
                  ELSE email
             END) as email
        FROM users 
        WHERE company_key_id IN (
            SELECT buyer_company_key_id FROM shipment WHERE shipment_id=$shipmentId
        ) 
        AND is_deleted = 0 
        AND is_active = 1 
        AND email NOT IN (
            'labchina@marketing.com', 'william.xiao@adityabirla.com', 'jiang.fang@adityabirla.com', 
            'ravi.k.sharma@adityabirla.com', 'zhang.qun@adityabirla.com'
        ) AND txn_notification = 0;
    `, {
    bind: value,
    type: QueryTypes.SELECT
  });

  return res;  // Return the entire array of results, not just the first item
}


const updateShipmentProductReceQty = async (value) => {
  const res = await sequelize.query(
    `UPDATE shipment_product
                                        SET product_qty_received = $product_qty_received,
                                            product_received_description = $product_description,
                                            modified_by = $created_by,
                                            modified_date = now()
                                            
                                        WHERE shipment_product_id = $shipment_product_id;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );

  return 1;
};

const countShipmentProductLots = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product_lots		
		                                    WHERE shipment_product_id IN (SELECT shipment_product_id FROM shipment_product
										    WHERE shipment_id = $shipmentId AND is_deleted=0)
			                                AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const countProductsLots = async (value) => {
  const res = await sequelize.query(
    `SELECT count(distinct shipment_product_id)   FROM                              
                shipment_product_lots spl WHERE spl.shipment_product_id IN (SELECT shipment_product_id FROM shipment_product
                    WHERE shipment_id = $shipmentId 
                AND is_deleted=0 ) AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const countShipmentProducts = async (value) => {
  const res = await sequelize.query(
    `SELECT count(distinct shipment_product_id)
                                                FROM shipment_product
                                                WHERE shipment_id = $shipmentId
                                                AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getShipmentIdByAssetsId = async (value) => {
  const res = await sequelize.query(
    `SELECT shipment_id FROM shipment
                WHERE asset_id = $assetsId AND is_shipped = 1 AND is_deleted=0 AND is_cancelled = 0 AND is_rejected = 0 order by created_date desc limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getVCompanyType = async (value) => {
  const res = await sequelize.query(
    `SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$companyKeyId AND is_deleted=0 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].company_type_shortname;
  } else {
    return 0;
  }
};

const getProductTypeId = async (value) => {
  const res = await sequelize.query(
    `SELECT product_type_id FROM product WHERE product_name = $productName AND is_deleted = 0 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].product_type_id;
  } else {
    return 0;
  }
};

const getVproductTypeId = async (value) => {
  const res = await sequelize.query(
    `SELECT product_type_id FROM product_access_map 
                                         WHERE company_type_id IN (
                                        SELECT company_role_id FROM company_roles_mapping 
                                        WHERE company_key_id=$companyKeyId
                                        ) 
                                        AND map_type='SHP' AND product_type_id = $productTypeId LIMIT 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].product_type_id;
  } else {
    return 0;
  }
};

const getProductCountByProductName = async (value) => {
  console.log("last", value);
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM product 
                                        WHERE product_name = $productName
                                         AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getProductIdByProductName = async (value) => {
  const res = await sequelize.query(

    `SELECT product_id,product_uom,product_type_id,count_value, product_classification, birla_fibre_name, blend_percentage FROM product 
       
    WHERE product_name = $productName 
    
     AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0];
  } else {
    return {};
  }
};

const getShipmentCreatedDate = async (value) => {
  const res = await sequelize.query(
    `select created_date::text AS created_date from shipment where shipment_id = $shipmentId and is_deleted = 0 limit 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    return res[0].created_date;
  } else {
    return 0;
  }
};

// NEED TO DO THESE CHANGES IN SEPARATE DAO MAYBE
const getShipmentOrderProduct = async (value) => {
  // console.log("value",value)
  const res = await sequelize.query(
    ` SELECT distinct on (sp.shipment_product_id) sp.shipment_product_id,
                sp.product_id,
				p.product_name,                
				sp.shipment_id,
				sp.shipment_product_lot_no,				
				sp.product_description,
				-- sp.product_qty,
				sp.product_qty_received,
				sp.product_uom,
				sp.blend_percentage, 
        sl.fibre_product_names,
        sl.fibre_product_qty_per_unit,
				sp.created_date,
                od.product_qty  as original_product_qty,
                sp.product_qty  as product_qty,
				od.order_id,
                s.shipment_date,
                s.invoice_number,
                STRING_AGG(sr.invoice_number::TEXT, ', ') as received_invoice_number,
                s.received_date
                
              
				--  (od.product_qty) as product_qty_requested
			 
			FROM shipment_product sp 
            INNER JOIN product p ON p.product_id = sp.product_id 
           -- LEFT JOIN order_shipments os 
					-- on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
            
           -- inner JOIN order_product od   
				-- on od.order_id = orderid AND od.is_deleted=0
               
			inner JOIN order_shipments os 
			on os.shipment_id = sp.shipment_id AND os.is_deleted = 0
            
            
			LEFT JOIN order_product od   
				on od.order_id = os.order_id AND od.is_deleted=0
                
		LEFT JOIN stock_lots sl on sl.shipment_id = sp.shipment_id and sl.product_id = sp.product_id
		LEFT JOIN shipment_product_lots spl on spl.shipment_product_id = sp.shipment_product_id and spl.is_deleted = 0
		LEFT JOIN stock_lots sl1 on sl1.stock_lot_id = spl.consume_stock_lot_id and sl1.is_deleted = 0
		LEFT JOIN shipment sr on sr.shipment_id = sl1.shipment_id and sr.is_deleted = 0
		RIGHT JOIN shipment s on s.shipment_id = sp.shipment_id and s.is_deleted = 0 and s.is_received = 1
					  
				
				WHERE sp.is_deleted = 0 and s.created_date <= $createdDate
         and sp.shipment_id in (select  CAST(STRING_AGG(shipment_id::TEXT, ', ') AS INTEGER) from order_shipments where order_id = $orderId group by shipment_id)
         GROUP BY sp.shipment_product_id, p.product_name, sl.birla_fibre_names, sl.fibre_product_qty_per_unit, sl.fibre_product_names, od.product_qty, od.order_id, s.shipment_date, s.invoice_number,s.received_date
		 ORDER BY sp.shipment_product_id DESC;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getCountShipmentProduct = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product sp
                                        INNER JOIN product p ON p.product_id = sp.product_id        
                                        JOIN order_product od   
                                        on od.product_id = sp.product_id AND od.is_deleted=0
                                        WHERE sp.is_deleted = 0
                                        AND sp.shipment_id = $shipmentId                      
                                        AND od.order_id = $shipmentOrderId
                                        GROUP BY sp.product_id limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getCountRecShipment = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM temp_rec_ship
                                        WHERE order_id = $shipmentOrderId and total = 1`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const getProductDetailsRecShipment = async (value) => {
  const res = await sequelize.query(
    `SELECT 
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
      type: QueryTypes.SELECT,
    }
  );

  return res[0];
};

const getProductDetailsWithoutRecShipment = async (value) => {
  const res = await sequelize.query(
    `SELECT 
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
      type: QueryTypes.SELECT,
    }
  );

  return res[0];
};

const getProductDetailsWithShipmentId = async (value) => {
  const res = await sequelize.query(
    `SELECT 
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
      type: QueryTypes.SELECT,
    }
  );

  return res[0];
};

const getShipmentDetailsReceivedInvoice = async (value) => {
  return await sequelize.query(
    ` 
    SELECT	sp.shipment_id,
    sp.invoice_number,
    sp.invoice_date,
    sp.shipment_transport_mode,
    sp.shipment_description,
    sp.seller_company_key_id,
    vwc.company_name as seller_company_name,
    vwc.company_type_name as seller_company_type_name,
    sp.buyer_company_key_id,
    vwc1.company_name as buyer_company_name,
    vwc1.company_type_name as buyer_company_type_name,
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
      type: QueryTypes.SELECT,
    }
  );
};

// TODO : ADD TO COMPANY MODULE
const getChildCompanyIdFromParentCompanyId = async (id) => {
  return await sequelize.query(
    `SELECT company_key_id FROM vw_companies WHERE parent_company_id= $1`,
    {
      bind: [id],
      type: QueryTypes.SELECT,
    }
  );
};

// Converted Prodcut UOM,Product Qty and Recevied Product Qty KG to Metric Ton - 22-06-25
const downloadIncomingShipments = async (
  buyerCompanyId,
  searchText,
  fromDate,
  toDate,
  birlaProduct,
  blendPercent
) => { //console.log("mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm00000000000000",buyerCompanyId,birlaProduct,blendPercent)
  return await sequelize.query(
    `SELECT 	shipment.shipment_id,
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
                                            WHEN is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Cancelled'
                                            WHEN is_shipped = 1 AND is_received = 1 THEN 'Received'					
                                            WHEN is_shipped = 1 and shipment.is_cancelled = 0 AND shipment.is_rejected = 0 THEN 'Shipped'
                                            WHEN is_received = 1 THEN 'Received'
                                            WHEN shipment.is_rejected = 1 THEN 'Rejected'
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
                                    p.birla_fibre_name,
                                    p.product_classification,
                                    p.count_value,
                                    sp.product_description,
                                   -- sp.product_qty,
                                   -- sp.product_uom,
                                    CASE       
                                    when sp.product_uom = 'kg' then (sp.product_qty)/1000   
                                    ELSE sp.product_qty
                                      END AS product_qty,
                              
                                    CASE       
                                    when sp.product_uom = 'kg' then 'Metric Ton'   
                                    ELSE sp.product_uom
                                      END AS product_uom,
                                   
                                    sp.blend_percentage,
                                    CASE       
                                    when sp.product_uom = 'kg' and sp.product_qty_received > 0  then (sp.product_qty_received)/1000   
                                    ELSE sp.product_qty_received
                                      END AS product_qty_received,
                                   -- sp.product_qty_received,
                                    sp.product_received_description,
                                    sl.fibre_product_names,
                                    sl.birla_fibre_names,
                                    sl.birla_fibre_qty_per_unit,
                                    sl.fibre_product_qty_per_unit, 
                                    shipment.linked_forest_key_id,
                                    (select company_name from vw_companies where company_key_id=shipment.linked_forest_key_id) as linked_forest_name                 
                                FROM shipment     
                                LEFT JOIN shipment_product sp ON sp.shipment_id = shipment.shipment_id AND sp.is_deleted=0
                                INNER JOIN product p ON p.product_id = sp.product_id
                                LEFT JOIN shipment_certificate sc on sc.shipment_id = shipment.shipment_id AND sp.is_deleted=0
                                INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.seller_company_key_id
                                INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.buyer_company_key_id
                                LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id     
                                LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id
                                LEFT JOIN orders o ON o.order_id = os.order_id
                                LEFT JOIN stock_lots sl ON sl.shipment_id = shipment.shipment_id AND sl.product_id = sp.product_id
                                
                                WHERE 
                                    buyer_company_key_id = ANY($1::int[])
                                    AND shipment.is_deleted = 0  AND os.is_deleted=0
                                    AND (is_shipped = 1 )
                                    AND (	$2::varchar is null 
                                            OR vwc.company_name ilike concat('%', $2::varchar, '%')
                                            OR vwc1.company_name ilike concat('%', $2::varchar, '%')
                                            OR invoice_number ilike concat('%', $2::varchar, '%')
                                            OR o.order_number ilike concat('%', $2::varchar, '%')  
                                            OR p.product_name ilike concat('%', $2::varchar, '%')               
                                        )

                                        AND ( $5 :: VARCHAR = '' OR  $5 :: VARCHAR IS NULL
                                         OR p.birla_fibre_name ILIKE  concat('%', $5::varchar, '%'))

                                        AND (CAST($6 AS INTEGER) = 0 OR sp.blend_percentage = CAST($6 AS INTEGER))

                                        AND ( 
                                            $3::varchar is null
                                             OR (
                                                --shipment.shipment_date >= CAST($3::varchar AS DATE)  
                                                        --AND shipment.shipment_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
                                                shipment.invoice_date >= CAST($3::varchar AS DATE)  
                                                        AND shipment.invoice_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
                                                ) 
                                             )

                                             
                                
                                ORDER BY shipment.created_date DESC ;`,
    {
      bind: [buyerCompanyId, searchText, fromDate, toDate, birlaProduct, blendPercent],
      type: QueryTypes.SELECT,
    }
  );
};

// Converted Prodcut UOM,Product Qty and Recevied Product Qty KG to Metric Ton - 22-06-25
const downloadOutgoingShipments = async (
  sellerCompanyId,
  searchText,
  fromDate,
  toDate,
  birlaProduct,
  blendPercent
) => {   //console.log('outgoingDownload',sellerCompanyId)
  return await sequelize.query(
    `SELECT 	shipment.shipment_id,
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
                                                   
                                                WHEN shipment.is_shipped = 1 AND shipment.is_cancelled = 1 THEN 'Cancelled'
                                                WHEN shipment.is_shipped = 1 AND shipment.is_rejected = 1 THEN 'Rejected'
                                                WHEN shipment.is_shipped = 1 AND shipment.is_received = 1 THEN 'Received'
                                                WHEN shipment.is_shipped = 1 THEN 'Shipped'
                                                WHEN shipment.is_received = 1 THEN 'Received'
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
                                            sc.certificate,
                                            sp.shipment_product_lot_no,
                                            p.product_name,
                                            p.birla_fibre_name,
                                            p.product_classification,
                                            p.count_value,
                                            sp.product_description,
                                           -- sp.product_qty,
                                           -- sp.product_uom,
                                            CASE       
                                    when sp.product_uom = 'kg' then (sp.product_qty)/1000   
                                    ELSE sp.product_qty
                                      END AS product_qty,
                              
                                    CASE       
                                    when sp.product_uom = 'kg' then 'Metric Ton'   
                                    ELSE sp.product_uom
                                      END AS product_uom,
                                   
                                    sp.blend_percentage,
                                    CASE       
                                    when sp.product_uom = 'kg' and sp.product_qty_received > 0  then (sp.product_qty_received)/1000   
                                    ELSE sp.product_qty_received
                                      END AS product_qty_received,
                                           -- sp.product_qty_received,
                                            sp.product_received_description,
                                            sp.process_loss_garmenter,
                                            sp.process_loss_ffm,
                                            sp.process_loss_gfm,
                                            sp.process_loss_spinner,
                                            sp.process_loss_flatknitting,
                                            s.invoice_number as r_invoice_number,
                                           -- sl.product_uom as consume_product_uom,
                                           -- spl.consume_product_qty,
                                           CASE       
                                           when sl.product_uom = 'kg' and spl.consume_product_qty > 0 then (spl.consume_product_qty)/1000   
                                           ELSE spl.consume_product_qty
                                             END AS consume_product_qty,
                                     
                                           CASE       
                                           when sl.product_uom = 'kg' then 'Metric Ton'   
                                           ELSE sl.product_uom
                                             END AS consume_product_uom,
                                            p2.product_name as temp_wrap_weft_consume,
                                            c.company_name as supplier_company_key_id,
                                            sp.glm,
                                            sp.mpg,
                                            sp.fabric_gsm,
                                            sp.fabric_width,
                                            sp.epi,
                                            sp.ppi,
                                            sp.gpg,
                                            sp.gauge,
                                            sp.yarn_count,
                                            sp.diameter,
                                            sp.stitch_length,
                                            sp.course_length
                                            
                                    FROM shipment

                                    LEFT JOIN shipment_product sp ON sp.shipment_id = shipment.shipment_id and sp.is_deleted = 0
                                    LEFT JOIN product p ON p.product_id = sp.product_id
                                    LEFT JOIN shipment_certificate sc on sc.shipment_id = shipment.shipment_id 
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.buyer_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.seller_company_key_id
                                    LEFT join shipment_product_lots spl ON sp.shipment_product_id = spl.shipment_product_id 
                                    LEFT join stock_lots sl ON sl.stock_lot_id= spl.consume_stock_lot_id
                                    LEFT join product p2 ON sl.product_id= p2.product_id
                                    LEFT join shipment s ON sl.shipment_id= s.shipment_id
                                    LEFT join company c on c.company_id = sl.supplier_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
                                    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id AND os.is_deleted=0
                                    LEFT JOIN orders o ON o.order_id = os.order_id 
                                    
                                    WHERE 
                                    shipment.seller_company_key_id = ANY($1::int[])
                                        AND shipment.is_deleted = 0 AND sp.is_deleted = 0
                                    
                                        AND (	$2::varchar is null 
                                                OR vwc.company_name ilike concat('%', $2::varchar, '%')
                                                OR vwc1.company_name ilike concat('%', $2::varchar, '%')
                                                OR shipment.invoice_number ilike concat('%', $2::varchar, '%')
                                                OR o.order_number ilike concat('%', $2::varchar, '%')  
                                                OR p.product_name ilike concat('%', $2::varchar, '%') 

                                            )	
                                            AND ( 
                                                $3::varchar is null
                                                 OR (
                                                    --shipment.shipment_date >= CAST($3::varchar AS DATE)  
                                                            --AND shipment.shipment_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
                                                            shipment.invoice_date >= CAST($3::varchar AS DATE)  
                                                            AND shipment.invoice_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
                                                    ) 
                                                 )
                                                  AND ( $5 :: VARCHAR = '' OR  $5 :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $5::varchar, '%'))

             AND (CAST($6 AS INTEGER) = 0 OR sp.blend_percentage = CAST($6 AS INTEGER))
                                    ORDER BY shipment.created_date DESC ;`,
    {
      bind: [sellerCompanyId, searchText, fromDate, toDate, birlaProduct, blendPercent],
      type: QueryTypes.SELECT,
    }
  );
};

const getIncomingShipments = async (
  buyerCompanyId,
  searchText,
  fromDate,
  toDate,
  pageSize,
  recordStartCount,
  status,
  birlaProduct,
  blendPercent
) => {
  return await sequelize.query(
    `SELECT Distinct shipment.shipment_id,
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
        shipment.cancellation_reason,
        shipment.created_date,
        shipment.is_rejected,
        shipment.rejected_date,
        shipment.rejected_reason,
        shipment.is_read
        
	FROM shipment

	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.seller_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.buyer_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id     
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id and os.is_deleted = 0
    LEFT JOIN orders o ON o.order_id = os.order_id and o.is_deleted = 0 and o.is_cancelled = 0

    LEFT JOIN shipment_product sp on sp.shipment_id = shipment.shipment_id and sp.is_deleted = 0
    LEFT JOIN product p on p.product_id = sp.product_id
	
    WHERE 
		buyer_company_key_id = ANY($1::int[])
		AND shipment.is_deleted = 0 AND os.is_deleted=0
		AND (is_shipped = 1 )
		AND (	$2::varchar is null 
				OR vwc.company_name ILIKE concat('%', $2::varchar, '%')
        OR vwc1.company_name ILIKE concat('%', $2::varchar, '%')
                OR invoice_number ILIKE concat('%', $2::varchar, '%')
                OR o.order_number ILIKE concat('%', $2::varchar, '%')
                 OR p.product_name ILIKE CONCAT('%',$2::varchar, '%')                
			)
            AND (
				$3::DATE is null
                OR (
						--shipment_date >= CAST($3::DATE AS DATE)  
						--AND shipment_date < DATE_ADD(CAST($4::DATE AS DATE), INTERVAL '1 DAY')
            invoice_date >= CAST($3::DATE AS DATE)  
						AND invoice_date < DATE_ADD(CAST($4::DATE AS DATE), INTERVAL '1 DAY')
					)				
			)
             AND (	$7::varchar is null 			
               
                OR $7::varchar = 'Cancelled' AND shipment.is_cancelled = 1  
                OR $7::varchar = 'Rejected' AND shipment.is_rejected = 1 
                OR $7::varchar = 'Received' AND shipment.is_received = 1 
                OR $7::varchar = 'Shipped' AND shipment.is_shipped = 1 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0
                OR $7::varchar = 'Open' AND shipment.is_shipped = 0 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0 -- Shivani                           
			)

      AND ( $8 :: VARCHAR = '' OR  $8 :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $8::varchar, '%'))

             AND (CAST($9 AS INTEGER) = 0 OR sp.blend_percentage = CAST($9 AS INTEGER))
	ORDER BY shipment.shipment_id DESC
    LIMIT $5 OFFSET $6 `,
    {
      bind: [
        buyerCompanyId,
        searchText,
        fromDate,
        toDate,
        pageSize,
        recordStartCount,
        status,
        birlaProduct,
        blendPercent
      ],
      type: QueryTypes.SELECT,
    }
  );
};

const getOutgoingShipments = async (
  buyerCompanyIds,
  searchText,
  fromDate,
  toDate,
  pageSize,
  recordStartCount,
  status,
  birlaProduct,
  blendPercent
) => {
  console.log('outgoing', buyerCompanyIds, birlaProduct, blendPercent)
  return await sequelize.query(
    `SELECT 
    	Distinct shipment.shipment_id,
			shipment.invoice_number,
			shipment.invoice_date,
			shipment.shipment_transport_mode,			
			vwc.company_name as buyer_company_name,
            shipment.seller_company_key_id,
            vwc1.company_name as seller_company_name,
			vwc1.parent_company_id as seller_parent_company_id,
			pc.company_name as seller_parent_company_name,
			o.order_number as linked_PO,
      o.order_id,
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
            shipment.cancellation_reason,
			shipment.created_date,
            shipment.cancellation_reason,
            shipment.is_rejected,
			shipment.rejected_date,
			shipment.rejected_reason
			
	FROM shipment

	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.buyer_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.seller_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id AND os.is_deleted=0
    LEFT JOIN orders o ON o.order_id = os.order_id

     LEFT JOIN shipment_product sp on sp.shipment_id = shipment.shipment_id
    LEFT JOIN product p on p.product_id = sp.product_id
    
	
    WHERE 
        seller_company_key_id = ANY($1::int[])
		AND shipment.is_deleted = 0 
    
		AND (	$2::varchar is null 
				OR vwc.company_name ILIKE concat('%', $2::varchar, '%')
        OR vwc1.company_name ILIKE concat('%', $2::varchar, '%')
                OR invoice_number ILIKE concat('%', $2::varchar, '%')
                OR o.order_number ILIKE concat('%', $2::varchar, '%')
                OR p.product_name ILIKE CONCAT('%',$2::varchar, '%')                
			)
		AND ( 
			$3::varchar is null
			 OR (
					--shipment_date >= CAST($3::varchar AS DATE)  
						--AND shipment_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
            invoice_date >= CAST($3::varchar AS DATE)  
						AND invoice_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
				) 
			 )
              AND (	$7::varchar is null 			
               
                OR $7::varchar = 'Cancelled' AND shipment.is_cancelled = 1  
                OR $7::varchar = 'Rejected' AND shipment.is_rejected = 1 
                OR $7::varchar = 'Received' AND shipment.is_received = 1 
                OR $7::varchar = 'Shipped' AND shipment.is_shipped = 1 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0 
                OR $7::varchar = 'Open' AND shipment.is_shipped = 0 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0                      
			)

        AND ( $8 :: VARCHAR = '' OR  $8 :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $8::varchar, '%'))

             AND (CAST($9 AS INTEGER) = 0 OR sp.blend_percentage = CAST($9 AS INTEGER))

            ORDER BY shipment.shipment_id DESC
	 LIMIT $5 OFFSET $6 `,
    {
      bind: [
        buyerCompanyIds,
        searchText,
        fromDate,
        toDate,
        pageSize,
        recordStartCount,
        status,
        birlaProduct,
        blendPercent,
      ],
      type: QueryTypes.SELECT,
    }
  );
};

const getTotalOutgoingShipmentsCount = async (
  buyerCompanyIds,
  searchText,
  fromDate,
  toDate,
  status,
  birlaProduct,
  blendPercent
) => {
  const count = await sequelize.query(
    `SELECT 
			COUNT (distinct shipment.shipment_id)
	FROM shipment

	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.buyer_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.seller_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id AND os.is_deleted=0
    LEFT JOIN orders o ON o.order_id = os.order_id

    LEFT JOIN shipment_product sp on sp.shipment_id = shipment.shipment_id
    LEFT JOIN product p on p.product_id = sp.product_id

	
    WHERE 
        seller_company_key_id = ANY($1::int[])
		AND shipment.is_deleted = 0 
    
		AND (	$2::varchar is null 
				OR vwc.company_name ILIKE concat('%', $2::varchar, '%')
        OR vwc1.company_name ILIKE concat('%', $2::varchar, '%')
                OR invoice_number ILIKE concat('%', $2::varchar, '%')
                OR o.order_number ILIKE concat('%', $2::varchar, '%')
                 OR p.product_name ILIKE CONCAT('%',$2::varchar, '%')                
			)
		AND (
			$3::varchar is null
			 OR (
					--shipment_date >= CAST($3::varchar AS DATE)  
						--AND shipment_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
            invoice_date >= CAST($3::varchar AS DATE)  
						AND invoice_date < DATE_ADD(CAST($4::varchar AS DATE), INTERVAL '1 DAY')
				) 
			 )
              AND (	$5::varchar is null 			
               
                OR $5::varchar = 'Cancelled' AND shipment.is_cancelled = 1  
                OR $5::varchar = 'Rejected' AND shipment.is_rejected = 1 
                OR $5::varchar = 'Received' AND shipment.is_received = 1 
                OR $5::varchar = 'Shipped' AND shipment.is_shipped = 1 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0 -- Shivani                           
                OR $5::varchar = 'Open' AND shipment.is_shipped = 0 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0 -- Shivani                           
			)
      AND ( $6 :: VARCHAR = '' OR  $6 :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $6::varchar, '%'))    
            
         AND (CAST($7 AS INTEGER) = 0 OR sp.blend_percentage = CAST($7 AS INTEGER))
      `,
    {
      bind: [buyerCompanyIds, searchText, fromDate, toDate, status, birlaProduct, blendPercent],
      type: QueryTypes.SELECT,
    }
  );

  return count.length > 0 ? count[0].count : 0;
};

const getTotalIncomingShipmentsCount = async (
  buyerCompanyId,
  searchText,
  fromDate,
  toDate,
  status,
  birlaProduct,
  blendPercent
) => {
  const count = await sequelize.query(
    `SELECT 
				COUNT (distinct shipment.shipment_id)
	FROM shipment
	INNER JOIN vw_companies vwc ON vwc.company_key_id = shipment.seller_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = shipment.buyer_company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   
    LEFT JOIN order_shipments os ON os.shipment_id = shipment.shipment_id 
    LEFT JOIN orders o ON o.order_id = os.order_id

    LEFT JOIN shipment_product sp on sp.shipment_id = shipment.shipment_id and sp.is_deleted = 0
    LEFT JOIN product p on p.product_id = sp.product_id
	
    WHERE 
        buyer_company_key_id = ANY($1::int[])
		AND shipment.is_deleted = 0 AND os.is_deleted=0
        AND (is_shipped = 1 )
		AND (	$2::varchar is null 
				OR vwc.company_name ILIKE concat('%', $2::varchar, '%')
        OR vwc1.company_name ILIKE concat('%', $2::varchar, '%')
                OR invoice_number ILIKE concat('%', $2::varchar, '%')
                OR o.order_number ILIKE concat('%', $2::varchar, '%') 
                 OR p.product_name ILIKE CONCAT('%',$2::varchar, '%')               
			)
            AND (
				$3::DATE is null
                OR (
						--shipment_date >= CAST($3::DATE AS DATE)  
						--AND shipment_date < DATE_ADD(CAST($4::DATE AS DATE), INTERVAL '1 DAY')
            invoice_date >= CAST($3::DATE AS DATE)  
						AND invoice_date < DATE_ADD(CAST($4::DATE AS DATE), INTERVAL '1 DAY')
					)				
			)
             AND (	$5::varchar is null 			
               
                OR $5::varchar = 'Cancelled' AND shipment.is_cancelled = 1  
                OR $5::varchar = 'Rejected' AND shipment.is_rejected = 1 
                OR $5::varchar = 'Received' AND shipment.is_received = 1 
                OR $5::varchar = 'Shipped' AND shipment.is_shipped = 1 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0                          
                OR $5::varchar = 'Open' AND shipment.is_shipped = 0 AND shipment.is_received = 0 AND shipment.is_cancelled = 0 AND shipment.is_rejected = 0                          
			)
      AND ( $6 :: VARCHAR = '' OR  $6 :: VARCHAR IS NULL
            OR p.birla_fibre_name ILIKE  concat('%', $6::varchar, '%'))    
            
         AND (CAST($7 AS INTEGER) = 0 OR sp.blend_percentage = CAST($7 AS INTEGER))
      `,
    {
      bind: [buyerCompanyId, searchText, fromDate, toDate, status, birlaProduct, blendPercent],
      type: QueryTypes.SELECT,
    }
  );

  return count.length > 0 ? count[0].count : 0;
};

const deleteShipmentProductLotsByProductLotId = async (results) => {
  return await sequelize.query(
    `UPDATE shipment_product_lots
			SET is_deleted = 1,
				modified_by = $userId,
                modified_date = now(),
                
                deleted_date =  now(),
                deleted_by  = $userId
            WHERE shipment_product_lot_id = $shipmentProductLotId;`,
    {
      bind: results,
      type: QueryTypes.UPDATE,
    }
  );
};

const getShipmentProductIdFromShipmentProductLotId = async (
  shipmentProductLotId
) => {
  return await sequelize.query(
    `SELECT shipment_product_id FROM shipment_product_lots WHERE shipment_product_lot_id = $1 and is_deleted  = 0`,
    {
      bind: [shipmentProductLotId],
      type: QueryTypes.SELECT,
    }
  );
};

const getReceivedStatusAndShippedStatusFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $1 and is_deleted  = 0`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const getPreviousModifiedDateFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT modified_date FROM shipment WHERE shipment_id=$1`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const checkIfShipmentOrderExists = async (shipmentId) => {
  return await sequelize.query(
    `SELECT COUNT(*) FROM order_shipments 
		WHERE shipment_id =$1 AND is_deleted=0;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const updateShipmentReceivedStatus = async (id, userId, t) => {
  return await sequelize.query(
    `UPDATE shipment
		SET is_received = 1,
			received_date = now(),
            modified_by = $2,
            modified_date = now()
		WHERE shipment_id = $1;`,
    {
      bind: [id, userId],
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId = async (
  shipmentId
) => {
  return await sequelize.query(
    `SELECT buyer_company_key_id,seller_company_key_id FROM shipment WHERE 
                                    shipment_id = $1 limit 1`,
    {
      type: QueryTypes.SELECT,
      bind: [shipmentId],
    }
  );
};

// TODO : ADD THIS DAO TO COMPANY MODULE
const getCompanyTypeFromCompanyId = async (companyId) => {
  return await sequelize.query(
    `SELECT company_type_id FROM company_type_map 
									WHERE company_key_id=$1 limit 1`,
    {
      type: QueryTypes.SELECT,
      bind: [companyId],
    }
  );
};

// TODO : ADD THIS DAO TO COMPANY MODULE
const getCompanyTypeShortNameFromCompanyId = async (companyId) => {
  return await sequelize.query(
    `SELECT company_type_shortname FROM vw_companies WHERE company_key_id=$1;`,
    {
      bind: [companyId],
      type: QueryTypes.SELECT,
    }
  );
};

// TODO : ADD THIS DAO TO COMPANY MODULE
const getPulpConversionFactorFromCompanyId = async (companyId) => {
  return await sequelize.query(
    `SELECT conversion_factor FROM pulp_conversion_factor where company_key_id = $1 `,
    {
      bind: [companyId],
      type: QueryTypes.SELECT,
    }
  );
};

const updateShipmentLinkedStatus = async (id, status, assetId, t) => {
  return await sequelize.query(
    `UPDATE shipment 
			 SET is_linked =$2, 
				asset_id = $3
        WHERE shipment_id =$1;`,
    {
      bind: [id, status, assetId],
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

// TODO MOVE THIS DAO FUNCTION TO THE ORDER MODULE
const updateOrderStatusToPartiallyFulfilledFromShipmentId = async (
  id,
  userId,
  t
) => {
  return await sequelize.query(
    `UPDATE orders
                                SET
                                    is_fulfilled_enabled = 1,
                                    order_status = 'Partially Fulfilled',
                                    modified_date = NOW(),
                                    modified_by = $2
                                FROM
                                    order_shipments
                                WHERE
                                    orders.order_id = order_shipments.order_id
                                    AND order_shipments.shipment_id = $1;;`,
    {
      bind: [id, userId],
      type: QueryTypes.UPDATE,
      transaction: t
    }
  );
};

const getOrderIdFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT order_id FROM order_shipments WHERE shipment_id = $1 and is_deleted = 0`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const updateShipmentProductOrderIdFromShipmentId = async (
  shipmentId,
  orderId,
  t
) => {
  return await sequelize.query(
    `UPDATE shipment_product
				SET    order_id = $2						
				WHERE   shipment_id=$1`,
    {
      type: QueryTypes.UPDATE,
      bind: [shipmentId, orderId],
      transaction: t,
    }
  );
};

const insertStockLotDataFromShipmentProductTableByShipmentId = async (
  stockLotsId,
  shipment_product_lot_no,
  shipment_id,
  product_id,
  product_qty_received,
  product_uom,
  blend_percentage,
  buyer_company_key_id,
  seller_company_key_id,
  userId,
  fibreProductNames,
  fibreProductQuantitiesPerUnit,
  birlaFibreNames,
  birlaFibreQuantitiesPerUnit,
  t
) => {
  console.log(" stockQty,", product_qty_received);
  console.log(" fibreProductNames, fibreProductQuantitiesPerUnit,", fibreProductNames, fibreProductQuantitiesPerUnit);
  return await sequelize.query(
    `INSERT INTO stock_lots (stock_lot_id, lot_number, shipment_id, 
							product_id, product_qty, product_consume_qty, product_uom, blend_percentage,
							company_key_id, supplier_company_key_id, created_date, created_by, 
              fibre_product_names, fibre_product_qty_per_unit, birla_fibre_names, birla_fibre_qty_per_unit) VALUES
                            ($1, $2, $3, $4, $5, 0, $6, $7, $8, $9, now(), $10, $11, $12, $13, $14
                            )
                            `,
    {
      bind: [
        stockLotsId,
        shipment_product_lot_no,
        shipment_id,
        product_id,
        product_qty_received,
        product_uom,
        blend_percentage,
        buyer_company_key_id,
        seller_company_key_id,
        userId,
        fibreProductNames,
        fibreProductQuantitiesPerUnit,
        birlaFibreNames,
        birlaFibreQuantitiesPerUnit,
      ],
      type: QueryTypes.INSERT,
      transaction: t,
    }
  );
};

// TODO MOVE TO ORDER
const getSumOfProductQuantityFromOrderProductByOrderId = async (orderId) => {
  return await sequelize.query(
    `SELECT SUM(product_qty) as product_qty  , product_id FROM order_product WHERE order_id = $1  and is_deleted = 0  group by product_id order by product_id asc;`,
    {
      bind: [orderId],
      type: QueryTypes.SELECT,
    }
  );
};

const getSumOfProductQuantityFromOrderProductByShipmentId = async (
  shipmentId
) => {
  return await sequelize.query(
    `SELECT product_id ,shipment_product_id, product_qty, SUM(product_qty_received) as product_qty_received  FROM shipment_product WHERE shipment_id = $1 and is_deleted = 0 group by product_id,product_qty,shipment_product_id order by product_id asc;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

// TODO : MOVE TO PRODUCT MODULE
// CHANGED THE LOGIC TO GET THE PRODUCTS BASIS INTERSECTION OF BUYER PERMISSIBLE ORDER PRODUCTS AND SELLER PERMISSIBLE SHIPMENT PRODUCT - (REMOVED THE UNION BASIS COMPANY KEY ID, NEED TO CHECK ONCE).
const getShipmentProducts = async (value) => {
  return await sequelize.query(
    `WITH buyer_roles AS (
          SELECT company_role_id
          FROM company_roles_mapping
          WHERE company_key_id = $buyerCompanyKeyId AND is_deleted = 0
      ),
      seller_roles AS (
          SELECT company_role_id
          FROM company_roles_mapping
          WHERE company_key_id = $sellerCompanyKeyId AND is_deleted = 0
      )
    SELECT DISTINCT * from product
                                    WHERE product_type_id IN (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$sellerCompanyKeyId AND is_deleted = 0
                                                                    ) 
                                                                    AND map_type='SHP' AND is_deleted = 0
                                                            )
                                            AND is_deleted=0
      INTERSECT
      SELECT DISTINCT * from product
                                    WHERE product_type_id IN (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$buyerCompanyKeyId AND is_deleted = 0
                                                                    ) 
                                                                    AND map_type='ORP' AND is_deleted = 0
                                                            )
                                            AND is_deleted=0
      -- Business rule: if buyer is not Brand/ Buying House and seller missing any component GM, FFM, GFM in case of IP and not a BH → exclude Flatknit
                AND (
                        (
                            EXISTS (SELECT 1 FROM buyer_roles WHERE company_role_id IN (6, 8))
                            AND (
                                (SELECT COUNT(DISTINCT company_role_id)
                                FROM seller_roles
                                WHERE company_role_id IN (3, 4, 5)) = 3
                                OR EXISTS (SELECT 1 FROM seller_roles WHERE company_role_id = 8)
                            )
                        )
                        OR product_classification <> 'Flatknit'
                    )
                ORDER BY product_name`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};

const getSumOfProductQuantityFromShipmentProductByOrderId = async (orderId) => {
  return await sequelize.query(
    `SELECT SUM(product_qty_received) FROM shipment_product WHERE order_id=$1 AND is_deleted = 0`,
    {
      bind: [orderId],
      type: QueryTypes.SELECT,
    }
  );
};

const updateOrderStatusToFulfilledFromOrderId = async (orderId, t) => {
  return await sequelize.query(
    `UPDATE orders
				SET is_fulfilled = 1,
				order_status = 'Fulfilled',
                fulfilled_date=now()
				WHERE
						order_id =$1`,
    {
      bind: [orderId],
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const getSumProductQuantity = async (orderId) => {
  return await sequelize.query(
    `select sp.product_id, sp.order_id, 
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
      type: QueryTypes.SELECT,
    }
  );
};

const getExternalVendorShipmentFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT ext_vendor_shipment_id,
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
                            WHERE shipment_id = $1 AND evs.is_deleted=0;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};
//"ext_vendor_shipment_product_id", "ext_vendor_shipment_product"
const getNextIdToInsertExternal = async (result) => {
  const id = await sequelize.query(
    `SELECT MAX(ext_vendor_shipment_product_id) from ext_vendor_shipment_product;`,
    {
      bind: result,
      type: QueryTypes.SELECT,
    }
  );
  return id[0].max + 1;
};
const addExternalShipmentProduct = async (results) => {
  console.log(results);
  return await sequelize.query(
    `INSERT INTO ext_vendor_shipment_product
                                    (ext_vendor_shipment_product_id,ext_vendor_shipment_id, shipment_id, blend_percentage,
                                    product_id, product_description, product_qty, product_uom, created_by)
                                    VALUES ($ext_vendor_shipment_product_id,$ext_vendor_shipment_id, $shipment_id, $blend_percentage,
                                            $product_id, $product_description, $product_qty, $product_uom, $created_by);`,
    {
      bind: results,
      type: QueryTypes.INSERT,
    }
  );
};

const getProductQuantityFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT product_qty from shipment_product where shipment_id = $1 and is_deleted =0`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const getAssetIdFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT asset_id FROM shipment where shipment_id =$1`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const addShipmentProductFromForestProductMapping = async (
  shipmentId,
  userId,
  generatedShipmentId,
  forestProductQty,
  stockLotId,
  buyerCompanykeyId,
  sellerCompanyKeyId,
  shipmentProductId,
  generatedShipmentProductId,
  shipmentProductLotId,
  t
) => {

  // Inserting the forest product in shipment_product table.
  await sequelize.query(
    `INSERT INTO shipment_product (
    shipment_product_id, shipment_id, product_id, product_qty, 
    product_qty_received, product_uom, blend_percentage,
    is_deleted, created_date, created_by)
SELECT 
    $6, $3, fpm.product_id, $4,
    $4,'odmt', sp.blend_percentage, 0, now(), $2
FROM 
    forest_product_mapping fpm 
    INNER JOIN shipment_product sp 
    ON sp.shipment_product_id = $5
WHERE 
    fpm.forest_company_key_id = (SELECT linked_forest_key_id FROM shipment WHERE shipment_id = $1)
    AND sp.is_deleted = 0 
    AND fpm.is_deleted = 0;
`,
    {
      bind: [shipmentId, userId, generatedShipmentId, forestProductQty, shipmentProductId, generatedShipmentProductId],
      transaction: t,
    }
  );
  // Inserting the above forest product in stock table.
  await sequelize.query(
    `INSERT INTO stock_lots (stock_lot_id, shipment_id, product_id, product_qty, product_consume_qty, 
     product_uom, blend_percentage, company_key_id, supplier_company_key_id, created_date, created_by) 
     SELECT 
            $5, 
            $3,  
            fpm.product_id,
            $4,
            $4,
            'odmt', sp.blend_percentage,
            $6, $7, now(), $2            
    FROM 
    forest_product_mapping fpm 
    INNER JOIN shipment_product sp 
    ON sp.shipment_product_id = $8
WHERE 
    fpm.forest_company_key_id = (SELECT linked_forest_key_id FROM shipment WHERE shipment_id = $1)
    AND sp.is_deleted = 0 
    AND fpm.is_deleted = 0;
    `,
    {
      bind: [shipmentId, userId, generatedShipmentId, forestProductQty, stockLotId, buyerCompanykeyId, sellerCompanyKeyId, shipmentProductId],
      transaction: t,
    });
  // attaching the above generated forest shipment product as lot in pulp product.
  await sequelize.query(
    `INSERT INTO shipment_product_lots (shipment_product_lot_id, shipment_product_id, consume_stock_lot_id, consume_product_id, consume_product_qty, created_by)
      SELECT 
            $1,
            $2,  
            $3,
            fpm.product_id,
            $4,
            $6           
    FROM 
    forest_product_mapping fpm 
    INNER JOIN shipment_product sp 
    ON sp.shipment_product_id = $2
WHERE 
    fpm.forest_company_key_id = (SELECT linked_forest_key_id FROM shipment WHERE shipment_id = $5)
    AND sp.is_deleted = 0 
    AND fpm.is_deleted = 0;`,
    {
      bind: [shipmentProductLotId, shipmentProductId, stockLotId, forestProductQty, shipmentId, userId],
      type: QueryTypes.INSERT,
      transaction: t
    }
  );
};

const getShipmentProductIdFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT shipment_product_id from shipment_product where shipment_id = $1 and is_deleted =0 LIMIT 1`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const getStockLotIdFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT stock_lot_id from stock_lots where shipment_id = $1 and is_deleted =0`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const getShipmentOrderIDShip = async (value) => {
  const orderIdShip = await sequelize.query(
    `SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId and is_deleted = 0;`,
    {
      type: QueryTypes.SELECT,
      bind: value,
    }
  );
  return orderIdShip;
};
const getShipmentCheckExist = async (value) => {
  return await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product sp
                    INNER JOIN product p ON p.product_id = sp.product_id        
                    JOIN order_product od   
                    on od.product_id = sp.product_id AND od.is_deleted=0
                    WHERE sp.is_deleted = 0
                    AND sp.shipment_id = $shipmentId                      
                    AND od.order_id = $orderId
                    GROUP BY sp.product_id limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const getShipmentCheckExistTemp = async (value) => {
  const orderIdShipTemp = await sequelize.query(
    `SELECT COUNT(*) FROM temp_rec_ship
   WHERE  order_id = $orderId and total = 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return orderIdShipTemp;
};
const getProductDetailsByOrderProduct = async (value) => {
  // const orderIdShip = await sequelize.query(`SELECT order_id FROM order_shipments WHERE shipment_id = $shipmentId;`);
  return await sequelize.query(
    `SELECT 
    p.product_name,    
    p.product_type_id,             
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
            -- AND p.product_id not in (select product_id from order_product where order_id = od.order_id and modified_by = 555)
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
      type: QueryTypes.SELECT,
    }
  );
};
const getProductDetailsByOrderProducts = async (value) => {
  return await sequelize.query(
    `
    SELECT 
   p.product_name,  
   p.product_type_id,               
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
      type: QueryTypes.SELECT,
    }
  );
};
const getProductDetailsByOrderShipment = async (value) => {
  return await sequelize.query(
    `SELECT 
        distinct on (sp.product_id) sp.product_id,
        p.product_name, 
        p.birla_fibre_name,
        p.product_classification, 
        p.product_type_id,              
        sp.shipment_product_id,
        sp.shipment_id,
        sp.shipment_product_lot_no,				
        sp.product_description,
        -- sp.product_qty,
        sp.product_qty_received,
        sp.product_uom,
        sp.blend_percentage, 
        od.product_qty  as original_product_qty,
        sp.product_qty  as product_qty,
        sp.mpg,
        sp.glm,
        sp.fabric_gsm,
        sp.fabric_width,
        sp.epi,
        sp.ppi,
        sp.gpg,
        sp.gauge,
        sp.yarn_count,
        sp.diameter,
        sp.stitch_length,
        sp.course_length,
        sp.selected_process,        
        sp.process_loss_garmenter,        
        sp.process_loss_ffm,        
        sp.process_loss_gfm,        
        sp.process_loss_spinner,        
        sp.process_loss_flatknitting        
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
               -- and  p.product_id not in (select product_id from order_product where order_id = od.order_id and modified_by = 555)
             ORDER BY sp.product_id;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const patchShipment = async (value) => {
  return await sequelize.query(
    `UPDATE shipment SET is_read = 1 WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const deleteShipment = async (value, t) => {
  return await sequelize.query(
    `UPDATE shipment
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};
const deleteShipmentProducts = async (value, t) => {
  return await sequelize.query(
    `UPDATE shipment_product
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now()
    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};
const deleteShipmentLots = async (value, t) => {
  return await sequelize.query(
    `UPDATE shipment_product_lots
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
      transaction: t,
    }
  );
};
const deleteFromOrderShipment = async (value) => {
  return await sequelize.query(
    `UPDATE order_shipments
    SET is_deleted = 1,
        modified_date = now(),
        modified_by = $userId
    WHERE 	order_id= $orderId AND shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const deleteFromShipment = async (value) => {
  return await sequelize.query(
    `	
    UPDATE shipment
			SET is_linked = 0,
				asset_id=NULL,
				modified_date = now(),
				modified_by = $userId
			WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const deleteFromShipmentProduct = async (value) => {
  return await sequelize.query(
    `UPDATE shipment_product
    SET is_deleted = 1,
    modified_by = $userId,
    modified_date = now()
    WHERE shipment_id  = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const getShipmentProductId = async (value) => {
  return await sequelize.query(
    `SELECT shipment_product_id from shipment_product WHERE shipment_id = $shipmentId LIMIT 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const deleteFromShipmentProductLots = async (value) => {
  return await sequelize.query(
    `UPDATE shipment_product_lots
    SET is_deleted = 1,
        modified_by = $userId,
        modified_date = now(),
        deleted_date =  now(),
        deleted_by  = $userId
    WHERE shipment_product_id = $shipmentProductId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const CheckExistOrderShipment = async (value) => {
  const orderShipment = await sequelize.query(
    ` SELECT COUNT(*) FROM order_shipments 
   WHERE order_id = $orderId AND shipment_id = $shipment_id;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return orderShipment;
};
const OrderShipmentId = async (value) => {
  const OrderShipmentId = await sequelize.query(
    `SELECT order_shipment_id FROM order_shipments 
   WHERE order_id = $orderId AND shipment_id = $shipment_id;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return OrderShipmentId;
};
const restoreOrderShipments = async (value) => {
  return await sequelize.query(
    `UPDATE order_shipments
    SET is_deleted = 0,
        modified_date = now(),
        modified_by = $userId
    WHERE 	order_shipment_id = $orderShipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const selectMaxValue = async (value) => {
  const orderShipmentId = await sequelize.query(
    `SELECT max(order_shipment_id) FROM order_shipments;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return orderShipmentId;
};
const insertIntoOrderShipments = async (value) => {
  return await sequelize.query(
    `INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
    VALUES (nextval('order_shipments_order_shipment_id_seq'), $orderId, $shipment_id, $userId);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );
};
const getMaxOrderShipmentId = async (value) => {
  const res = await sequelize.query(
    `select MAX(order_shipment_id)  as id from order_shipments`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].id;
};
const selectAssetID = async (value) => {
  const assetID = await sequelize.query(
    `SELECT asset_id from orders WHERE order_id = $orderId limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return assetID;
};
const linkedShipment = async (value) => {
  return await sequelize.query(
    `UPDATE shipment 
    SET is_linked = 1,
        asset_id=$assetId,
        modified_date = now(),
        modified_by = $userId
    WHERE shipment_id = $shipment_id;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,
    }
  );
};
const CheckExistShipmentProduct = async (value) => {
  const orderShipment = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_product 
   WHERE shipment_id = $shipment_id and is_deleted=0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return orderShipment;
};
const insertIntoShipmentProduct = async (value) => {
  // console.log('anilSen',value);
  const res = await sequelize.query(
    `SELECT product_id, product_description, product_qty, product_qty, product_uom, blend_percentage
    FROM order_product where order_id = $orderId AND is_deleted = 0 AND product_id NOT IN (select product_id from temp_rec_ship where total = 0 and order_id = $orderId group by product_id)`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  if (res.length > 0) {
    for (let i = 0; i < res.length; i++) {
      if (res[i].product_description === "") {
        res[i].product_description = "";
      }

      await sequelize.query(
        `INSERT INTO shipment_product(shipment_product_id,shipment_id, product_id, product_description, product_qty, product_qty_received, product_uom, blend_percentage, created_by)
    VALUES ((select MAX(shipment_product_id) from shipment_product) +1 , $shipment_id, $product_id, $product_description, $product_qty, 0, $product_uom, $blend_percentage, $userId)
       `,
        {
          bind: {
            shipment_id: value?.shipment_id,
            product_id: res[i]?.product_id,
            product_description: res[i]?.product_description,
            product_qty: res[i]?.product_qty,
            product_uom: res[i]?.product_uom,
            blend_percentage: res[i]?.blend_percentage,
            userId: value?.userId
          },
          type: QueryTypes.INSERT,
        }
      );
    }
  }

  return true;
};

const getShipmentProductLotsByShipmentId = async (value) => {
  return await sequelize.query(
    `SELECT 	spl.shipment_product_lot_id,
    spl.shipment_product_id,
   spl.consume_lot_number,
   spl.consume_product_id,
   p.product_name,
   p.birla_fibre_name,
   spl.consume_product_qty,
   sl.stock_lot_id as consume_stock_lot_id,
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
      type: QueryTypes.SELECT,
    }
  );
};
const getExternalShipmentDetailsById = async (value) => {
  return await sequelize.query(
    ` SELECT ext_vendor_shipment_id,
   shipment_id,
   invoice_number,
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

WHERE ext_vendor_shipment_id = $shipmentId AND evs.is_deleted=0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};

const getExternalShipmentDetails = async (value) => {
  return await sequelize.query(
    ` SELECT ext_vendor_shipment_id,
   shipment_id,
   invoice_number,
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
      type: QueryTypes.SELECT,
    }
  );
};
const getShipmentProductIdByProduct = async (value) => {
  let shipmentProductId = 0;
  shipmentProductId = await sequelize.query(
    `Select shipment_product_id from shipment_product WHERE shipment_id = $shipmentId AND product_id= $productId AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return shipmentProductId;
};
const insertIntoShipmentProductShipment = async (value) => {
  // console.log("till", value);
  return await sequelize.query(
    `INSERT INTO shipment_product(shipment_product_id,shipment_id, shipment_product_lot_no, blend_percentage, product_id, product_description, 
    product_qty, product_qty_received, product_uom, created_by, mpg, glm, gpg, gauge, yarn_count, diameter, stitch_length, course_length,
    fabric_gsm, fabric_width, epi, ppi, selected_process, process_loss_garmenter, process_loss_ffm, process_loss_gfm, process_loss_spinner, process_loss_flatknitting)
    VALUES ((SELECT MAX(shipment_product_id) from shipment_product)+1,$shipmentId, $shipmentProductLotNo, $blendPercentage, $productId, $productDescription, 
    $productQty, 0, $productUom, $userId, $mpg, $glm, $gpg, $gauge, $yarnCount, $diameter, $stitchLength, $courseLength, $fabricGsm, 
    $fabricWidth, $epi, $ppi, $selectedProcess, $processLossGarmenter, $processLossFfm, $processLossGfm, $processLossSpinner, $processLossFlatknitting);`,
    {
      bind: {
        ...value,
        mpg: value.mpg || null,
        glm: value.glm || null,
        fabricGsm: value.fabricGsm || null,
        fabricWidth: value.fabricWidth || null,
        epi: value.epi || null,
        ppi: value.ppi || null,
        gpg: value.gpg || null,
        gauge: value.gauge || null,
        yarnCount: value.yarnCount || null,
        diameter: value.diameter || null,
        stitchLength: value.stitchLength || null,
        courseLength: value.courseLength || null,
        processLossGarmenter: value.processLossGarmenter || null,
        processLossFfm: value.processLossFfm || null,
        processLossGfm: value.processLossGfm || null,
        processLossSpinner: value.processLossSpinner || null,
        processLossFlatknitting: value.processLossFlatknitting || null,
      },
      type: QueryTypes.INSERT,
    }
  );
};

const insertIntoShipmentProductShipmentCsv = async (value) => {
  //console.log("till", value);
  return await sequelize.query(
    `INSERT INTO shipment_product(shipment_product_id,shipment_id, shipment_product_lot_no, blend_percentage,
    product_id, product_description, product_qty, product_qty_received, product_uom, created_by)
VALUES ((SELECT MAX(shipment_product_id) from shipment_product)+1,$shipmentId, $shipmentProductLotNo, $blendPercentage,
    $productId, $productDescription, $productQty, 0, $productUom, $userId);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );
};

const selectIsReceived = async (value) => {
  return await sequelize.query(
    `SELECT is_received,is_shipped FROM shipment WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const deleteShipmentProductLots = async (value) => {
  await sequelize.transaction(async (t) => {
    await sequelize.query(
      `UPDATE shipment_product
                SET is_deleted = 1,
                    modified_by = $userId,
                    modified_date = now()
                WHERE shipment_product_id  = $shipmentProductId ;`,
      {
        bind: value,
        type: QueryTypes.UPDATE,
        transaction: t,
      }
    );
    await sequelize.query(
      `UPDATE shipment_product_lots
        SET is_deleted = 1,
            modified_by = $userId,
            modified_date = now(),
            deleted_date =  now(),
            deleted_by  = $userId
        WHERE shipment_product_id = $shipmentProductId ;`,
      {
        bind: value,
        type: QueryTypes.UPDATE,
        transaction: t,
      }
    );
  });
};
const selectProductId = async (value) => {
  return await sequelize.query(
    `SELECT shipment_id,product_id FROM shipment_product WHERE shipment_product_id  = $shipmentProductId  limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const selectOrderId = async (value) => {
  return await sequelize.query(
    `SELECT order_id,created_date FROM order_shipments  WHERE shipment_id = $shipmentId limit 1;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const insertIntoTempRec = async (value) => {
  return await sequelize.query(
    `INSERT INTO temp_rec_ship (product_id,order_id,total)
    VALUES ($productId,$orderId,1);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );
};
const getNextIdToInsertExtVendorShipmentId = async (value) => {
  const id = await sequelize.query(
    `SELECT MAX(ext_vendor_shipment_id) from ext_vendor_shipment;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return id[0].max + 1;
};
const insertIntoExtShipment = async (value) => {
  console.log("insertIntoExtShipment", value);
  return await sequelize.query(
    `INSERT INTO ext_vendor_shipment (ext_vendor_shipment_id,shipment_id, invoice_number, invoice_date, order_number, 
shipment_transport_mode, shipment_description,buyer_company_key_id, seller_company_key_id, seller_company_type_name,shipment_date, created_by, created_date)
VALUES ($ext_vendor_shipment_id,$shipment_id, $invoice_number, $invoice_date, $order_number, 
$shipment_transport_mode, $shipment_description,$buyer_company_key_id,$seller_company_key_id, $seller_company_type_name,$shipment_date,$created_by,now());`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );
};

const viewExtShipment = async (value) => {
  return await sequelize.query(
    `SELECT ext_vendor_shipment_product_id,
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
WHERE ext_vendor_shipment_id = $shipmentProductId AND evsp.is_deleted=0;
    `,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const checkDuplicateInvoiceShipment = async (value) => {
  return await sequelize.query(
    `SELECT COUNT(*) FROM shipment 
    WHERE 	LOWER(invoice_number) = LOWER($invoice_number) and is_deleted=0 and is_cancelled=0
            AND seller_company_key_id = $seller_company_key_id and created_date <= NOW() - INTERVAL '2 MINUTE';`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const checkExistCompanyRolesMapping = async (value) => {
  return await sequelize.query(
    `SELECT COUNT(*) FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $seller_company_key_id AND cr.company_role_shortname = 'PF';`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const getNextIdToInsertShipmentId = async (value) => {
  const id = await sequelize.query(`SELECT MAX(shipment_id) from shipment;`, {
    bind: value,
    type: QueryTypes.SELECT,
  });
  return id[0].max + 1;
};
const insertIntoShipment = async (value) => {
  return await sequelize.query(
    ` INSERT INTO shipment (shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
        seller_company_key_id, buyer_company_key_id, seller_company_bu_id, buyer_company_bu_id, linked_forest_key_id,created_by)
VALUES ($shipment_id,  $invoice_number, $invoice_date, $shipment_transport_mode, $shipment_description
,$seller_company_key_id,$buyer_company_key_id,$seller_company_bu_id,$buyer_company_bu_id,$linked_forest_key_id,$created_by);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );
};

const insertIntoShipmentCsv = async (value, t) => {

  return await sequelize.query(
    ` INSERT INTO shipment (shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
        seller_company_key_id, buyer_company_key_id, linked_forest_key_id,is_csv, is_shipped, created_by, shipment_date)
VALUES ($shipment_id,  $invoice_number, $invoice_date, $shipment_transport_mode, $shipment_description
,$seller_company_key_id,$buyer_company_key_id,$linked_forest_key_id, $is_csv, 1, $created_by, NOW());`,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t
    }
  );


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
  const count = await sequelize.query(
    `SELECT COUNT(*) FROM shipment WHERE shipment_id = $1 and is_deleted = 0`,
    {
      type: QueryTypes.SELECT,
      bind: [shipmentId],
    }
  );
  return count[0].count > 0;
};

const getUomWithoutType = async (value) => {
  const res = await sequelize.query(
    `SELECT distinct u.uom_id, u.uom  FROM uom u`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};
const getUomWithType = async (value) => {
  const res = await sequelize.query(
    `SELECT distinct u.uom_id, u.uom 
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
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

// Excluding dummy users for real users login only - Changes made on: 02.05.25
const getBuyerCompanies = async (value) => {
  const res = await sequelize.query(
    `	SELECT DISTINCT vwc.company_key_id,vwc.company_name,vwc.company_type_shortname , vwc.company_type_name,
    CASE 
                WHEN vwc.company_type_shortname = 'IP' THEN 'Integrated Player (' || (select string_agg(company_rolename::text,', ' order by company_role_id asc) FROM company_roles where company_role_id IN (SELECT company_role_id AS company_role_id  FROM company_roles_mapping where company_key_id = vwc.company_key_id)) || ')'
                ELSE vwc.company_type_name 
            END AS company_role_name
    
    
		FROM vw_companies vwc 
		INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id and crm.is_deleted = 0
        INNER JOIN company c ON c.company_id = vwc.company_key_id
		WHERE crm.company_role_id IN (
							
							SELECT company_type_id FROM company_type_access_map 
								WHERE access_company_type_id IN (
									
									SELECT company_role_id FROM company_roles_mapping 
										WHERE company_key_id=$companyKeyId and is_deleted = 0)
						) AND vwc.is_external = 0 AND vwc.company_key_id <> $companyKeyId
                        AND  c.is_active = 1 AND vwc.company_key_id <> 1636
                        ${value.companyTypeId == 5 ? "AND vwc.company_type_name <> 'Trader'" : ""}
                        ${value.isDummy == 'No' ? "AND vwc.company_key_id NOT IN (SELECT company_key_id FROM users WHERE is_dummy = 'Yes')" : ""}
                        UNION
	SELECT vwc1.company_key_id, vwc1.company_name, vwc1.company_type_shortname , vwc1.company_type_name,
  CASE 
                WHEN vwc1.company_type_shortname = 'IP' THEN 'Integrated Player (' || (select string_agg(company_rolename::text,', ' order by company_role_id asc) FROM company_roles where company_role_id IN (SELECT company_role_id AS company_role_id  FROM company_roles_mapping where company_key_id = vwc1.company_key_id)) || ')'
                ELSE vwc1.company_type_name 
            END AS company_role_name
		FROM vw_companies vwc1
        INNER JOIN company_vendor_mapping cvm ON vwc1.company_key_id = cvm.vendor_company_key_id
        AND vwc1.is_external = 1 AND cvm.company_key_id=$companyKeyId AND cvm.is_deleted = 0
        AND vwc1.company_key_id <> $companyKeyId 
        ${value.companyTypeId == 5 ? "AND vwc1.company_type_name <> 'Trader'" : ""} ORDER BY company_name;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};
const getCompanyBu = async (value) => {
  const res = await sequelize.query(
    `SELECT cb.company_bu_id,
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
      type: QueryTypes.SELECT,
    }
  );

  return res;
};
const getOrderIdAndOrderNumberByCompanyKeyID = async (value) => {
  const res = await sequelize.query(
    `SELECT
    orders.order_id, 
    orders.order_number
    -- sum(op.product_qty),
    -- (select sum(product_qty) from order_product where order_id=order.order_id group by order_id) as order_qty_che,
    -- (Select sum(shipment_product.product_qty) from shipment_product where is_deleted=0 and shipment_id =  sp.shipment_id group by shipment_id )as product_sum
    
    -- sum(sp.product_qty) 

FROM orders 

INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
INNER JOIN company c ON c.company_id=ctm.company_id
Right JOIN order_product op ON  orders.order_id = op.order_id
INNER JOIN order_shipments os ON  op.order_id = os.order_id 
INNER JOIN shipment_product sp ON   os.shipment_id = sp.shipment_id
INNER JOIN shipment s ON   sp.shipment_id = s.shipment_id 

WHERE supplier_company_key_id = $companyKeyId
AND orders.order_company_key_id = $buyerCompanyKeyId
AND orders.order_status != 'Partially Fulfilled'
AND orders.is_deleted = 0 AND s.is_shipped = 1 
AND s.is_cancelled = 0 and s.is_rejected = 0 and s.is_deleted = 0  and os.is_deleted = 0
GROUP BY orders.order_id,op.order_id  having (Select sum(shipment_product.product_qty) from shipment_product where shipment_id in (select order_shipments.shipment_id from order_shipments inner join shipment 
 on order_shipments.shipment_id = shipment.shipment_id where order_shipments.order_id = orders.order_id and shipment.is_shipped=1 and shipment.is_cancelled=0 and shipment.is_rejected=0) and shipment_product.is_deleted=0)>= (select sum(product_qty) from order_product where order_id=orders.order_id group by order_id) 
ORDER BY orders.created_date DESC ;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getBuyerOrders = async (value) => {
  //WHERE orders.order_id != ANY($orderIds::int[])
  //console.log('value',value)
  //var inVal = orderIds.toString();
  const temp_restOfWorld = value.orderIds.toString().replace("'", "");
  console.log('temp_restOfWorld', temp_restOfWorld)
  return await sequelize.query(
    `SELECT
    orders.order_id as orderId, 
    orders.order_number as orderNumber, 
    orders.supplier_company_key_id as receiverCompanyKeyId,
    orders.order_company_key_id as sender_company_key_id, 
    c.company_name as sender_company_name,
    orders.order_date, orders.order_expected_date, orders.order_description, orders.order_status, orders.is_order_placed,
    orders.is_linked, orders.is_deleted, orders.is_cancelled, orders.asset_id,
    orders.created_date, orders.created_by, orders.modified_date, orders.modified_by

FROM orders 
INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
INNER JOIN company c ON c.company_id=ctm.company_id

${temp_restOfWorld ? `WHERE orders.order_id NOT IN (${temp_restOfWorld})` : ""}

AND supplier_company_key_id = $companyKeyId
AND orders.order_company_key_id = $buyerCompanyKeyId
AND orders.is_deleted = 0 
AND (orders.order_status = 'Placed' OR orders.order_status = 'Partially Fulfilled') AND orders.is_fulfilled = 0
AND (	$searchText::varchar is null 
        OR c.company_name ilike concat('%',$searchText::varchar, '%')
        OR orders.order_number ilike concat('%',$searchText::varchar, '%')
        OR orders.order_description ilike concat('%',$searchText::varchar, '%')                
    )
    AND (
        $fromDate::varchar is null
         OR (
            orders.order_date >= CAST($fromDate::varchar AS DATE)  
                    AND orders.order_date < DATE_ADD(CAST($toDate::varchar AS DATE), INTERVAL '1 DAY')
            ) 
         )
ORDER BY orders.created_date DESC

    LIMIT $pageSize OFFSET $recordStartCount; `,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};
const getTotalBuyerOrderCount = async (value) => {
  //WHERE orders.order_id != ANY($orderIds::int[])
  const temp_restOfWorld = value.orderIds.toString().replace("'", "");
  const count = await sequelize.query(
    `SELECT count(*)
FROM orders 
INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
INNER JOIN company c ON c.company_id=ctm.company_id
${temp_restOfWorld ? `WHERE orders.order_id NOT IN (${temp_restOfWorld})` : ""}
AND supplier_company_key_id = $companyKeyId
AND orders.order_company_key_id = $buyerCompanyKeyId
AND orders.is_deleted = 0 
AND (orders.order_status = 'Placed' OR orders.order_status = 'Partially Fulfilled') AND orders.is_fulfilled = 0
AND (	$searchText::varchar is null 
        OR c.company_name ilike concat('%',$searchText::varchar, '%')
        OR orders.order_number ilike concat('%',$searchText::varchar, '%')
        OR orders.order_description ilike concat('%',$searchText::varchar, '%')                
    )
    AND (
        $fromDate::varchar is null
         OR (
            orders.order_date >= CAST($fromDate::varchar AS DATE)  
                    AND orders.order_date < DATE_ADD(CAST($toDate::varchar AS DATE), INTERVAL '1 DAY')
            ) 
         )				
--	) ; `,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  return count.length > 0 ? count[0].count : 0;
};

const viewExtShipmentProduct = async (value) => {
  const res = await sequelize.query(
    `SELECT 
    ext_vendor_shipment_product_id,
    ext_vendor_shipment_id,
    shipment_id,
    p.product_name,
    evsp.product_id,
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

WHERE ext_vendor_shipment_product_id = $shipmentProductId AND evsp.is_deleted=0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const generateOrder = async (value, t) => {
  console.log("inside generateOrder", value)
  await sequelize.query(
    `INSERT INTO orders (
    order_id, order_number, order_company_key_id, supplier_company_key_id, 
    order_date, order_expected_date, order_description, order_status, 
    is_order_placed, is_linked, is_read, asset_id, created_by
  ) VALUES (
    $order_id, $order_number, $order_company_key_id, $supplier_company_key_id,
    NOW(), NOW() + INTERVAL '1 DAY', $order_description, $order_status, 
    1, 1, 1, $asset_id, $created_by
  );
  `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      //transaction: t,
    }
  );
};

const getProductsToBeInsertedInGeneratedOrder = async (value, t) => {
  const res = await sequelize.query(
    `
      SELECT product_id, product_description, product_qty, product_uom, blend_percentage
      FROM shipment_product WHERE shipment_id = $shipment_id AND is_deleted = 0;
      `,
    {
      bind: value,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );
  return res;
};

const addProductsInGeneratedOrder = async (value, t) => {
  await sequelize.query(
    `
      INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom, blend_percentage, created_by)
      VALUES (nextval('order_product_order_product_id_seq'), $order_id, $product_id, $product_description, $product_qty, $product_uom, $blend_percentage, $created_by);
      `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t,
    }
  );
};

const linkGeneratedOrderToShipment = async (value, t) => {
  await sequelize.query(
    `
  INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
  VALUES (nextval('order_shipments_order_shipment_id_seq'), $order_id, $shipment_id, $created_by);
  `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t,
    }
  );
};

const getCountInsertIntoShipmentProduct = async (value) => {
  // console.log("Insrt", value);
  const shipmentId = value.shipment_id;
  return await sequelize.query(
    `
    SELECT product_id, product_description, product_qty, product_qty, product_uom, blend_percentage
        FROM order_product where order_id = $orderId AND  product_id NOT IN (select product_id from temp_rec_ship where total = 0 and order_id = $orderId group by product_id) AND is_deleted = 0;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};

const getShipmentProductsFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT sp.shipment_product_lot_no, sp.shipment_id, 
                                sp.product_id, sp.product_qty_received, sp.product_uom, sp.blend_percentage,
                                s.buyer_company_key_id, s.seller_company_key_id
          
                            FROM shipment_product sp
                            
                                INNER JOIN shipment s ON s.shipment_id = sp.shipment_id
                                
                                WHERE s.shipment_id = $1 and sp.is_deleted = 0;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};
const getProductCategoryTypeId = async (value) => {
  const res = await sequelize.query(
    `SELECT product_type_id FROM product_type 
    WHERE product_type_name = $productType AND is_deleted = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  if (res.length > 0) {
    return res[0].product_type_id;
  } else {
    return 0;
  }
};

const checkProductExists = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM product
    WHERE LOWER(TRIM(product_name)) = LOWER($productName) and is_deleted =0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const insertProduct = async (value) => {
  const res = await sequelize.query(
    `INSERT INTO product (product_id,product_name, product_description,  product_type_id,product_uom,product_classification,count_value,birla_fibre_name, blend_percentage, created_by)
    VALUES ((select MAX(product_id) from product) + 1, $productName, $product_description, $product_categorytype_id, $product_uom,$product_classification,$count_value,$birla_fibre_name, $blend_percentage, $userId);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );

  return true;
};

// TODO: To handle order status updation if shipment is done but not received.
const checkTotalReceiveQty = async (value) => {
  console.log(value);

  //Changes for Partillay fullfilled stock revert - Anil Sen

  // const res = await sequelize.query(
  //   `select sum(product_qty_received) as product_qty_received, product_id from shipment_product where shipment_id in 
  //   (SELECT shipment_id FROM order_shipments where order_id = $orderId and is_deleted=0) and is_deleted = 0 group by product_id order by product_id asc;`,
  //   {
  //     bind: value,
  //     type: QueryTypes.SELECT,
  //   }
  const res = await sequelize.query(
    `select sum(product_qty_received) as product_qty_received, product_id from shipment_product where shipment_id in 
    (SELECT shipment_id FROM order_shipments where order_id = $orderId and is_deleted=0) group by product_id order by product_id asc;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const checkLinkedProduct = async (value) => {
  const res = await sequelize.query(
    `SELECT count(*) FROM order_product 
    WHERE order_id = $orderId AND product_id = $productId AND is_deleted=0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );

  return res[0].count;
};

const insertIntoShipmentFormula = async (products, t) => {
  const placeholders = products.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)').join(', ');
  // Flatten the array of products binding
  const replacements = products.flatMap(product => [product.shipment_formula_id || null, product.shipment_id || null, product.shipment_product_id || null, product.company_id || null, product.company_type_short_name || null, product.shipped_qty || null, product.min_consumed_qty || null, product.max_consumed_qty || null, product.total_consumed_qty || null, product.blend_percentage || null, product.consumed_blend_percentage || null, product.mpg || null, product.fabric_gsm || null, product.fabric_width || null, product.gpg || null, product.selected_process || null, product.formula_spinner || null, product.formula_gfm || null, product.formula_ffm || null, product.formula_garmenter || null, product.formula_flatknitting || null, product.created_by || null
  ]);
  await sequelize.query(`INSERT INTO shipment_formula (shipment_formula_id, shipment_id, shipment_product_id, company_id, company_type_short_name, shipped_qty, min_consumed_qty, max_consumed_qty, actual_consumed_qty, blend_percentage, consumed_blend_percentage, mpg, fabric_gsm, fabric_width, gpg, selected_process, formula_spinner, formula_gfm, formula_ffm, formula_garmenter, formula_flatknitting, created_date, created_by) VALUES ${placeholders}`, {
    replacements,
    type: QueryTypes.INSERT,
    transaction: t
  });
}

// DAO to check for the duplicate Invoice Number for create and update Shipment
const checkInvoiceExists = async (value) => {
  return await sequelize.query(
    `SELECT COUNT(*) FROM shipment 
                                            WHERE invoice_number = $invoiceNumber and is_deleted=0 and seller_company_key_id = $sellerCompanyId;`,
    {
      type: QueryTypes.SELECT,
      bind: value,
    }
  );
};

const getStockLotsByProductIdGFMFFM = async (results) => {
  console.log('countValue', results)
  const res = await sequelize.query(`SELECT count(*)
      FROM stock_lots sl
      INNER JOIN product p ON p.product_id = sl.product_id
      INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
      LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
      INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
      INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
      LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
      WHERE  sl.company_key_id IN (
              SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyId
              UNION
              SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
          )
          AND (sl.product_qty - sl.product_consume_qty) > 0
          AND p.product_id =  $productId AND
          ($countValue = ANY (string_to_array(p.count_value,',')) OR p.count_value = $countValue)
          AND sl.is_deleted = 0;`, {

    type: QueryTypes.SELECT,
    bind: results
  });
  return res;
}

const getStockLotsByProductIdBlendGFM = async (results) => {
  console.log('countValue', results)
  const res = await sequelize.query(`SELECT count(*)
          FROM stock_lots sl
          INNER JOIN product p ON p.product_id = sl.product_id
          INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
          LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
          INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
          INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
          LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
          WHERE (blend_percentage between $minBlend and $maxBlend OR blend_percentage = 100) AND sl.company_key_id IN (
                  SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyId
                  UNION
                  SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
              )
              AND (sl.product_qty - sl.product_consume_qty) > 0
              AND p.product_id =  $productId 
            
              AND sl.is_deleted = 0;`, {

    type: QueryTypes.SELECT,
    bind: results
  });
  return res;
}

const getStockLotsByProductId = async (results) => {
  console.log('productCount1', results)
  const res = await sequelize.query(`SELECT count(*)
          FROM stock_lots sl
          INNER JOIN product p ON p.product_id = sl.product_id
          INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
          LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
          INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
          INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
          LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
          WHERE sl.company_key_id IN (
                  SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyId
                  UNION
                  SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
              )
              AND (sl.product_qty - sl.product_consume_qty) > 0
              AND p.product_id =  $productId AND
              ($countValue = ANY (string_to_array(p.count_value,',')) OR p.count_value = $countValue)
             
              AND sl.is_deleted = 0;`, {

    type: QueryTypes.SELECT,
    bind: results
  });
  return res;
}

const getStockLotsByProductIdBlend = async (results) => {
  console.log('productCount1', results)
  const res = await sequelize.query(`SELECT count(*)
              FROM stock_lots sl
              INNER JOIN product p ON p.product_id = sl.product_id
              INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
              LEFT OUTER JOIN shipment s ON s.shipment_id = sl.shipment_id
              INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.supplier_company_key_id
              INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = sl.company_key_id
              LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id
              WHERE (sl.blend_percentage between $minBlend and $maxBlend) AND sl.company_key_id IN (
                      SELECT company_key_id FROM vw_companies WHERE company_key_id = $companyKeyId
                      UNION
                      SELECT company_key_id FROM vw_companies WHERE parent_company_id = $companyId
                  )
                  AND (sl.product_qty - sl.product_consume_qty) > 0
                  AND p.product_id =  $productId 
                 
                  AND sl.is_deleted = 0;`, {

    type: QueryTypes.SELECT,
    bind: results
  });
  return res;
}

const getProductCount = async (results) => {
  const resp = await sequelize.query(`SELECT count_value,product_uom          
FROM product 
WHERE product_id = $productId
    AND is_deleted=0;`, {
    type: QueryTypes.SELECT,
    bind: results
  });

  return resp;
}

const getProductUom = async (result) => {

  const data = await sequelize.query(
    `SELECT distinct u.uom_id as id, u.uom 
    FROM uomadmin u
        INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
            WHERE uam.product_type_id IN (
                                        SELECT product_type_id FROM uom_access_map where product_type_id = $productTypeId
                                    )
                    AND u.is_deleted=0 AND u.uom = $uom;`,
    {
      bind: result,
      type: QueryTypes.SELECT
    }
  );
  return data;
};

const checkFibreNameExists = async (value) => {
  console.log('checkFibreNameExists', value)
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM birla_fibre_names 
                                            WHERE birla_fibre_name = $birlaFibreName and is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: value,
    }
  );
  return res[0].count;
};

const deleteShipmentProductsCsv = async (value) => {
  return await sequelize.query(
    `delete from shipment_product
       
    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.DELETE,

    }
  );
};

const deleteShipmentProductsLotCsv = async (value) => {
  return await sequelize.query(
    `UPDATE shipment_product_lots
    SET is_deleted = 1       
    WHERE shipment_product_lot_id = $shipmentProductLotId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,

    }
  );
};

const deleteShipmentCsv = async (value) => {
  return await sequelize.query(
    `UPDATE shipment
    SET is_deleted = 1       
    WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,

    }
  );
};

const generateOrderCsv = async (value, t) => {
  console.log("generateOrderCsv generateOrderCsv", value)
  // Create order
  await sequelize.query(`INSERT INTO orders (
          order_id, order_number, order_company_key_id, supplier_company_key_id, 
          order_date, order_expected_date, order_description, order_status, 
          is_order_placed, is_linked, is_read, asset_id, created_by
        ) VALUES (
          $order_id, $order_number, $order_company_key_id, $supplier_company_key_id,
          NOW(), NOW() + INTERVAL '1 DAY', $order_description, $order_status, 
          1, 1, 1, $asset_id, $created_by
        );
        `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t

    });

  // Create order products based on the products shipping in shipment
  await sequelize.query(
    `
        INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom, blend_percentage, created_by)
        SELECT nextval('order_product_order_product_id_seq'), $order_id, product_id, product_description, product_qty, product_uom, blend_percentage, $created_by
        FROM shipment_product
        WHERE shipment_id = $shipment_id AND is_deleted = 0;
        `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t

    });

  // Link generated order with the shipment in order_shipments table
  await sequelize.query(
    `
        INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
        VALUES (nextval('order_shipments_order_shipment_id_seq'), $order_id, $shipment_id, $created_by);
        `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t

    });

  // Update shipmment table for is_linked column to 1
  await sequelize.query(
    `UPDATE shipment 
          SET is_linked =1, asset_id = $asset_id
          WHERE shipment_id = $shipment_id;
          `,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t
    });


};

const updateShipmentCsvStatus = async (value) => {
  await sequelize.query(
    `UPDATE shipment
                                SET is_shipped = 1,
                                    shipment_date = now(),
                                    modified_by = $userId,
                                    modified_date = now()
                                        WHERE shipment_id = $shipmentId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE,

    }
  );

  return 1;
};

const getShipmentProductsForCsv = async (value) => {
  console.log('consumed Product', value)
  return await sequelize.query(
    `SELECT product_id
FROM product
WHERE product_type_id IN  (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$sellerCompanyKeyId
                                                                    ) 
                                                                    AND map_type='SHP' AND is_deleted = 0
                                                            )
                                            

AND product_type_id IN (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$buyerCompanyKeyId
                                                                    ) 
                                                                    AND map_type='ORP' AND is_deleted = 0
                                                            )
															AND is_deleted=0 and product_id = $productId`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};

const getShipmentProductsWithLotsByShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT sp.shipment_product_lot_no, sp.shipment_id, sp.shipment_product_id,
                                sp.product_id, p.product_name, p.birla_fibre_name, p.product_type_id, sp.product_qty, sp.product_qty_received, sp.product_uom, sp.blend_percentage,
                                s.buyer_company_key_id, s.seller_company_key_id, spl.shipment_product_lot_id, spl.consume_lot_number, spl.consume_product_id, spl.consume_product_qty,
                                spl.fibre_product_names, spl.fibre_product_quantities, spl.birla_fibre_names, spl.birla_fibre_quantities   
								FROM shipment_product sp
								inner join shipment s ON s.shipment_id = sp.shipment_id
								inner join product p ON p.product_id = sp.product_id
								left join shipment_product_lots spl ON spl.shipment_product_id = sp.shipment_product_id
								where s.shipment_id = $1 
								and sp.is_deleted = 0 
								and (spl.is_deleted is null or spl.is_deleted = 0) 
								order by sp.shipment_product_id;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
};

const getShipmentProductsWithLotsFromShipmentId = async (shipmentId) => {
  return await sequelize.query(
    `SELECT sp.shipment_product_lot_no, sp.shipment_id, 
                                sp.product_id, sp.product_qty_received, sp.product_uom, sp.blend_percentage,
                                s.buyer_company_key_id, s.seller_company_key_id
          
                            FROM shipment_product sp
                            
                                INNER JOIN shipment s ON s.shipment_id = sp.shipment_id
                                
                                WHERE s.shipment_id = $1 and sp.is_deleted = 0;`,
    {
      bind: [shipmentId],
      type: QueryTypes.SELECT,
    }
  );
}

const checkDocumentExists = async (value) => {
  const res = await sequelize.query(
    `SELECT COUNT(*) FROM shipment_document 
     WHERE shipment_id = $shipmentId AND document_name = $documentName AND is_deleted = 0 `,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  console.log("res in checkDocumentExists", res);
  return res[0]?.count;
}

const uploadShipmentQADocument = async (value) => {
  //console.log(value);
  await sequelize.query(
    `INSERT INTO shipment_document
                                (shipment_document_id,
                                shipment_id, 
                                document_name, 
                                document_file_name,
                                created_by)
                          VALUES((select MAX(shipment_document_id) from shipment_document) + 1,
                                $shipmentId, 
                                $documentName,
                                $documentFileName, 
                                $userId)`,
    {
      bind: value,
      type: QueryTypes.INSERT,
    }
  );

  return 1;
};

const getShippedShipments = async () => {
  const res = await sequelize.query(
    `SELECT distinct s.shipment_id
        FROM shipment s
        INNER JOIN shipment_product sp ON s.shipment_id = sp.shipment_id
        INNER JOIN product p ON sp.product_id = p.product_id
        WHERE (sp.blend_percentage <> p.blend_percentage or p.blend_percentage is null)
        and s.is_shipped = 1
        and s.is_deleted = 0 and s.is_cancelled = 0 and is_received = 0 and is_rejected = 0 and p.product_type_id <=5;`,
    {

      type: QueryTypes.SELECT,
    }
  );

  return res;
};

const getConsumeProductQtyTemp = async (value) => {
  const res = await sequelize.query(
    `select sum(spl4.consume_product_qty) as pqty,sl7.stock_lot_id,sl7.product_qty from stock_lots as sl7
                                        INNER JOIN shipment_product_lots as spl4 
                                        ON spl4.consume_stock_lot_id = sl7.stock_lot_id AND spl4.is_deleted=0
                                        WHERE spl4.shipment_product_id IN 
                                            (SELECT shipment_product_id FROM shipment_product
                                                WHERE shipment_id = $shipmentId and is_deleted=0) and sl7.is_deleted=0 group by sl7.stock_lot_id`,
    {
      bind: value,
      type: QueryTypes.SELECT,

    }
  );

  return res
};

const getConsumeProductQtyByStock = async (value) => {
  const res = await sequelize.query(
    `select product_consume_qty from stock_lots 
                                       
                                        WHERE stock_lot_id = $stockLotId`,
    {
      bind: value,
      type: QueryTypes.SELECT,

    }
  );

  return res[0]
};

const updateStockTemp = async (value) => {
  const res = await sequelize.query(
    `UPDATE stock_lots
                                SET product_consume_qty = $total
                                    
                                        
                                        WHERE stock_lot_id = $stockLotId`,
    {
      bind: value,
      type: QueryTypes.SELECT,

    }
  );

  return 1
};


const checkIsBuyerValid = async (companyId, buyerCompanyId) => {
  console.log("companyId, buyerCompanyId", companyId, buyerCompanyId)
  const res = await sequelize.query(
    `select fn_is_selected_buyer_company_valid('${companyId}', '${buyerCompanyId}') as result`
  );
  return res[0][0].result;
}

const getNextIdToInsertShipmentIdCsv = async (value, t) => {
  const id = await sequelize.query(`SELECT MAX(shipment_id) from shipment;`, {
    bind: value,
    type: QueryTypes.SELECT,
    transaction: t
  });
  return id[0].max + 1;
};

const insertShipmentProductCsv = async (value, t) => {
  console.log("value in insertShipmentProductCsv", value);
  await sequelize.query(
    `INSERT INTO shipment_product(shipment_product_id, shipment_id, shipment_product_lot_no, blend_percentage,
    product_id, product_description, product_qty, product_qty_received, product_uom, mpg, glm, fabric_gsm, 
    fabric_width, epi, ppi, selected_process, process_loss_garmenter, process_loss_ffm, process_loss_gfm, process_loss_spinner, created_by)
VALUES ($shipment_product_id, $shipment_id, $product_lot_no, $blend_percentage,
    $product_id, $product_description, $product_qty, $product_qty_received, $product_uom, $mpg, $glm, $fabric_gsm,  
    $fabric_width, $epi, $ppi, $selected_process, $process_loss_garmenter, $process_loss_ffm, $process_loss_gfm, $process_loss_spinner, $created_by);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t
    }
  );
};

const getShipmentProductIdCsv = async (t) => {
  const res = await sequelize.query(
    `SELECT MAX(shipment_product_id) as id from shipment_product`,
    {
      type: QueryTypes.SELECT,
      transaction: t
    }
  );
  return res[0][0]?.id;
}

const insertShipmentProductLotsBulk = async (values, replacements, t) => {
  await sequelize.query(`INSERT INTO shipment_product_lots (shipment_product_lot_id, shipment_product_id,
      consume_stock_lot_id, consume_product_id, consume_product_qty,
      fibre_product_names, fibre_product_quantities, birla_fibre_names, birla_fibre_quantities, created_by) VALUES ${values}`, {
    replacements,
    type: QueryTypes.INSERT,
    transaction: t
  });
}

// STOCK DEDUCTION IN CSV- TO UPDATE THE PRODUCT CONSUME QUANTITY
const updateStockLots = async (values, t) => {
  return await sequelize.query(
    `WITH temp_data (stock_lot_id, product_id, new_quantity) AS (
  VALUES ${values}
),
summed_data AS (
  SELECT t.stock_lot_id, t.product_id, SUM(t.new_quantity) AS new_quantity
  FROM temp_data AS t
  GROUP BY t.stock_lot_id, t.product_id
)

UPDATE stock_lots
SET product_consume_qty = product_consume_qty + summed_data.new_quantity
FROM summed_data
WHERE stock_lots.stock_lot_id = summed_data.stock_lot_id 
  AND stock_lots.product_id = summed_data.product_id;
`,
    {
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const getConsumedProductByProductName = async (value) => {
  console.log("value in getConsumedProductByProductName", value)
  const res = await sequelize.query(
    `SELECT product_id, product_uom, product_type_id, count_value, product_classification, birla_fibre_name FROM product     
    WHERE product_name = $productName and is_deleted = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
  console.log("result containssss", res)
  if (res?.length > 0) {
    return res[0];
  } else {
    return [];
  }
};

const getProductForBlockChain = async (value) => {
  return await sequelize.query(
    `SELECT 
        distinct on (sp.product_id) sp.product_id,
        p.product_name,           			
        sp.product_description,
        sp.product_qty_received,
        sp.product_uom,
        sp.blend_percentage, 
        sp.product_qty  as product_qty,                
        '' as field1,
        '' as field2,
        '' as field3,
        '' as field4,
        '' as field5,
        '' as field6,
        '' as field7,
        '' as field8,
        '' as field9,
        '' as field10
        --  (od.product_qty) as product_qty_requested
    FROM shipment_product sp 
        INNER JOIN product p ON p.product_id = sp.product_id
   
       			  
         WHERE sp.is_deleted = 0
                AND sp.shipment_id = $shipmentId     
             ORDER BY sp.product_id;`,
    {
      bind: value,
      type: QueryTypes.SELECT,
    }
  );
};

const linkManualPO = async (value, t) => {
  await sequelize.query(
    `
        INSERT INTO order_shipments (order_shipment_id, order_id, shipment_id, created_by)
        VALUES (nextval('order_shipments_order_shipment_id_seq'), $order_id, $shipment_id, $created_by);
        `,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t

    });

  // Update shipmment table for is_linked column to 1
  await sequelize.query(
    `UPDATE shipment 
          SET is_linked =1, asset_id = $asset_id
          WHERE shipment_id = $shipment_id;
          `,
    {
      bind: value,
      type: QueryTypes.UPDATE,
      transaction: t
    });
}


const registerShipmentWithNoassetId = async (value) => {

  return await sequelize.query(`SELECT distinct s.shipment_id AS shipment_id,
                                        s.asset_id,
                                        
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
                                        CAST (st.product_qty AS DOUBLE PRECISION),
                                        trim(TO_CHAR(st.blend_percentage,'9999')) as blend_percentage,
                                        st.fibre_product_names,
                                        st.fibre_product_qty_per_unit,
                                        st.birla_fibre_names,
                                        st.birla_fibre_qty_per_unit,
                                        s.modified_date,
                                        u.email as owner,
                                        vwc.latitude as seller_lat,
                                        vwc.longitude as seller_lng,
                                        vwc1.latitude as buyer_lat,
                                        vwc1.longitude as buyer_lng,
                                        sc.certificate,
                                        vwc.state as seller_state,
                                        vwc.city as seller_city,
                                        vwc.country as seller_country,
                                        vwc1.state as buyer_state,
                                        vwc1.city as buyer_city,
                                        vwc1.country as buyer_country
                                        
                                      

                                    FROM shipment s
                                    inner join vw_shipment_product_data st ON st.shipment_id = s.shipment_id
                                    INNER JOIN users u ON u.user_id = s.created_by
                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = s.seller_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = s.buyer_company_key_id    
                                    LEFT OUTER JOIN order_shipments os on os.shipment_id = s.shipment_id AND os.is_deleted = 0	
                                    LEFT JOIN shipment_certificate sc on sc.shipment_id = s.shipment_id AND sc.is_deleted = 0				
                                    LEFT OUTER JOIN orders o on o.order_id = os.order_id
                                    where s.shipment_id = $shipmentId  `,
    {
      bind: value,
      type: QueryTypes.SELECT
    });
}

const updateShipmentProductReceivedQuantities = async (shipmentProducts) => {
  // console.log("shipmentProducts", shipmentProducts)
  let updateQuery = "UPDATE shipment_product SET product_qty_received = CASE ";
  const shipmentProductIds = [];

  shipmentProducts.map(({ shipmentProductId, productQtyReceived }) => {
    console.log("shipmentProductId", shipmentProductId, "productQtyReceived", productQtyReceived);
    updateQuery += `WHEN shipment_product_id = ${shipmentProductId} THEN '${productQtyReceived}' `;
    shipmentProductIds.push(shipmentProductId);
  });

  updateQuery += `ELSE product_qty END, modified_date = NOW() WHERE shipment_product_id IN (${shipmentProductIds.join(', ')})`;

  await sequelize.query(updateQuery, {
    type: QueryTypes.UPDATE,
  });
}

const updateReceivedQuantityInMultipleShipment = async (shipmentIds) => {
  await sequelize.query(`UPDATE shipment_product SET product_qty_received = product_qty, modified_date = NOW()
    WHERE shipment_id in (${shipmentIds.join(', ')})
    `, {
    type: QueryTypes.UPDATE,
  });
}

const getProductsWithNoLotByShipmentId = async (shipmentId, t) => {
  return await sequelize.query(
    ` SELECT* FROM shipment_product sp
LEFT JOIN shipment_product_lots spl
ON sp.shipment_product_id = spl.shipment_product_id AND spl.is_deleted = 0
WHERE shipment_id = $shipmentId AND sp.is_deleted = 0 AND spl.shipment_product_id IS NULL;`,
    {
      bind: shipmentId,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );
}

const getForestCompanyId = async (shipmentId, t) => {
  console.log("shipmentId", shipmentId)
  const res = await sequelize.query(
    ` SELECT linked_forest_key_id FROM shipment
WHERE shipment_id = $shipmentId AND is_deleted = 0;`,
    {
      bind: shipmentId,
      type: QueryTypes.SELECT,
      transaction: t,
    }
  );
  console.log("resresresres", res);
  return res[0].linked_forest_key_id;
}

const createForestShipment = async (value, t) => {
  return await sequelize.query(
    ` INSERT INTO shipment (shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
        seller_company_key_id, buyer_company_key_id, asset_id, is_shipped, shipment_date, is_received, received_date,
        created_by, created_date, modified_date)
VALUES ($shipment_id, $invoice_number, NOW(), $shipment_transport_mode, $shipment_description,
        $seller_company_key_id, $buyer_company_key_id, $asset_id, 1, NOW(), 1, NOW(), $created_by, $created_date, $created_date);`,
    {
      bind: value,
      type: QueryTypes.INSERT,
      transaction: t
    }
  );
}

const getShipmentIds = async () => {
  return await sequelize.query(`SELECT shipment_id, invoice_number from shipment WHERE is_csv=1;`, {
    type: QueryTypes.SELECT
  }
  );
}

const updateIsCsvFlag = async (value) => {
  return await sequelize.query(`UPDATE shipment SET is_csv=2 where shipment_id = $shipmentId`, {
    type: QueryTypes.UPDATE,
    bind: value
  }
  )
}

// DAO to update the flags in the DB, when the Blockchain is not working due to any reason
const updateBulkUploadFlagRevert = async (value) => {
  // is_csv flag details
  // 0 - Shipment placed from UI
  // 1 - Shipment placed from Bulk Upload and to be uploaded to blockchain
  // 2 - Shipment placed from Bulk Upload and successfully uploaded to Blockchain
  // 3 - Shipment placed from Bulk Upload and not uploaded to Blockchain due to any reason
  return await sequelize.query(`UPDATE shipment SET is_shipped=0, is_csv=3 where shipment_id = $shipmentId`, {
    type: QueryTypes.UPDATE,
    bind: value
  }
  )
}

const revertConsumedProductQuantitiesForPartillayCase = async (shipmentId, recQty, shippedQty, shipmentProductId, t) => {

  console.log('checkValue', shipmentId, recQty, shippedQty)
  await sequelize.query(
    `
    WITH total_consumed AS (
      SELECT 
        spl.consume_stock_lot_id AS stock_id, 
        SUM(spl.consume_product_qty) AS total_consumed_qty
      FROM shipment_product_lots AS spl
      WHERE spl.shipment_product_id IN (
        SELECT shipment_product_id
        FROM shipment_product
        WHERE shipment_id = $shipmentId AND shipment_product_id = $shipmentProductId AND is_deleted = 0
      ) AND spl.is_deleted = 0
      GROUP BY spl.consume_stock_lot_id
    )
    UPDATE stock_lots
    SET product_consume_qty = product_consume_qty - ((total_consumed.total_consumed_qty/$shippedQty) * $recQty)
    FROM total_consumed
    WHERE stock_lots.stock_lot_id = total_consumed.stock_id AND stock_lots.is_deleted = 0;
    `,
    {
      bind: { shipmentId, recQty, shippedQty, shipmentProductId },
      type: QueryTypes.UPDATE,
      transaction: t,
    }
  );
};

const updateFulfilledOrderProduct = async (orderId, productId, t) => {

  console.log('checkValue123', orderId, productId)
  await sequelize.query(
    `INSERT INTO temp_rec_ship
    (product_id, order_id, total)
VALUES ($productId, $orderId, 0);
    `,
    {
      bind: { orderId, productId },
      type: QueryTypes.INSERT,
      transaction: t,
    }
  );
};

const getBirlaFibreIdsByProductNames = async (productNames) => {
  console.log("productNames", productNames)
  const results = await sequelize.query(
    `SELECT bfn.id
  FROM product p
  INNER JOIN birla_fibre_names bfn
  ON p.birla_fibre_name = bfn.birla_fibre_name
  WHERE p.product_name IN (:productNames)`,
    {
      replacements: { productNames },
      type: QueryTypes.SELECT,
    }
  );
  const birlaFibreIds = results.map((result) => result.id);
  return birlaFibreIds;
}

const getPulpsByBirlaFibreIds = async (birlaFibreIds, shipmentDate) => {
  return await sequelize.query(
    `SELECT p.pulp_id, p.pulp_name, p.country, p.state, p.city, p.latitude, p.longitude, p.entity_type
  FROM pulp p
  INNER JOIN pulp_fibre_mapping pfm
  ON p.pulp_id = pfm.pulp_id 
  WHERE fibre_id IN (:birlaFibreIds) AND (
  (:shipmentDate BETWEEN pfm.start_date AND pfm.end_date)
  OR (pfm.end_date IS NULL AND :shipmentDate >= pfm.start_date)
)
`,
    {
      replacements: { birlaFibreIds, shipmentDate },
      type: QueryTypes.SELECT,
    }
  );
}

const getForestsByPulpId = async (pulpId, shipmentDate) => {
  return await sequelize.query(
    `SELECT f.forest_id, f.forest_name, f.country, f.state, f.city, f.latitude, f.longitude
  FROM forest f
  INNER JOIN forest_pulp_mapping fpm
  ON f.forest_id = fpm.forest_id 
  WHERE pulp_id = :pulpId AND (
  (:shipmentDate BETWEEN fpm.start_date AND fpm.end_date)
  OR (fpm.end_date IS NULL AND :shipmentDate >= fpm.start_date)
)
`,
    {
      replacements: { pulpId, shipmentDate },
      type: QueryTypes.SELECT,
    }
  );
}


export default {
  viewExtShipmentProduct,
  updateShipmentDocument,
  getShipmentProductsFromShipmentId,
  getTotalIncomingShipmentsCount,
  getTotalOutgoingShipmentsCount,
  checkShipmentProductDuplicate,
  updateShipmentProduct,
  checkCompanyPulp,
  updateShipment,
  cancelShipment,
  getShipmentOrderId,
  getShipmentPlacedVal,
  checkStockLotsCount,
  getCountFromStockTemp,
  updateStockFirst,
  getConsumeProductQty,
  updateStockSecond,
  updateOrderStatus,
  extVendorShipmentProductCount,
  extVendorShipmentCount,
  updateShipmentStatus,
  updateAddStockPlace,
  updateAddStockPlaceSecond,
  getStockLotProductId,
  getCountStockLotProduct,
  getshipmentProductLotId,
  updateConsumeProductQty,
  insertShipmentProductLots,
  deleteExtVendorShipment,
  deleteExtVendorShipmentProduct,
  deleteExtVendorShipmentProductFromExt,
  dropTempTableShipmentConsumeStockQty,
  createTempTableShipmentConsumeStockQty,
  getCountShipmentConsumeStock,
  getShipmentProductId,
  getShipmentProductCsvId,
  getShipmentTraceByOrderId,
  getAssetsId,
  getShipmentIdByInvoiceNumber,
  getShipmentIdByInvoiceNumberCsv,
  getAssetsIdForTrace,
  getShipmentLots,
  checkShipmentLotsBlank,
  checkProductLotsDuplicate,
  rejectShipment,
  getBuyerCompanyId,
  getBuyerCompanyBuId,
  getSellerCompanyBuId,
  getCompanyType,
  getShipmentProductIdValue,
  getLinkForestId,
  getShipmentCountIsAdded,
  getShipmentUploadDataCount,
  getShipmentUploadDataCountSecond,
  getShipmentUploadDataCountThird,
  getShipmentUploadDataCountFour,
  getSupplierCompanyId,
  getReceivedShipmentId,
  getStockLotId,
  getLinkOrderId,
  fetchShipmentUploadData,
  deleteShipmentDocument,
  deleteLinkedDocument,
  approveShipmentDoc,
  checkIsShipmentReceived,
  updateStockReturn,
  updateOrderStatusReturn,
  updateShipmentProductLot,
  getCountShipmentCertificateByShipmentId,
  getCertificateNumber,
  insertCertificateNumber,
  extVendorUpdate,
  getShipmentCreateDate,
  extVendorProductUpdate,
  getExportDocumentShipmentId,
  getShipmentDocument,
  getStockLotIdByShipmentId,
  updateShipmentRece,
  updateStockLot,
  getShipmentEmailUsers,
  updateShipmentProductReceQty,
  countShipmentProductLots,
  countProductsLots,
  countShipmentProducts,
  getShipmentIdByAssetsId,
  getVCompanyType,
  getProductTypeId,
  getVproductTypeId,
  getProductCountByProductName,
  getProductIdByProductName,
  getShipmentCreatedDate,
  getShipmentOrderProduct,
  getViewShipmentsIds,
  getTracerResult,
  getTracerGeoResult,
  getCountConsusmeShipmentIds,
  getCountShipmentProduct,
  getCountRecShipment,
  getProductDetailsRecShipment,
  getProductDetailsWithoutRecShipment,
  getProductDetailsWithShipmentId,
  getCompanyTypeShortNameFromCompanyId,
  checkIfShipmentExists,
  getStockLotIdFromShipmentId,
  getShipmentProductIdFromShipmentId,
  addShipmentProductFromForestProductMapping,
  getAssetIdFromShipmentId,
  getProductQuantityFromShipmentId,
  getPulpConversionFactorFromCompanyId,
  addExternalShipmentProduct,
  getShipmentProducts,
  getExternalVendorShipmentFromShipmentId,
  updateOrderStatusToFulfilledFromOrderId,
  getSumProductQuantity,
  getChildCompanyIdFromParentCompanyId,
  getSumOfProductQuantityFromShipmentProductByOrderId,
  getSumOfProductQuantityFromOrderProductByOrderId,
  getSumOfProductQuantityFromOrderProductByShipmentId,
  downloadIncomingShipments,
  updateShipmentProductOrderIdFromShipmentId,
  downloadOutgoingShipments,
  updateOrderStatusToPartiallyFulfilledFromShipmentId,
  getCompanyTypeFromCompanyId,
  updateShipmentLinkedStatus,
  getIncomingShipments,
  updateShipmentReceivedStatus,
  checkIfShipmentOrderExists,
  insertStockLotDataFromShipmentProductTableByShipmentId,
  getOrderIdFromShipmentId,
  getOutgoingShipments,
  getShipmentProductIdFromShipmentProductLotId,
  deleteShipmentProductLots,
  getReceivedStatusAndShippedStatusFromShipmentId,
  getPreviousModifiedDateFromShipmentId,
  getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId,
  getShipmentDetailsInvoice,
  getShipmentDetailsReceivedInvoice,
  getShipmentOrderIDShip,
  getShipmentCheckExist,
  getShipmentCheckExistTemp,
  getProductDetailsByOrderProduct,
  getProductDetailsByOrderProducts,
  getProductDetailsByOrderShipment,
  patchShipment,
  deleteShipment,
  deleteShipmentProducts,
  deleteShipmentLots,
  deleteFromOrderShipment,
  deleteFromShipment,
  deleteFromShipmentProduct,
  getShipmentProductId,
  deleteFromShipmentProductLots,
  CheckExistOrderShipment,
  OrderShipmentId,
  restoreOrderShipments,
  insertIntoOrderShipments,
  selectMaxValue,
  selectAssetID,
  linkedShipment,
  CheckExistShipmentProduct,
  insertIntoShipmentProduct,
  getShipmentProductLotsByShipmentId,
  getExternalShipmentDetails,
  getShipmentProductIdByProduct,
  insertIntoShipmentProductShipment,
  selectIsReceived,
  deleteShipmentProductLots,
  selectProductId,
  insertIntoTempRec,
  selectOrderId,
  insertIntoExtShipment,
  viewExtShipment,
  insertIntoShipment,
  checkDuplicateInvoiceShipment,
  checkExistCompanyRolesMapping,
  getUomWithoutType,
  getUomWithType,
  getNextIdToInsertShipmentId,
  getNextIdToInsertExternal,
  getNextIdToInsertExtVendorShipmentId,
  getBuyerCompanies,
  getCompanyBu, //,selectCreatedDate,getShipmentsProductByOrderId
  getOrderIdAndOrderNumberByCompanyKeyID,
  getBuyerOrders,
  getTotalBuyerOrderCount,
  deleteShipmentProductLotsByProductLotId,
  getMaxOrderShipmentId,
  getExternalShipmentDetailsById,
  generateOrder,
  getProductsToBeInsertedInGeneratedOrder,
  addProductsInGeneratedOrder,
  linkGeneratedOrderToShipment,
  getCountInsertIntoShipmentProduct, //getNewShipmentCount
  checkExistCompanyRolesMapping,
  getUomWithoutType,
  getUomWithType,
  getNextIdToInsertShipmentId,
  getNextIdToInsertExternal,
  getNextIdToInsertExtVendorShipmentId,
  getBuyerCompanies,
  getCompanyBu,
  insertIntoShipmentCsv,
  checkStockConsumeQtyCsv,
  totalConsumeProductQtyCsv,
  updateConsumeProductQtyCsv,
  updateStockConsumeProductQtyCsv,
  checkStockProductQtyCsv,
  getProductCategoryTypeId,
  checkProductExists,
  insertProduct, //,selectCreatedDate,getShipmentsProductByOrderId
  checkTotalReceiveQty,
  checkLinkedProduct, //getNewShipmentCount,
  checkSufficientStockAvailable,
  updateConsumedProductQuantities,
  revertConsumedProductQuantities,
  getProductAndLotsDataGroupByConsumedLotProductId,
  insertIntoShipmentFormula,
  checkInvoiceExists,
  getStockLotsByProductId,
  getProductCount,
  getProductUom,
  checkFibreNameExists,
  deleteShipmentProductsCsv,
  deleteShipmentProductsLotCsv,
  deleteShipmentCsv,
  generateOrderCsv,
  updateShipmentCsvStatus,
  getInvoiceNumberByShipmentId,
  getShipmentProductsForCsv,
  getShipmentProductsWithLotsByShipmentId,
  getShipmentProductsWithLotsFromShipmentId,
  checkDocumentExists,
  uploadShipmentQADocument,
  getStockLotsByProductIdGFMFFM,
  getStockLotsByProductIdBlend,
  getStockLotsByProductIdBlendGFM,
  insertIntoShipmentProductShipmentCsv,
  checkIsBuyerValid,
  insertShipmentProductCsv,
  getNextIdToInsertShipmentIdCsv,
  getShipmentProductIdCsv,
  insertShipmentProductLotsBulk,
  updateStockLots,
  getConsumedProductByProductName,
  getShippedShipments,
  getConsumeProductQtyTemp,
  getConsumeProductQtyByStock,
  updateStockTemp,
  getProductForBlockChain,
  linkManualPO,
  registerShipmentWithNoassetId,
  updateShipmentProductReceivedQuantities,
  updateReceivedQuantityInMultipleShipment,
  getProductsWithNoLotByShipmentId,
  createForestShipment,
  getForestCompanyId,
  getShipmentIds,
  updateIsCsvFlag,
  updateBulkUploadFlagRevert,
  revertConsumedProductQuantitiesBulkUpload,
  revertConsumedProductQuantitiesForPartillayCase,
  updateFulfilledOrderProduct,
  getViewShipmentsIdsForNotCompleted,
  getCompanyTypeWithShipmentId,
  getFibreProductName,
  getProductName,
  getBuyerCompanyIdEliminateDummyAccounts,
  getBirlaFibreIdsByProductNames,
  getPulpsByBirlaFibreIds,
  getForestsByPulpId,
};
