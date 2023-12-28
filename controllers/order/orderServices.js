import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';
import { getOrderEmailUsersDAO, checkOrderExistsDAO, checkOrderPlacedDAO, getOrderIdByOrderNumberDAO, updateOrderDAO, unlinkOrderDAO, deleteOrderDAO } from "./orderDAO.js";

// this query is user for vieworder bu order_id
const vieworderServices = async (orderid) => {
    const data = await sequelize.query(`SELECT 	o.order_id,o.order_number,
			o.order_company_key_id,
            vwc.company_name as order_company_name,
			o.supplier_company_key_id,
            vwc1.company_name as supplier_company_name,
			o.order_date,
            o.order_expected_date,
			o.order_description,
			o.order_status,	
            o2.order_number as linked_order_number,
			o.asset_id,
			o.created_date,
			o.created_by,
            o.is_linked,
            o.cancellation_date,
			o.cancellation_reason
		
	FROM orders o
    
		INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.supplier_company_key_id
        
		LEFT OUTER JOIN order_linking ol on ol.order_id = o.order_id AND ol.is_deleted=0
		LEFT OUTER JOIN orders o2 on o2.order_id = ol.linked_order_id
		WHERE o.order_id = ${orderid} 
            AND o.is_deleted=0;`);
    return data[0];
}
// this query is called for getting incoming orders
const getincomingorderServices = async (companykey_id, from_date,to_date,search_text,db_param_text,page_size,page_number) => {
    var totalRecords = 0
    console.log(totalRecords)
    var limitQuery = "";
    var searchQuery = "";
    const recordEndCount = page_number * page_size; // SETTING END COUNT
    const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT

    limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

    if (search_text != '') {
        searchQuery = ` AND (vwc.company_name like '%${search_text}%'
                        OR orders.order_number '%${search_text}%'
						OR orders.order_description '%${search_text}%'
					)`
        totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0 ${searchQuery} `)
        totalRecords = totalRecords[0][0].count
    } else {
        totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`)

        totalRecords = totalRecords[0][0].count
    }
    const checkOrderExists1 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_key_id=companykey_id
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=companyid`);



    const checkOrderExists = await sequelize.query(`SELECT  orders.order_id,
    orders.order_number,
    orders.supplier_company_key_id as receiver_company_key_id,
    orders.order_company_key_id as sender_company_key_id,
    vwc.company_name as receiver_company_name,
    vwc1.company_name as sender_company_name,
    vwc1.parent_company_id as sender_parent_company_id,
    pc.company_name as sender_parent_company_name,
    orders.order_date, orders.order_expected_date, orders.order_description,
    orders.order_status,
     (CASE
        WHEN order_status = 'Fulfilled' THEN 'Completed'
        WHEN order_status = 'Cancelled' THEN 'Cancelled'
        WHEN (
                 SELECT COUNT(shipment_id) FROM shipment
                    WHERE asset_id = orders.asset_id                            
                        AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                )>0 THEN 'In Progress'   
        ELSE 'Not Linked'
     END) AS shipment_status,
    orders.is_order_placed,
    orders.is_linked, orders.is_deleted, orders.is_cancelled,
    orders.is_fulfilled,orders.asset_id,orders.is_fulfilled_enabled,
    orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
    is_read

FROM orders

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   

WHERE
order_company_key_id IN (SELECT company_key_id FROM t_ordercompanykeyids) ${searchQuery}
AND orders.is_deleted = 0 ${limitQuery};`)

}

const getOrderEmailUsersService = async (order_id) => {
    return await getOrderEmailUsersDAO(order_id);

}

// Service to get the orderId by orderNumber
const getOrderIdByOrderNumberService = async (order_number, order_companykeyid) => {
    let orderid;
    const checkOrderExists = await checkOrderExistsDAO(order_number, order_companykeyid);
    if (checkOrderExists[0].count > 0) {
        const checkOrderPlaced = await checkOrderPlacedDAO(order_number, order_companykeyid);
        if (checkOrderPlaced[0].is_order_placed == 0) {
            orderid = await getOrderIdByOrderNumberDAO(order_number, order_companykeyid);
            orderid = orderid[0].order_id;
        }
        else {
            orderid = -1;
        }

    }
    else {
        orderid = 0;
    }
    return orderid;
}

const getOrderTraceService = async (linked_orderid) => {
    await sequelize.query('CREATE TEMPORARY TABLE IF NOT EXISTS tbl_orderids (order_id INT, is_read INT)');
   // await sequelize.query('CREATE TEMPORARY TABLE IF NOT EXISTS tbl_linked_orderids (order_id INT, is_read INT)');
    await sequelize.query('INSERT INTO tbl_orderids (order_id, is_read) VALUES ($1, 0)', {
        bind: [linked_orderid],
        type: QueryTypes.INSERT,
    });

    let bRunLoop = 1;

    while (bRunLoop === 1) {

        const linkedOrderIds = await sequelize.query(`
        SELECT order_id, 0 as is_read FROM order_linking
        WHERE linked_order_id IN (SELECT DISTINCT order_id FROM tbl_orderids WHERE is_read = 0) AND is_deleted = 0
      `, { type: QueryTypes.SELECT });

        if (linkedOrderIds && linkedOrderIds.length > 0) {

            const checkExists = linkedOrderIds.length;
            console.log("linkedOrderIds", linkedOrderIds);
            let data = linkedOrderIds[0];

            await sequelize.query('UPDATE tbl_orderids SET is_read = 1', { type: QueryTypes.UPDATE });
            await sequelize.query('INSERT INTO tbl_orderids (order_id, is_read) VALUES ($1, $2)', {
                bind: [data.order_id, data.is_read],
                type: QueryTypes.INSERT,
            });
          //  await sequelize.query('DELETE FROM tbl_linked_orderids', { type: QueryTypes.DELETE });
            bRunLoop = 1;
        } else {
            await sequelize.query('UPDATE tbl_orderids SET is_read = 1', { type: QueryTypes.UPDATE });
            bRunLoop = 0;
        }
    }
    return await sequelize.query(` SELECT 
        o.order_id,
        o.order_number,
        vwc1.company_name as order_company_name,
        vwc1.company_type_name as order_company_type_name,
        o2.order_number as linked_order_number,
        vwc2.company_name as supplier_company_name,
        vwc2.company_type_name as supplier_company_type_name

        FROM orders o
        LEFT OUTER JOIN order_linking ol ON ol.order_id = o.order_id
        LEFT OUTER JOIN orders o2 ON o2.order_id = ol.linked_order_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.order_company_key_id
        INNER JOIN vw_companies vwc2 ON vwc2.company_key_id = o.supplier_company_key_id

        WHERE o.order_id IN (SELECT distinct order_id FROM tbl_orderids
                    WHERE is_read=1 and order_id is not null) 
        AND o.is_cancelled=0 AND o.is_deleted=0;`,
        { type: QueryTypes.SELECT });
}

// Service to update the order
const updateOrderService = async (data) => {
    await updateOrderDAO(data)
    return [1];
}

// Service to update the products in an Oder
const updateOrderProductService = async (order_productid, companykey_id, productname, productdescription, productid, productqty, productuom, p_GLM, p_MPG, blendpercentage, user_id, p_GPG) => {
    const CheckExists1 = await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $1 AND cr.company_role_shortname = 'GM'`,
        {
            bind: [companykey_id],
            type: QueryTypes.SELECT
        }
    );
    console.log("CheckExists1", CheckExists1)
    if (CheckExists1[0].count === 0) {
        p_GLM = null;
        p_MPG = null;
    }
    const CheckExists2 = await sequelize.query(`SELECT COUNT(*)
    FROM company_roles_mapping crm
    INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
    WHERE company_key_id = $1 AND cr.company_role_shortname in ('FK','YD')`,
        {
            bind: [companykey_id],
            type: QueryTypes.SELECT
        }
    );
    console.log("CheckExists2", CheckExists2);
    if (CheckExists2[0].count === 0) {
        p_GPG = null;
    }

    if (productid === '') {
        await addProductByProductNameService(companykey_id, productname, productdescription, productuom, user_id);
    }

    if (productid != '0') {
        await sequelize.query(`UPDATE order_product
        SET product_qty = $1,
            product_id = $2,
            product_description = $3,
            product_uom = $4,
            GLM = $5,
            MPG = $6,
            GPG = $7,
            blend_percentage = $8,
            modified_by = $9,
            modified_date = now()
        WHERE order_product_id = $10`,
            {
                bind: [productqty, productid, productdescription, productuom, p_GLM, p_MPG, p_GPG, blendpercentage, user_id, order_productid],
                type: QueryTypes.UPDATE
            }
        );
        return [1];
    } else {
        return [0];
    }
}

// Service to unlink the order
const unlinkOrderService = async (orderid, ordercompany_key_id, user_id) => {
    await unlinkOrderDAO(user_id, orderid, ordercompany_key_id);
    return [1];
}

// Service to delete Order
const deleteOrderService = async (orderId, user_id) => {
    await deleteOrderDAO([orderId, user_id])
    return [orderId, 1]
}

// Service to delete Order
const deleteOrderProductService = async (orderproduct_id, user_id) => {
    await sequelize.query(`UPDATE order_product
    SET is_deleted = 1,
        modified_date = now(),
        modified_by = $2
WHERE order_product_id = $1`, {
    bind: [orderproduct_id, user_id],
    type: QueryTypes.UPDATE
})
    return [orderproduct_id, 1]
}

//to check whether the shipment is started or not 
const isOrderShipmentStartedService= async (orderid)=>{
    const response = await sequelize.query(`SELECT COUNT(*) FROM order_shipments
    WHERE 	order_id = ${orderid}
            AND is_deleted = 0;`)
    return response[0][0].count;
}

export {
    getincomingorderServices, vieworderServices, getOrderEmailUsersService, getOrderIdByOrderNumberService, getOrderTraceService, updateOrderService, updateOrderProductService, unlinkOrderService, deleteOrderService, deleteOrderProductService, isOrderShipmentStartedService
};