import sequelize from "../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import { getOrderEmailUsers, checkOrderExists, checkOrderPlaced, getOrderIdByOrderNumber, updateOrder, unlinkOrder, deleteOrder, deleteOrderProduct, checkIsGarmenter, checkIsFlatknitterOrYarnDyeing, updateOrderProduct, getOrderLinkingId,
         updateOrderLinking, insertOrderLinking, getId,  getTotalIncomingRecords, getTotalOutgoingRecords, getIncomingOrders, getOutgoingOrders, cancelOrder, placeOrder, getOrderCompanyKeyId, getAssetIdByLinkedId, updateOrderForLinkOrder,
         checkIsOrderExists } from "./orderDAO.js";
// import { UomDTO } from "../../utils/DTO/uomDTO.js";
import { UomDTOMapper } from "../../utils/dtoMappers/uomDTOMapper.js"
import { CompanyViewsDTOMapper } from "../../utils/dtoMappers/companyViewsDTOMapper.js"
import { getNextIdtoInsert } from "../../helpers/commonFunctions.js";
import {ORDERS} from "../../helpers/commonStrings.js"
// import { CompanyViewsDTO } from "../../utils/DTO/companyViewsDTO.js";

// this query is user for vieworder bu order_id
const viewOrderServices = async (orderid) => {
  const data = await sequelize.query(`SELECT 	o.order_id,o.order_number,
			o.order_company_key_id,
            vwc.company_name as orderCompanyName,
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
            // const result = data[0].map((data) => {new CompanyViewsDTO(data).getViewOrderDetails();
            //   new CompanyViewsDTO(data).setOrderDetails(data)}
            // );
            // const result = CompanyViewsDTOMapper.getOrderDetails(data[0]);
//  return result;
  return data[0];
};
const getoutgoingordersServices = async (
  companykey_id,
  from_date,
  to_date,
  search_text,
  db_param_text,
  page_size,
  page_number
) => {
  console.log("Furkhan", search_text);
  var totalRecords = 0;
  console.log(totalRecords);
  var limitQuery = "";
  var searchQuery = "";
  var dateQuery = "";
  var db_param_text = "";
  var paramquery = "";
  const recordEndCount = page_number * page_size; // SETTING END COUNT
  const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT
  var dateQuery = "";

  limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}`; // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  const companyid = await sequelize.query(
    `SELECT company_id FROM vw_companies WHERE company_key_id=${companykey_id}`
  );
  console.log("khanssssss", companyid);
  if (db_param_text != "") {
    paramquery = `OR (
            order_stage = db_param_text 
            AND (	chk_order_expecteddate IS NULL 
                    OR (orders.order_expected_date < now())
                )
        )`;
  }
  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  if (search_text != "") {
    searchQuery = ` AND (vwc.company_name like '%${search_text}%' OR orders.order_number like '%${search_text}%'
						OR orders.order_description like '%${search_text}%'
					)`;
    totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id where order_company_key_id = ${companykey_id} and orders.is_deleted=0 ${searchQuery} `);
    totalRecords = totalRecords[0][0].count;
  } else {
    totalRecords = await sequelize.query(
      `SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`
    );

    totalRecords = totalRecords[0][0].count;
  }
  const checkOrderExists1 =
    await sequelize.query(` SELECT company_key_id FROM vw_companies WHERE company_key_id=${companykey_id}
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=${companyid[0][0].company_id}`);

  console.log("ORDER_COMPANY_KEY_ID", checkOrderExists1[0][0].company_key_id);

  const checkOrderExists =
    await sequelize.query(`    SELECT     orders.order_id,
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
order_company_key_id IN ( ${checkOrderExists1[0][0].company_key_id} ) ${searchQuery} ${dateQuery} ${paramquery}
AND orders.is_deleted = 0 ${limitQuery};`);
  return checkOrderExists[0];
};

// Service for getting incoming orders
const getIncomingOrderService = async ( companyKeyId, fromDate='', toDate='', searchText='', dbParamText='', action='', pageSize = 12, pageNumber = 1 ) => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  //  console.log("companyId",companyId);
    const orderCompanyKeyIdArray = await getOrderCompanyKeyId({ companyKeyId });
    const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
    const totalRecords = await getTotalIncomingRecords({ orderCompanyKeyIds });
  if(orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD){
    return await getIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, "pageSize":totalRecords , "recordStartCount":0 });
  }
  else if(orderCompanyKeyIds){
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
    return await getIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize , recordStartCount });
  }
   
}

const getOutgoingOrderService = async ( companyKeyId, fromDate='', toDate='', searchText='', dbParamText='', action='', pageSize = 12, pageNumber = 1 ) => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  //  console.log("companyId",companyId);
    const orderCompanyKeyIdArray = await getOrderCompanyKeyId({ companyKeyId });
    const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
    const totalRecords = await getTotalOutgoingRecords({ orderCompanyKeyIds });
  if(orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD){
    return await getOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, "pageSize":totalRecords , "recordStartCount":0 });
  }
  else if(orderCompanyKeyIds){
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
    return await getOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize , recordStartCount });
  }
   
}

const getincomingorderServices = async (
  companykey_id,
  from_date,
  to_date,
  search_text,
  db_param_text,
  page_size,
  page_number
) => {
  var totalRecords = 0;
  console.log(totalRecords);
  var limitQuery = "";
  var searchQuery = "";
  var dateQuery = "";
  var db_param_text = ""; // why is this used?
  var paramquery = "";
  const recordEndCount = page_number * page_size; // SETTING END COUNT
  const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM END COUNT
  var dateQuery = "";

  limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}`; // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  if (db_param_text != "") {
    paramquery = `OR (
            order_stage = 'db_param_text' 
            AND (	chk_order_expecteddate IS NULL 
                    OR (orders.order_expected_date < now())
                )
        )`;
  }
  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  if (search_text != "") {
    searchQuery = ` AND (vwc.company_name like '%${search_text}%' OR orders.order_number like '%${search_text}%'
						OR orders.order_description like '%${search_text}%'
					)`;
    totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id where order_company_key_id = ${companykey_id} and orders.is_deleted=0 ${searchQuery} `);
    totalRecords = totalRecords[0][0].count;
  } else {
    totalRecords = await sequelize.query(
      `SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`
    );

    totalRecords = totalRecords[0][0].count;
  }
  const checkOrderExists1 =
    await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_key_id=${companykey_id}
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=${companykey_id}`);

  console.log("ORDER_COMPANY_KEY_ID", checkOrderExists1[0][0].company_key_id);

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
order_company_key_id IN ( ${checkOrderExists1[0][0].company_key_id} ) ${searchQuery} ${dateQuery} ${paramquery}
AND orders.is_deleted = 0 ${limitQuery};`);
  return checkOrderExists[0];
};

// this query is used to get the new record count getorderproduct
const getneworderServices = async (company_keyid) => {
  const data = await sequelize.query(`SELECT COUNT(*) FROM orders
    WHERE supplier_company_key_id = ${company_keyid} AND is_deleted=0
        AND is_read = 0 AND (orders.order_status != 'Open');`);
  return data[0];
};
const getproducttypeServices = async () => {
  const data =
    await sequelize.query(`SELECT product_type.product_type_id, product_type.product_type_name FROM product_type where is_deleted=0;`);
  return data[0];
};

const getorderproductServices = async (orderid) => {
  const orderprodct =
    await sequelize.query(`SELECT op.order_product_id, p.product_id,p.product_name, op.product_description, p.product_type_id, op.product_uom,op.product_qty, op.GLM, op.MPG, op.blend_percentage, op.GPG
FROM order_product op INNER JOIN product p ON p.product_id= op.product_id WHERE op.order_id = ${orderid} AND op.is_deleted = 0;`);
  return orderprodct[0];
};
const getproductcategoryServices = async () => {
  const data = await sequelize.query(
    `SELECT product_category_id, product_category_name FROM product_category WHERE is_deleted=0;`
  );
  return data[0];
};
const updateorderreadServices = async (orderid) => {
  const data = await sequelize.query(`UPDATE orders SET is_read = 1 WHERE order_id = ${orderid};`);
  return data[0];
};

const getAllGarmentTypeServices = async () => {
  const data = await sequelize.query(
    `SELECT garment_type_id,garment_type FROM garment_type GT WHERE GT.is_deleted = 0;`
  );
  return data[0];
};

const getalllablelistServices = async () => {
  const data = await sequelize.query(
    `SELECT label_id, label_name FROM label_list LL WHERE LL.is_deleted = 0;`
  );
  return data[0];
};

const gettagrequeststatusServices = async (value) => {
  const data = await sequelize.query(
    `SELECT tag_id FROM tagging_request WHERE order_id = $ID;` ,
  {
      bind: value,
      type: QueryTypes.SELECT
  }
  );
  return data[0];
};

const getsuppliercompaniesServices = async (company_keyid) => {
  const data =
    await sequelize.query(`  SELECT DISTINCT vwc.company_key_id,vwc.company_name, vwc.company_type_shortname , vwc.company_type_name 
    FROM vw_companies vwc 
    INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
    INNER JOIN company c ON c.company_id = vwc.company_key_id
    WHERE crm.company_role_id IN (
                        
                        SELECT access_company_type_id FROM company_type_access_map 
                            WHERE company_type_id IN (
                                
                                SELECT company_role_id FROM company_roles_mapping 
                                    WHERE company_key_id=${company_keyid})
                    ) 
            AND vwc.company_name is not null 
            AND  c.is_active = 1
        ORDER BY company_name;`);
  return data[0];
};

const cancelOrderService = async (value) => {
  return await cancelOrder(value);
};

const getsuppliertypeServices = async (company_keyid) => {
  const data =
    await sequelize.query(`SELECT DISTINCT  vwc.company_type_name , vwc.company_type_id
    FROM vw_companies vwc 
    INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
    WHERE crm.company_role_id IN (
                        -- what all company types can be accessed by company (as per defined company roles)
                        SELECT access_company_type_id FROM company_type_access_map 
                            WHERE company_type_id IN (
                                -- get defined company roles from table company_roles_mapping
                                SELECT company_role_id FROM company_roles_mapping 
                                    WHERE company_key_id=${company_keyid}));`);
  return data[0];
};

const createtagrequestService = async (
  company_keyid,
  orderid,
  ordernumber,
  quantityrequest,
  labelid,
  styleno,
  p_color,
  p_remarks,
  fibre_name,
  p_garment_type,
  gst_no,
  p_address,
  p_pincode,
  person_name,
  csvemail,
  person_no,
  user_id
) => {
  let date_ob = new Date();

  // current date
  // adjust 0 before single digit date
  let date = ("0" + date_ob.getDate()).slice(-2);

  // current month
  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  // current year
  let year = date_ob.getFullYear();

  // current hours
  let hours = date_ob.getHours();

  // current minutes
  let minutes = date_ob.getMinutes();

  // current seconds
  let seconds = date_ob.getSeconds();

  // prints date in YYYY-MM-DD format
  console.log(year + "-" + month + "-" + date);

  // prints date & time in YYYY-MM-DD HH:MM:SS format
  console.log(
    "assetid",
    year +
      "-" +
      month +
      "-" +
      date +
      " " +
      hours +
      ":" +
      minutes +
      ":" +
      seconds
  );

  // prints time in HH:MM format
  const id = await sequelize.query(`SELECT MAX(tag_id) from tagging_request;`);
  const brand_comp_id1 = await sequelize.query(
    `Select order_company_key_id from orders Where order_id = ${orderid};`
  );
  // const moment = moment().format('yyyy-mm-dd:hh:mm:ss');
  const brand_comp_id = brand_comp_id1[0][0].order_company_key_id;
  console.log("brand_comp_id", brand_comp_id);
  const assetid1 = await sequelize.query(
    `Select asset_id from orders Where order_id = ${orderid};`
  );
  const assetid = assetid1[0][0].asset_id;
  //console.log('assetid',new Date().toISOString().slice(0,10))
  // const date1 = new Date().toISOString().slice(0,10)
  const date1 =
    year +
    "-" +
    month +
    "-" +
    date +
    " " +
    hours +
    ":" +
    minutes +
    ":" +
    seconds;
  const tagid = id[0][0].max + 1;
  //const company_key_id = 2626
  // console.log('USER ID',user_id,'company_key_id',company_key_id)

  const res =
    await sequelize.query(`INSERT INTO tagging_request (tag_id, order_id, order_number, order_company_key_id,brand_company_key_id,asset_id,quantity_requested,
     label , style_no,fibre, color,remarks,garment_type, gst,address,pincode,contact_no,contact_name,email,created_date,created_by) VALUES (${tagid}, '${orderid}', '${ordernumber}', '${company_keyid}', '${brand_comp_id}', '${assetid}',${quantityrequest},'${labelid}', 
   '${styleno}', '${fibre_name}', ${p_color}, ${p_remarks},${p_garment_type}, ${gst_no},${p_address}, ${p_pincode},${person_no}, 
   ${person_name}, ${csvemail},'${date1}', ${user_id});`);
  //     (tagid, orderid, ordernumber , company_keyid,brand_comp_id , assetid, quantityRequest ,
  //labelid , styleno ,fibre_name, p_color, p_remarks ,
  //	 p_garment_type,gst_no, p_address, p_pincode, person_no, person_name, csvEmail, now(), user_id );

  return { data: res };
};
const fulfilledorderServices = async (value) => {
  let date_ob = new Date();

  // current date
  // adjust 0 before single digit date
  let date = ("0" + date_ob.getDate()).slice(-2);

  // current month
  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  // current year
  let year = date_ob.getFullYear();

  // current hours
  let hours = date_ob.getHours();

  // current minutes
  let minutes = date_ob.getMinutes();

  // current seconds
  let seconds = date_ob.getSeconds();

  // prints date in YYYY-MM-DD format
  console.log(year + "-" + month + "-" + date);

  // prints date & time in YYYY-MM-DD HH:MM:SS format
  console.log(
    "assetid",
    year +
      "-" +
      month +
      "-" +
      date +
      " " +
      hours +
      ":" +
      minutes +
      ":" +
      seconds
  );
  const date1 =
    year +
    "-" +
    month +
    "-" +
    date +
    " " +
    hours +
    ":" +
    minutes +
    ":" +
    seconds;
  const data = await sequelize.query(`UPDATE orders
    SET is_fulfilled = 1,
       order_status = 'Fulfilled',
       fulfilled_date='${date1}', 
       modified_by = ${value.userid} , 
        modified_date =' ${date1}'
  WHERE order_id = ${value.orderId};`);
  return data[0];
};

const dashboardgetordersServices = async (from_date, to_date) => {
  var dateQuery = "";

  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` Where (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  //const totalRecords = await sequelize.query (`SELECT count(*) from orders`)

  const data = await sequelize.query(`SELECT  orders.order_number,      
    vwc.company_name as buyer_company_name,
    orders.order_date, orders.order_expected_date, 
    orders.order_description,
    order_status,
    vwc1.company_name as supplier_company_name
FROM orders 
INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id ${dateQuery} Order by orders.created_date DESC;`);
  return data;
};

const getincomingordersdownloadServices = async (
  companykey_id,
  from_date,
  to_date,
  search_text,
  db_param_text
) => {
  console.log("Furkhan", search_text);
  var totalRecords = 0;
  console.log(totalRecords);
  var limitQuery = "";
  var searchQuery = "";
  var dateQuery = "";
  var db_param_text = "";
  var paramquery = "";
  // const recordEndCount = page_number * page_size; // SETTING END COUNT
  // const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT
  var dateQuery = "";

  // limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  const checkOrderExists1 =
    await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_key_id=${companykey_id}
	UNION
	SELECT company_key_id FROM vw_companies WHERE parent_company_id=${companykey_id}`);
  if (db_param_text != "") {
    paramquery = `OR (
            order_stage = db_param_text 
            AND (	chk_order_expecteddate IS NULL 
                    OR (orders.order_expected_date < now())
                )
        )`;
  }
  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  if (search_text != "") {
    searchQuery = ` AND (vwc.company_name like '%${search_text}%' 
                        OR orders.order_number like '%${search_text}%'
						OR orders.order_description like '%${search_text}%'
					)`;
    totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
INNER JOIN order_product op ON op.order_id = orders.order_id AND op.Is_deleted=0
INNER JOIN product p ON p.product_id = op.product_id

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
left outer join order_linking ol on orders.order_id=ol.linked_order_id AND ol.is_deleted=0
left outer join orders o on o.order_id=ol.order_id

WHERE 
    orders.supplier_company_key_id IN (${checkOrderExists1[0][0].company_key_id})and orders.is_deleted=0 ${searchQuery} `);
    totalRecords = totalRecords[0][0].count;
  } else {
    totalRecords = await sequelize.query(
      `SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`
    );

    totalRecords = totalRecords[0][0].count;
  }

  console.log("ORDER_COMPANY_KEY_ID", checkOrderExists1[0][0].company_key_id);

  const checkOrderExists =
    await sequelize.query(`SELECT 	orders.order_id,orders.order_number, 
    ol.order_id as linked_order_id, o.order_number as linked_order_number,
    orders.supplier_company_key_id as receiver_company_key_id,
    orders.order_company_key_id as sender_company_key_id, 
    vwc.company_name as sender_company_name,
    vwc1.company_name as receiver_company_name,
    vwc1.parent_company_id as receiver_parent_company_id,
    pc.company_name as receiver_parent_company_name,
    orders.order_date, 
    orders.order_description,  
    orders.order_status,
    (CASE 
        WHEN orders.order_status = 'Fulfilled' THEN 'Completed'
        WHEN orders.order_status = 'Cancelled' THEN 'Cancelled'
        WHEN (
                SELECT COUNT(shipment_id) FROM shipment 
                    WHERE asset_id = orders.asset_id 							
                        AND is_shipped=1 AND Is_deleted=0 AND is_cancelled=0
                )>0 THEN 'In Progress'	
        ELSE 'Not Linked'
     END) AS order_stage,
    orders.is_order_placed,
    orders.is_linked, 
    orders.is_deleted, 
    orders.is_cancelled, 
    orders.asset_id,
    orders.created_date, 
    orders.created_by, 
    orders.modified_date, 
    orders.modified_by,
    orders.is_read,
    orders.order_expected_date,
    p.product_name,
    op.product_description,
    op.product_qty,
    op.product_uom,
    op.blend_percentage,
    op.GLM,
    op.MPG,
    op.GPG


FROM orders

INNER JOIN order_product op ON op.order_id = orders.order_id AND op.Is_deleted=0
INNER JOIN product p ON p.product_id = op.product_id

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
left outer join order_linking ol on orders.order_id=ol.linked_order_id AND ol.is_deleted=0
left outer join orders o on o.order_id=ol.order_id
WHERE
orders.order_company_key_id IN ( ${checkOrderExists1[0][0].company_key_id} ) ${searchQuery} ${dateQuery} ${paramquery}
AND orders.is_deleted = 0 
AND (orders.order_status != 'Open')${limitQuery};`);
  return checkOrderExists[0];
};

// const getoutgoingordersServices = async (
//   companykey_id,
//   from_date,
//   to_date,
//   search_text,
//   db_param_text,
//   page_size,
//   page_number
// ) => {
//   console.log("Furkhan", search_text);
//   var totalRecords = 0;
//   console.log(totalRecords);
//   var limitQuery = "";
//   var searchQuery = "";
//   var dateQuery = "";
//   var db_param_text = "";
//   var paramquery = "";
//   const recordEndCount = page_number * page_size; // SETTING END COUNT
//   const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT
//   var dateQuery = "";

//   limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}`; // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

//   const companyid = await sequelize.query(
//     `SELECT company_id FROM vw_companies WHERE company_key_id=${companykey_id}`
//   );
//   console.log("khanssssss", companyid);
//   if (db_param_text != "") {
//     paramquery = `OR (
//             order_stage = db_param_text 
//             AND (	chk_order_expecteddate IS NULL 
//                     OR (orders.order_expected_date < now())
//                 )
//         )`;
//   }
//   if (
//     from_date != "" &&
//     from_date != null &&
//     to_date != "" &&
//     to_date != null
//   ) {
//     dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
//         AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
//   }

//   if (search_text != "") {
//     searchQuery = ` AND (vwc.company_name like '%${search_text}%' OR orders.order_number like '%${search_text}%'
// 						OR orders.order_description like '%${search_text}%'
// 					)`;
//     totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
// INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
// INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
// LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id where order_company_key_id = ${companykey_id} and orders.is_deleted=0 ${searchQuery} `);
//     totalRecords = totalRecords[0][0].count;
//   } else {
//     totalRecords = await sequelize.query(
//       `SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`
//     );

//     totalRecords = totalRecords[0][0].count;
//   }
//   const checkOrderExists1 =
//     await sequelize.query(` SELECT company_key_id FROM vw_companies WHERE company_key_id=${companykey_id}
//     UNION
//     SELECT company_key_id FROM vw_companies WHERE parent_company_id=${companyid[0][0].company_id}`);

//   console.log("ORDER_COMPANY_KEY_ID", checkOrderExists1[0][0].company_key_id);

//   const checkOrderExists =
//     await sequelize.query(`    SELECT     orders.order_id,
//     orders.order_number,
//     orders.supplier_company_key_id as receiver_company_key_id,
//     orders.order_company_key_id as sender_company_key_id,
//     vwc.company_name as receiver_company_name,
//     vwc1.company_name as sender_company_name,
//     vwc1.parent_company_id as sender_parent_company_id,
//     pc.company_name as sender_parent_company_name,
//     orders.order_date, orders.order_expected_date, orders.order_description,
//     orders.order_status,
//      (CASE
//         WHEN order_status = 'Fulfilled' THEN 'Completed'
//         WHEN order_status = 'Cancelled' THEN 'Cancelled'
//         WHEN (
//                  SELECT COUNT(shipment_id) FROM shipment
//                     WHERE asset_id = orders.asset_id                            
//                         AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
//                 )>0 THEN 'In Progress'   
//         ELSE 'Not Linked'
//      END) AS shipment_status,
//     orders.is_order_placed,
//     orders.is_linked, orders.is_deleted, orders.is_cancelled,
//     orders.is_fulfilled,orders.asset_id,orders.is_fulfilled_enabled,
//     orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
//     is_read

// FROM orders

// INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
// INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
// LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id  

// WHERE
// order_company_key_id IN ( ${checkOrderExists1[0][0].company_key_id} ) ${searchQuery} ${dateQuery} ${paramquery}
// AND orders.is_deleted = 0 ${limitQuery};`);
//   return checkOrderExists[0];
// };

const getoutgoingordersdownloadServices = async (
  companykey_id,
  from_date,
  to_date,
  search_text,
  db_param_text
) => {
  console.log("Furkhan", search_text);
  var totalRecords = 0;
  console.log(totalRecords);
  var limitQuery = "";
  var searchQuery = "";
  var dateQuery = "";
  var db_param_text = "";
  var paramquery = "";
  // const recordEndCount = page_number * page_size; // SETTING END COUNT
  // const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT
  var dateQuery = "";

  // limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  const companyid = await sequelize.query(
    `SELECT company_id FROM vw_companies WHERE company_key_id=${companykey_id}`
  );
  if (db_param_text != "") {
    paramquery = `OR (
            order_stage = db_param_text 
            AND (	chk_order_expecteddate IS NULL 
                    OR (orders.order_expected_date < now())
                )
        )`;
  }
  if (
    from_date != "" &&
    from_date != null &&
    to_date != "" &&
    to_date != null
  ) {
    dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
        AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
  }

  if (search_text != "") {
    searchQuery = ` AND (vwc.company_name like '%${search_text}%' OR orders.order_number like '%${search_text}%'
						OR orders.order_description like '%${search_text}%'
					)`;
    totalRecords = await sequelize.query(`SELECT count(*) FROM orders 
INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id where order_company_key_id = ${companykey_id} and orders.is_deleted=0 ${searchQuery} `);
    totalRecords = totalRecords[0][0].count;
  } else {
    totalRecords = await sequelize.query(
      `SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`
    );

    totalRecords = totalRecords[0][0].count;
  }
  const checkOrderExists1 =
    await sequelize.query(` SELECT company_key_id FROM vw_companies WHERE company_key_id=${companykey_id}
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=${companyid[0][0].company_id}`);

  console.log("ORDER_COMPANY_KEY_ID", checkOrderExists1[0][0].company_key_id);

  const checkOrderExists = await sequelize.query(` SELECT 	orders.order_id, 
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
                        AND is_shipped=1 AND Is_deleted=0 AND is_cancelled=0
                )>0 THEN 'In Progress'	
        ELSE 'Not Linked'
     END) AS shipment_status,
    orders.is_order_placed,
    orders.is_linked, orders.is_deleted, orders.is_cancelled, orders.asset_id,
    orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
    is_read,
    p.product_name,
    op.product_description,
    op.product_qty,
    op.product_uom,
    op.blend_percentage,
    op.GLM,
    op.MPG,
    op.GPG

FROM orders

INNER JOIN order_product op ON op.order_id = orders.order_id AND op.Is_deleted=0
INNER JOIN product p ON p.product_id = op.product_id

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id  
WHERE
order_company_key_id IN ( ${checkOrderExists1[0][0].company_key_id} ) ${searchQuery} ${dateQuery} ${paramquery}
AND orders.is_deleted = 0;`);
  return checkOrderExists[0];
};
const placeOrderService = async (value) => {
    await placeOrder(value);
    await updateorderprocessflowServices(value.orderId, value.orderCompanyKeyId, value.userId);
  return 1;
};
const updateorderprocessflowServices = async (orderid,ordercompany_key_id,user_id,) => {
  var order_std_qty_meter=0 ;
  var order_std_qty_kg  =0;
  
  var order_std_qty_pieces=0;
  
  var avgGLM =0;
  var avgMPG =0;
  var avgGPG =0;
  var linked_orderid =0;
  var process_loss_factor =0;
  var data1 =
    await sequelize.query(`SELECT company_type_shortname FROM vw_companies 
        WHERE company_key_id=${ordercompany_key_id}`);
        var companytype_shortname =  data1[0][0].company_type_shortname;

  if ( companytype_shortname != "BR" &&companytype_shortname != "BC" && companytype_shortname != "TR") {
    if ((companytype_shortname == "GM")) {
  
      const data2 =
        await sequelize.query(`SELECT (CASE WHEN product_uom = 'Meter' THEN SUM(product_qty)
                                                WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GLM)
                                                WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000)*1000)/GLM)
                                                WHEN product_uom = 'Pieces' THEN SUM(product_qty * MPG)
                                         else 0
                                                END
                                        ) 
                                    FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
                                    var order_std_qty_meter = data2[0][0].case;
     console.log("product_uom", data2[0][0].case)
      const data3 = await sequelize.query (`SELECT (CASE    WHEN product_uom = 'Meter' THEN SUM(((product_qty * GLM)/1000))
                                    WHEN product_uom = 'kg' THEN SUM(product_qty)
                                    WHEN product_uom = 'Metric Ton' THEN SUM(product_qty*1000)
                                    WHEN product_uom = 'Pieces' THEN SUM((product_qty * MPG * GLM)/1000)
                             END
                            )
                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
                        var order_std_qty_kg = data3[0][0].case;  
                       // console.log("product_uom", data2)
      const avgGLM = (order_std_qty_kg * 1000) / order_std_qty_meter;

      const data4 = await sequelize.query (`SELECT (CASE    WHEN product_uom = 'Meter' THEN SUM((product_qty/MPG))
                                    WHEN product_uom = 'kg' THEN SUM(((product_qty*1000)/GLM)/MPG)
                                    WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000*1000)/GLM)/MPG)
                                    WHEN product_uom = 'Pieces' THEN SUM(product_qty)
                             END
                            )
                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
                        console.log("product_uom", data2)
                        const order_std_qty_pieces = data4[0][0].case;  
var avgMPG = (order_std_qty_meter/order_std_qty_pieces);
is_valid_entry = 1;
        
console.log("product_uom", data2)
    }
    else if (companytype_shortname == 'IP') 
    {
 await updateIPorderprocessflowServices(orderid, ordercompany_keyid, user_id, order_std_qty_meter, order_std_qty_kg, avgGLM, avgMPG);
            
        if (order_std_qty_meter != null && order_std_qty_kg != null) {
        is_valid_entry = 1;
         }
        }
         else if (companytype_shortname == 'FK')
         {

           const data5 = await sequelize.query (`SELECT (CASE  WHEN product_uom = 'kg' THEN SUM(product_qty)
                                                    WHEN product_uom = 'Metric Ton' THEN SUM(product_qty*1000)
                                                    WHEN product_uom = 'Pieces' THEN SUM((product_qty * GPG)/1000)
                                             END
                                            )
                                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
          const order_std_qty_kg = data5[0][0].case;
           const data6 = await sequelize.query (`SELECT (CASE WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GPG)
                                                    WHEN product_uom = 'Metric Ton' THEN SUM((product_qty*1000*1000)/GPG)
                                                    WHEN product_uom = 'Pieces' THEN SUM(product_qty)
                                             END
                                            )
                                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
          const order_std_qty_pieces = data6[0][0].case;
           var avgGPG = (order_std_qty_kg * 1000)/order_std_qty_pieces;

          var  is_valid_entry = 1;
         }
         else
         {
          
          const  linked_orderid = await sequelize.query (`SELECT linked_order_id FROM order_linking WHERE order_id=${orderid}`);
            console.log("linked_orderid1222", linked_orderid[0].length)
            if (linked_orderid != null && linked_orderid != "undefined" && linked_orderid[0].length > 0) {
            
             const CheckExists =  await sequelize.query (`SELECT COUNT(*) FROM order_process_flow 
                                WHERE order_id = ${linked_orderid} AND is_deleted = 0;`); 

                                console.log("\nCheckExists: ",CheckExists)
            
                if (CheckExists != 0) { 
            
                   const data7 = await sequelize.query (`SELECT process_loss FROM process_loss WHERE process_shortname=${companytype_shortname}`);
                   const process_loss_factor  = data7[0][0].case;
                    if (companytype_shortname == 'FFM') {
                        
                        avgGLM = await sequelize.query (`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
                    }
                    else {
                        avgGLM = await sequelize.query (`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
                        if (avgGLM == null) { 
                            avgGPG = await sequelize.query (`SELECT avg_GPG FROM order_process_flow WHERE order_id=${linked_orderid}`);
                            if (avgGPG != null) { 

                                avgGPG = avgGPG / ((100- process_loss_factor)/100) ;
          } 
        }
                        else {

                            avgGLM = avgGLM / ((100- process_loss_factor)/100) 
                        }
     }        
        const data8 =  await sequelize.query (`SELECT order_qty_meter FROM order_process_flow WHERE order_id=${linked_orderid}`);
        const order_std_qty_meter = data8[0][0];
                    if (order_std_qty_meter != null) {
                      order_std_qty_meter = order_std_qty_meter / ((100- process_loss_factor)/100) ;
                       }
                    
        const data9 =  await sequelize.query (`SELECT order_qty_kg FROM order_process_flow WHERE order_id=${linked_orderid}`);
        const order_std_qty_kg = data9[0][0];
                    order_std_qty_kg = order_std_qty_kg / ((100- process_loss_factor)/100) ;          
                    
                    is_valid_entry = 1;
         }
     
        }
        }

  if ( is_valid_entry = 1) {
            
    var CheckExists1 = await sequelize.query (` SELECT COUNT(*) FROM order_process_flow 
                      WHERE order_id = ${orderid} AND is_deleted = 0`); 
  
  if (CheckExists1 = 0) { 
  
    await sequelize.query (`INSERT INTO order_process_flow(order_id, company_type_short_name,
                                  order_qty_meter, order_qty_kg, avg_GLM, avg_MPG, avg_GPG,created_by)
                                  VALUES (${orderid}, ${companytype_shortname}, 
                                          ${order_std_qty_meter}, ${order_std_qty_kg}, ${avgGLM}, ${avgMPG}, ${avgGPG}, ${user_id})`);
                                  }
  else {

  
    await sequelize.query (` UPDATE order_process_flow
        SET  order_qty_meter = ${order_std_qty_meter},
              order_qty_kg = ${order_std_qty_kg},
              avg_GLM = ${avgGLM},
              avg_MPG = ${avgMPG},
              avg_GPG = ${avgGPG}
      WHERE order_id = ${orderid} `);
      }       
     }                           
  }
};
    

// this query for get UOM
const getUomServices = async (company_keyid,unit_map_type) => {
    let data;
        if(unit_map_type == ''){
             data = await sequelize.query(`SELECT distinct u.uom_id, u.uom  FROM uom u`);


        }else{
             data = await sequelize.query(`SELECT distinct u.uom_id, u.uom FROM uom u INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id WHERE u.is_deleted = 0 and uam.product_type_id IN (SELECT product_type_id FROM product_access_map WHERE is_deleted = 0 and company_type_id IN (SELECT company_role_id FROM company_roles_mapping  WHERE company_key_id='${company_keyid}') AND map_type = '${unit_map_type}' AND is_deleted=0)`);

        }
        //  const result = data[0].map((uomData) => new UomDTO(uomData).getUomAndId());
        const result = UomDTOMapper.getUomDetails(data[0]);
         return result;
    
}

// this query for get UOM
const addOrderProductServices = async (p_order_id,companykey_id,productname,productdescription,productid,productqty,productuom,p_glm,p_mpg,blendpercentage,user_id,p_gpg) => {
    console.log('unit',companykey_id);
   
        
            const data1 = await sequelize.query(`SELECT COUNT(*) as total 
            FROM company_roles_mapping crm
            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
            WHERE company_key_id = '${companykey_id}' AND cr.company_role_shortname = 'GM'`);

            const checkExist = data1[0][0].total;

            if (checkExist == 0) {
                const p_GLM = 'NULL';
                const p_MPG = 'NULL';

            }
        
            const data2 = await sequelize.query(`SELECT COUNT(*) as total 
            FROM company_roles_mapping crm
            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
            WHERE company_key_id = '${companykey_id}' AND cr.company_role_shortname in ('FK','YD')`);

            const checkExist2 = data2[0][0].total;

            if (checkExist2 == 0) {
                const p_GPG = 'NULL';
                
            }

            const  b_result = 0;


        if(productid = 0) { 		
        
             const productid = await addProductByProductNameService(companykey_id, productname, productdescription, productuom, user_id)
            if(productid = 0) { 
               const  b_result = 1;
            }else{ 
                const b_result = 0;
            }
        }

        if(productid != 0) { 

            const data3 = await sequelize.query(`SELECT COUNT(*) as total FROM order_product 
			WHERE product_id = productid AND order_id= '${p_order_id}' AND is_deleted = 0;`)

            const checkExist3 = data3[0][0].total;

            if(checkExist3 == 0){
                const data3 = await sequelize.query(`INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom,
                    GLM, MPG, GPG, blend_percentage,created_by)
                 VALUES ((select max(order_product_id) from order_product) + 1, ${p_order_id}, ${productid}, ${productdescription}, ${productqty}, '${productuom}', 
                    '${p_GLM}', '${p_MPG}', '${p_GPG}', '${blendpercentage}', ${user_id})`);
            
            const b_result = 1;
                
            
            }else{
            const b_result = 0;
            }
    }else{
        const b_result = 0;
    }
   

        return b_result;
    
}

// this query for add product
const addProductByProductNameService = async (companykey_id, productname, productdescription, productuom, user_id) => {
    /*console.log('unit',unit_map_type);*/
   
            const v_companytype_name = await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id='${companykey_id}`);

            const v_companytype = v_companytype_name[0][0].company_type_shortname;
   

            const data1 = await sequelize.query(`DROP TABLE IF EXISTS t_product_type_ids;
            CREATE TEMPORARY TABLE t_product_type_ids (t_product_type_id int);
            
            INSERT INTO t_product_type_ids (t_product_type_id)
            SELECT pam.product_type_id FROM company_type_map ctm
                                    INNER JOIN product_access_map pam 
                                        ON pam.company_type_id = ctm.company_type_id AND pam.map_type='ORP'
                                    WHERE ctm.company_key_id='${companykey_id}'`);

        const data2 = await sequelize.query(`SELECT COUNT(*) as total FROM t_product_type_ids`);

            const checkExist = data2[0][0].total;

            if(checkExist > 0 ) {       
        
                if(v_companytype != 'BR') { 
                    const companykey_id = NULL;
                }

        
                const data3 = await sequelize.query(`SELECT COUNT(*) as total FROM product 
                WHERE product_name = '${productname}'
                    AND ((companykey_id is null) OR (company_key_id = '${companykey_id}'))
                    AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)
                    AND is_deleted = 0`);

                    const checkExist2 = data3[0][0].total;

                if(checkExist2 > 0){

                    const data4 = await sequelize.query(`SELECT product_id FROM product 
                    WHERE product_name = '${productname}' 
                    AND ((companykey_id is null) OR (company_key_id = '${companykey_id}))
                    AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)
                    
                    AND is_deleted = 0
                    limit 1`);

                    const productid = data4[0][0].product_id;

                }else{

                    if(v_companytype = 'BR'){

                        const data5 = await sequelize.query(`SELECT t_product_type_id from t_product_type_ids LIMIT 1`);

                        const v_product_type_id = data5[0][0].t_product_type_id;

                        const data6 = await sequelize.query(`INSERT INTO product (product_id,product_name, product_description,  product_type_id, product_uom, company_key_id, created_by)
                        VALUES ((select max(product_id) from product) + 1, '${productname}', '${productdescription}',  '${v_product_type_id}', '${productuom}','${companykey_id}', '${user_id}')`);

                        const productid = await sequelize.query(`select MAX(product_id) from product)`);
                    }else{
                        const productid = 0;

                    }
        
                }
            }  else {
                    const productid = 0;

                }
            
           

        return productid;
    
}

// this query for create order
const createOrderServices = async (ordernumber,order_companykey_id,supplier_companykey_id,orderdate,orderexpecteddate,orderdescription,orderstatus,created_by) => {
    /*console.log('unit',unit_map_type);*/
   
    const assetid = null;

            const data1 = await sequelize.query(` SELECT company_type_id FROM company_type_map 
            WHERE company_key_id='${order_companykey_id}'`);

            const companytype_id = data1[0][0].company_type_id;

            if (companytype_id == 6) {
                 assetid = uuidv4();                
            }

        
            const data2 = await sequelize.query(`INSERT INTO orders (order_id,
                order_number, order_company_key_id, supplier_company_key_id, 
                order_date, order_expected_date, order_description,order_status, asset_id, created_by)
            VALUES (
(select max(order_id) from orders)+1,'${ordernumber}', '${order_companykey_id}', '${supplier_companykey_id}',
                '${orderdate}', '${orderexpecteddate}', '${orderdescription}', '${orderstatus}', '${assetid}', '${created_by}' )`);

            const orderId = await sequelize.query(`select max(order_id) as order_id from orders`);

        return orderId[0];
    
}

// this query for unlink order
    const unlinkOrderServices = async (orderid,ordercompany_key_id,user_id) => {
    
            const data1 = await sequelize.query(`UPDATE order_linking 
                                                SET is_deleted = 1,
                                                    modified_date = now(),
                                                    modified_by = '${user_id}'
                                                    WHERE 	order_id = '${orderid}' 
                                                    AND order_company_key_id = '${ordercompany_key_id}'`);

                    
            const data2 = await sequelize.query(`UPDATE orders
                                                SET is_linked = 0,
                                                    asset_id = NULL,
                                                    modified_date = now(),
                                                    modified_by = '${user_id}'
                                                WHERE 	order_id = '${orderid}' 
					                            AND order_company_key_id = '${ordercompany_key_id}'`);

            const b_result = 1;
            
            return b_result;
    
}

// this query for check duplicate order no
const checkOrderNoDuplicateServices = async (order_no,company_key_id,orderid) => {
    
    const data1 = await sequelize.query(`SELECT COUNT(*) as total FROM orders 
                                        WHERE 	order_number = '${order_no}' AND is_deleted =0 AND is_cancelled = 0
                                        AND order_company_key_id = '${company_key_id}'
                                        AND  order_id != '${orderid}'`);

    const checkExists = data1[0][0].total;

    const b_result = 0;

    if(checkExists > 0){
        const b_result = 1;
    }else{
        const b_result = 0;
    }
    
     
    return b_result;

}

// this query for check duplicate order no
const uploadOrderServices = async (user_id,companykey_id) => {

    await sequelize.query(`delete from csv_errors where user_id = ${user_id}`);
    
    const data1 = await sequelize.query(`SELECT purchase_order,
    order_date,
    order_expected_date,
    supplier_company_name,
    order_description,
    product,  
    product_description,
    quantity,
    product_unit,
    mpg,
    glm,
    gpg,
    blend_percentage,
    link_purchase_order
    FROM order_upload WHERE created_by = '${user_id}'`);


    const checkExists = data1[0].length;

    console.log('data-',checkExists);

    const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
    const error_id = data2[0][0].floor;

    const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);

                
              //  INSERT INTO csv_errors (error_name,error_id,user_id) VALUES (err_message,error_id,user_id);

   //console.log('rand',err_message);

    if(checkExists > 0){

        for(var i=0; i < checkExists; i++){            

            const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
            const error_id = data2[0][0].floor;

            const rowcount = i+1;
            const order_status = 0;
           // const supplier_companyid = 0;
        
            const data3 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name='${data1[0][i].supplier_company_name}'`);

           const supplier_companyid = data3[0][0].company_key_id;

            //const data4 = await sequelize.query(`select count(*) as checkexist13  from  vw_companies WHERE company_name='${supplier_companyname}'`);

            if(supplier_companyid < 1) {
                const err_message = 'Row no # '+rowcount+' Company does not exists for purchase order # '+ data1[0][i].purchase_order;

                const errorInsert = await errorInsertService(err_message,error_id,user_id);
			
            }

            const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);

            const b_result = data6[0][0].result;

            if(b_result == 0){ 

                const err_message = 'Row no # '+rowcount+' '+ data1[0][i].supplier_company_name+ ' does not exists in Supplier list for purchase order # '+ data1[0][i].purchase_order;

                const errorInsert = await errorInsertService(err_message,error_id,user_id);
                
            }

            const data7 = await sequelize.query(`SELECT Count(*) as total
            FROM uom u
                INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
                    WHERE uam.product_type_id IN (
                                                SELECT product_type_id FROM product_access_map 
                                                    WHERE company_type_id IN (
                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                WHERE company_key_id='${companykey_id}'
                                                    ) 
                                                    AND map_type='ORP'
                                            )
                            AND u.is_deleted=0
                            AND u.uom = '${data1[0][i].product_unit}'`);

                const CheckUom = data7[0][0].total;

                if(CheckUom == 0){

                    const punit = data1[0][i].product_unit;

                    if(data1[0][i].product_unit == ''){
                        punit = 'blank';
                    }

                 //   const err_message = 'Row no # '+rowcount+' Product #'+ data1[0][i].product+ 'Unit # '+punit+' not valid for # '+ data1[0][0].purchase_order;

                  //  const errorInsert = await errorInsertService(err_message,error_id,user_id);
             
                }       
                
                const data8 = await sequelize.query(`select validate_date(${data1[0][i].order_date}) as result`);

                const orderdate = data8[0][0].result;

                if(orderdate == 0){
                   
                    const err_message = 'Row no # '+rowcount+' Incorrect Date Format other than DD-MM-YYYY for purchase order -->  '+ data1[0][i].purchase_order;

                    const errorInsert = await errorInsertService(err_message,error_id,user_id);
                
                }

                if(data1[0][i].order_expected_date != '') {

                    const data9 = await sequelize.query(`select validate_date(${data1[0][i].order_expected_date}) as result`);

                    const orderexpecteddate = data9[0][0].result;

                    if(orderexpecteddate == 0){
                    
                        const err_message = 'Row no # '+rowcount+' Incorrect order expected Date Format other than DD-MM-YYYY for purchase order -->  '+ data1[0][i].purchase_order;

                        const errorInsert = await errorInsertService(err_message,error_id,user_id);
                    
                    }
                }else{

                    data1[0][i].order_expected_date = 'NULL';
                }

                const data9 = await sequelize.query(`SELECT COUNT(*) as checkExists12 FROM orders
                WHERE order_number = '${data1[0][i].purchase_order}' and order_company_key_id  =  ${companykey_id} and is_deleted=0`);

                const checkExists12 = data9[0][0].checkExists12;

                    if(checkExists12 > 0){
                    
                        const err_message = 'Row no # '+rowcount+' Invoice number already exits #  '+ data1[0][i].purchase_order;

                        const errorInsert = await errorInsertService(err_message,error_id,user_id);
                    
                    }

                const data10 = await sequelize.query(`SELECT COUNT(*) INTO checkExists13 FROM order_upload 
                WHERE 	purchase_order = '${data1[0][i].purchase_order}'
                        AND supplier_company_name != '${data1[0][i].supplier_company_name}`);
    
                const checkExists13 = data10[0][0].checkExists13;
    
                        if(checkExists13 > 0){
                        
                            const err_message = 'Row no # '+rowcount+' Invoice number already exits #  '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                        
                        }

                const data11 = await sequelize.query(`SELECT COUNT(*) INTO checkExists14 FROM order_upload 
                        WHERE purchase_order = '${data1[0][i].purchase_order}'
                                AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product}`);
            
                const checkExists14 = data11[0][0].checkExists14;
            
                        if(checkExists14 > 0){
                                
                            const data12 = await sequelize.query(`SELECT sum(quantity) FROM order_upload 
                                WHERE purchase_order = '${data1[0][i].purchase_order}'
                                AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product} group by purchase_order , supplier_company_name , product`);

                               const totalqty = data12[0][0].checkExists14;

                            const data13 = await sequelize.query(`SELECT MIN(id) as min_id FROM order_upload 
                               WHERE purchase_order = '${data1[0][i].purchase_order}'
                               AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product}`);

                              const min_id = data13[0][0].min_id;

                              const data14 = await sequelize.query(`update order_upload SET quantity = ${totalqty} WHERE id = ${min_id}`);

                              const data15 = await sequelize.query(`DELETE FROM order_upload WHERE id NOT IN (min_id) and purchase_order = '${data1[0][i].purchase_order}'
                              AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product} `);

                                
                        }

                        // shivani service

                        if(orderid = -1 ) {

                            const err_message = 'Row no # '+rowcount+' Order is already placed # '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                        
                        }

                        if(supplier_companyid < 1) {
                           let orderid = -1;
                        }

                    if(orderid == 0 ) {
                   
                        if(data1[0][i].order_description == 'null') { 
                             data1[0][i].order_description = " ";
                        }

                       CALL `usp_create_order`(purchaseorder, companykey_id,supplier_companyid, dataorder_date, orderexpecteddate, orderdescription, 'Open', user_id, orderid);

                        const orderid =   await createOrderServices(data1[0][i].purchase_order, companykey_id,supplier_companyid, data1[0][i].order_date, data1[0][i].order_expected_date, data1[0][i].order_description, 'Open', user_id);

                       // CALL `usp_place_order`(orderid,companykey_id,user_id);

//let order_status = 1;
                    
                    }

                    if(orderid > 0 ){
                        await sequelize.query(`UPDATE  orders SET is_csv = 1 where order_id = ${orderid}`)
					
				      //  let productcategory_id = await sequelize.query(`SELECT product_category_id FROM product_category 
											//	WHERE product_category_name = productcategory`);
												
				       // let productcategorytype_id = await sequelize.query(`SELECT product_type_id FROM product_type 
											//	WHERE product_type_name = product_type`);
				
                        if(data1[0][i].blendpercentage = ''){
                            data1[0][i].blendpercentage = "100";
                        }


                        const b_result_add_order_product = await addOrderProductServices(orderid, companykey_id, data1[0][i].product, '', '', data1[0][i].quantity, data1[0][i].unit, data1[0][i].glm, data1[0][i].mpg, data1[0][i].blend_percentage, user_id,data1[0][i].gpg); // CALLING ANOTHER SP

                        if(b_result_add_order_product = -1 ){

                            const err_message = 'Row no # '+rowcount+' Product # '+ data1[0][i].product+' already added in # '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                       
                        }

                        if(b_result_add_order_product = 1 ) { 
                            
                            if(data1[0][i].link_purchase_order != 'NULL' || data1[0][i].link_purchase_order != ''){ 
                             
                                                         
                                const data16 = await sequelize.query(`SELECT COUNT(*) as checkExist4 from orders 
                                                     WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                    AND supplier_company_key_id=${companykey_id} and is_deleted =0`) ;
                                                    
                                    const checkExist4  =  daa16[0][0].checkExist4
                                    
                         
                                if(checkExist4 > 0) {

                                    const data17  = await sequelize.query(`SELECT order_id FROM orders
                                                             WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                                AND supplier_company_key_id=${companykey_id} and is_deleted =0 limit 1`);

                                        const linkedorder_id = data17[0][0].order_id;

                                    const data18  = await sequelize.query(`SELECT order_company_key_id FROM orders
                                                             WHERE order_id=${linkedorder_id} and is_deleted =0 limit 1`);

                                        const linkedcompany_key_id = data18[0][0].order_company_key_id;

                                        if(linkedorder_id > 0){
                            
                                      //  CALL usp_link_order(orderid, companykey_id, linkedorder_id, linkedcompany_key_id, user_id, b_result);
                                    
                                        }else{	
                                            
                                            const err_message = 'Row no # '+rowcount+' Link purchase order # '+ data1[0][i].link_purchase_order+' does not exists for purchase order # '+ data1[0][i].purchase_order;
    
                                            const errorInsert = await errorInsertService(err_message,error_id,user_id);             
                                    
                                        }
                                }
                                }else{

                                        const err_message = 'Row no # '+rowcount+' Found issue in product addition...';
    
                                        const errorInsert = await errorInsertService(err_message,error_id,user_id);  
                                        
                                }

                            }else{

                                const err_message = 'Row no # '+rowcount+' Found issue in creating order...';
    
                                const errorInsert = await errorInsertService(err_message,error_id,user_id);  
      
                            }

         
                                     

                        }

        const data18 = await sequelize.query(`select count(*) as total from csv_errors where user_id = ${user_id}`);

                const errorCount = data18[0][0].total;

                if(errorCount > 0) {

                    await sequelize.query(`update orders set is_deleted=1 WHERE order_id = ${orderid}`);

                    await sequelize.query(`update order_product set is_deleted=1 WHERE order_id = ${orderid}`);


                }
        }

    }
}

const errorInsertService = async (err_message,error_id,user_id) => {

    const inserError = await sequelize.query(`INSERT INTO csv_errors (error_name,error_id,user_id) VALUES ('${pg_escape_string(err_message)}','${error_id}','${user_id}')`);
}
    
const updateIPorderprocessflowServices = async (orderid, ordercompany_key_id, user_id) => {

 const data1 = await sequelize.query(`SELECT supplier_company_key_id FROM orders WHERE order_id=${orderid}`);
 const supplier_company_keyid = data1[0][0].supplier_company_key_id;
 const data2 = await sequelize.query(`SELECT company_type_shortname FROM vw_companies 
  WHERE company_key_id=${supplier_company_keyid}`);
  const supplier_companytype_shortname = data2[0][0].company_type_shortname;

  const company_role_shortname = await sequelize.query(`SELECT company_role_shortname FROM company_roles_mapping crm INNER JOIN company_roles cr
  ON cr.company_role_id = crm.company_role_id WHERE company_key_id = ${ordercompany_key_id}`);
  
  const select_value = await sequelize.query(`SELECT 1 as SNo, 'GM' as process_shortname , 
  (SELECT process_loss FROM process_loss WHERE process_shortname='GM') as process_loss
  UNION
  SELECT 2 as SNo, 'FFM' as process_shortname , 
  (SELECT process_loss FROM process_loss WHERE process_shortname='FFM') as process_loss
  UNION
  SELECT 3 as SNo, 'GFM' as process_shortname , 
  (SELECT process_loss FROM process_loss WHERE process_shortname='GFM') as process_loss
  UNION
  SELECT 4 as SNo, 'SPG' as process_shortname , 
  (SELECT process_loss FROM process_loss WHERE process_shortname='SPG') as process_loss
  UNION
  SELECT 5 as SNo, 'BC' as process_shortname , 
  COALESCE((SELECT process_loss FROM process_loss WHERE process_shortname = 'BC'),0) as process_loss`);

  CheckExists = 0;
  await sequelize.query(`SELECT COUNT(*) INTO CheckExists FROM t_company_roles WHERE company_role_shortname = 'GM'`);
    if (CheckExists>0) {
		
        // -- Calculate process loss aggregation %
		 startIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = 'GM'`);
		 endIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = ${supplier_companytype_shortname}`);
         process_loss_per_values = await sequelize.query(`SELECT group_concat(process_loss) FROM t_process_loss
									WHERE SNo >= startIndex AND SNo < endIndex`);
        
         order_std_qty_meter = await sequelize.query(`SELECT (CASE WHEN product_uom = 'Meter' THEN SUM(product_qty)
													WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GLM)
													WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000)*1000)/GLM)
													WHEN product_uom = 'Pieces' THEN SUM(product_qty * MPG)
											 END
											)
										FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
			
		 order_std_qty_kg = await sequelize.query(`SELECT (CASE 	WHEN product_uom = 'Meter' THEN SUM(((product_qty * GLM)/1000))
												WHEN product_uom = 'kg' THEN SUM(product_qty)
												WHEN product_uom = 'Metric Ton' THEN SUM(product_qty*1000)
												WHEN product_uom = 'Pieces' THEN SUM((product_qty * MPG * GLM)/1000)
										 END
										)
									FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
        
         avgGLM = ((order_std_qty_kg * 1000)/order_std_qty_meter);
        
      //  -- Calculate average MPG for GM process loss calculation..
		 order_std_qty_pieces = await sequelize.query(`SELECT (CASE 	WHEN product_uom = 'Meter' THEN SUM((product_qty/MPG))
												WHEN product_uom = 'kg' THEN SUM(((product_qty*1000)/GLM)/MPG)
												WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000*1000)/GLM)/MPG)
												WHEN product_uom = 'Pieces' THEN SUM(product_qty)
										 END
										)
									FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
		
		 avgMPG = (order_std_qty_meter/order_std_qty_pieces);
        
         order_std_qty_meter = fn_calculate_agg_processloss(order_std_qty_meter, process_loss_per_values);
         order_std_qty_kg = fn_calculate_agg_processloss(order_std_qty_kg , process_loss_per_values);
    }  
    else 
		{
         linked_orderid = await sequelize.query(`SELECT linked_order_id FROM order_linking WHERE order_id=${orderid}`);
        
        if (linked_orderid != null) {
             CheckExists = 0;
             await sequelize.query(`SELECT COUNT(*) INTO CheckExists FROM order_process_flow 
							WHERE order_id = ${linked_orderid} AND is_deleted = 0`); 
		
			if (CheckExists > 0) { 
			//	-- IF IP is having FFM then do following 		
      await sequelize.query (`SELECT COUNT(*) INTO CheckExists FROM t_company_roles WHERE company_role_shortname = 'FFM'`);
				if (CheckExists>0) {
					//-- Calculate process loss aggregation %
					//  startIndex = (SELECT SNo FROM t_process_loss WHERE process_shortname = 'FFM');
					//  endIndex = (SELECT SNo FROM t_process_loss WHERE process_shortname = supplier_companytype_shortname);
					//  process_loss_per_values = (SELECT group_concat(process_loss) FROM t_process_loss
					// 				WHERE SNo >= startIndex AND SNo < endIndex );
					
          //           -- as per calculation excel sheet we are using same value of GLM which we are having for GM
					//  avgGLM = (SELECT avg_GLM FROM order_process_flow WHERE order_id=linked_orderid);
        }         
				else{
					// -- IF IP is having GFM then do following 
					 CheckExists = 0;
					 await sequelize.query (`SELECT COUNT(*) INTO CheckExists FROM t_company_roles WHERE company_role_shortname = 'GFM'`);
					if (CheckExists>0) {
					//	-- Calculate process loss aggregation %
						 startIndex =  await sequelize.query (`SELECT SNo FROM t_process_loss WHERE process_shortname = 'GFM'`);
						 endIndex =  await sequelize.query (`SELECT SNo FROM t_process_loss WHERE process_shortname = ${supplier_companytype_shortname}`);
						 process_loss_per_values =  await sequelize.query (`SELECT group_concat(process_loss) FROM t_process_loss
									WHERE SNo >= startIndex AND SNo < endIndex`);
					
						 avgGLM =  await sequelize.query (`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
						 avgGLM =  fn_calculate_agg_processloss(avgGLM , process_loss_per_values); 
        }                
					else{
						// -- ELSE IF IP is having SPG then do the following
						// -- Calculate process loss aggregation %
						 startIndex =  await sequelize.query (`SELECT SNo FROM t_process_loss WHERE process_shortname = 'SPG'`);
						 endIndex =  await sequelize.query (`SELECT SNo FROM t_process_loss WHERE process_shortname = ${supplier_companytype_shortname}`);
						 process_loss_per_values =  await sequelize.query (`SELECT group_concat(process_loss) FROM t_process_loss
									WHERE SNo >= startIndex AND SNo < endIndex`);
					
						 avgGLM =  await sequelize.query (`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
						 avgGLM = fn_calculate_agg_processloss(avgGLM , process_loss_per_values); 
          	}
          	}
                
                 order_std_qty_meter =  await sequelize.query (`SELECT order_qty_meter FROM order_process_flow WHERE order_id=${linked_orderid}`);
				 order_std_qty_meter = fn_calculate_agg_processloss(order_std_qty_meter, process_loss_per_values);
				
				 order_std_qty_kg =  await sequelize.query (`SELECT order_qty_kg FROM order_process_flow WHERE order_id=${linked_orderid}`);
				 order_std_qty_kg = fn_calculate_agg_processloss(order_std_qty_kg, process_loss_per_values);
                
          	}
     }
    }
};

const getOrderEmailUsersService = async (value) => {
    return await getOrderEmailUsers(value);

}

// Service to get the orderId by orderNumber
const getOrderIdByOrderNumberService = async (order_number, order_companykeyid) => {
    let orderid;
    const checkOrderExists = await checkIsOrderExists(order_number, order_companykeyid,"orders","order_number","order_company_key_id");
    if (checkOrderExists[0].count > 0) {
        const checkOrderPlaced = await checkOrderPlaced({order_number, order_companykeyid});
        if (checkOrderPlaced[0].is_order_placed == 0) {
            orderid = await getOrderIdByOrderNumber({order_number, order_companykeyid});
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

// Service to update the order
const updateOrderService = async (value) => {
    await updateOrder(value)
    return [1];
}

// Service to update the products in an Oder
const updateOrderProductService = async (orderProductId, companyKeyId, productName, productDescription, productId, productQty, productUom, pGLM, pMPG, blendPercentage, userId, pGPG) => {
  // const updateOrderProductService = async (order_productid, companykey_id, productname, productdescription, productid, productqty, productuom, p_GLM, p_MPG, blendpercentage, user_id, p_GPG) => {
    const CheckExists1 = await checkIsGarmenter({companyKeyId});  //checkIsGarmenter
    console.log("CheckExists1", CheckExists1)
    if (CheckExists1[0].count === 0) {
        pGLM = null;
        pMPG = null;
    }
    const CheckExists2 = await checkIsFlatknitterOrYarnDyeing({companyKeyId});  ////checkIsFlatknitterOrYarnDyeing
    console.log("CheckExists2", CheckExists2);
    if (CheckExists2[0].count === 0) {
        pGPG = null;
    }

    if (productId === '') {
        await addProductByProductNameService(companyKeyId, productName, productDescription, productUom, userId);
    }

    if (productId != '0') {
        await updateOrderProduct({productQty, productId, productDescription, productUom, pGLM, pMPG, pGPG, blendPercentage, userId, orderProductId});
        return [1];
    } else {
        return [0];
    }
}

// Service to unlink the order
const unlinkOrderService = async (value) => {
    await unlinkOrder(value);
    return [1];
}

// Service to link the order
const linkOrderService = async ( orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId ) => {
    let orderLinkingId;
    let checkExists = 0;
    let b_result;

    const data = await checkOrderExists(orderId, orderCompanyKeyId,"order_linking","order_id","order_company_key_id");
    checkExists = data[0]?.count || 0;

    // console.log("checkExists in link",checkExists);

    if (checkExists > 0) {  
        const orderlinkingData = await getOrderLinkingId({ orderId, orderCompanyKeyId });
        // console.log("orderlinkingData",orderlinkingData);
        orderLinkingId = orderlinkingData[0]?.order_linking_id;
        // console.log("orderLinkingId",orderLinkingId);
        await updateOrderLinking({ linkedOrderId, linkedCompanyKeyId, userId, orderLinkingId })
    } else {
        orderLinkingId = await getNextIdtoInsert('order_linking_id', "order_linking")
        await insertOrderLinking({ orderLinkingId, orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId });
        // const lastInsertedId = await sequelize.query(`SELECT MAX(order_linking_id) as last_id from order_linking`) // Access the returned ID // redundant not required

        // orderLinkingId = lastInsertedId[0][0].last_id;
        //  console.log('Order Linking Id is lastInsertedId[0][0].last_id', lastInsertedId[0][0].last_id)
    }

    if (orderLinkingId > 0) {
        const linkedOrderAssetId = await getAssetIdByLinkedId({ linkedOrderId });
        await updateOrderForLinkOrder({linkedOrderAssetId, userId, orderId});
        b_result = 1;
    } else {
        b_result = 0;
    }

    return b_result;
};
// const linkOrderService = async (orderid, ordercompany_key_id, linkedorder_id, linkedcompany_key_id, user_id) => {
//   let orderlinking_id;
//   let linked_order_as_id;
//   let CheckExists;
//   let b_result;

//   CheckExists = 0;

//   const data1 = await sequelize.query(`
//       SELECT COUNT(*) as count FROM order_linking 
//       WHERE order_id = ${orderid} 
//       AND order_company_key_id = ${ordercompany_key_id} 
//       AND is_deleted = 0
//   `);

//   CheckExists = data1[0][0]?.count || 0;

//   if (CheckExists > 0) {
//       const orderlinkingData = await sequelize.query(`
//           SELECT order_linking_id FROM order_linking 
//           WHERE order_id = ${orderid} 
//           AND order_company_key_id = ${ordercompany_key_id} 
//           LIMIT 1
//       `);
//       orderlinking_id = orderlinkingData[0][0]?.order_linking_id;
//       console.log("orderlinking_id",orderlinking_id)
//       const data2 = await sequelize.query(`
//           UPDATE order_linking
//           SET is_deleted = 0,
//               linked_order_id = ${linkedorder_id},
//               linked_company_key_id = ${linkedcompany_key_id},
//               modified_date = NOW(),
//               modified_by = ${user_id}
//           WHERE order_linking_id = ${orderlinking_id}
//       `);
//   } else {
//       const data3 = await sequelize.query(`
//       INSERT INTO order_linking (
//       order_linking_id, order_id, order_company_key_id,
//       linked_order_id, linked_company_key_id, created_by
//   )
//   VALUES (
//       (SELECT MAX(order_linking_id) + 1 from order_linking),
//       ${orderid}, ${ordercompany_key_id}, ${linkedorder_id},
//       ${linkedcompany_key_id}, ${user_id}
//   )
// `);
//       const lastInsertedId = await sequelize.query(`SELECT MAX(order_linking_id) as last_id from order_linking`) // Access the returned ID

//       orderlinking_id = lastInsertedId[0][0].last_id;
//       console.log('Order Linking Id is', orderlinking_id)
//   }

//   if (orderlinking_id > 0) {
//       const linkedOrderAsIdData = await sequelize.query(`
//           SELECT asset_id FROM orders WHERE order_id = ${linkedorder_id} LIMIT 1
//       `);

//       linked_order_as_id = linkedOrderAsIdData[0][0]?.asset_id;

//       const data4 = await sequelize.query(`
//           UPDATE orders
//           SET is_linked = 1,
//               asset_id = '${linked_order_as_id}',
//               modified_date = NOW(),
//               modified_by = ${user_id}
//           WHERE order_id = ${orderid}
//       `);

//       b_result = 1;
//   } else {
//       b_result = 0;
//   }

//   return b_result;
// };

// Service to delete Order
const deleteOrderService = async (value) => {
    await deleteOrder(value)
    return [value.orderId, 1]
}

// Service to delete Order
const deleteOrderProductService = async (value) => {
  await deleteOrderProduct(value);
    return [value.orderProductId, 1]
}

//to check whether the shipment is started or not 
const isOrderShipmentStartedService= async (orderid)=>{
    const response = await sequelize.query(`SELECT COUNT(*) FROM order_shipments
    WHERE 	order_id = ${orderid}
            AND is_deleted = 0;`)
    return response[0][0].count;
}

// SERVICE TO GET ALL LINKING ORDERS WITH PAGINATION AND SEARCH TEXT FEATURE
const getLinkingOrdersServices = async (companykey_id, from_date,to_date, search_text ,page_size, page_number) => {
  var totalRecords = 0
 // console.log(totalRecords)
  var limitQuery = "";
  var searchQuery = "";
  const recordEndCount = page_number * page_size; // SETTING END COUNT
  const recordStartCount = recordEndCount - page_size + 1; // GETTING START COUNT FROM START COUNT
  var dateQuery = "";

  limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  if ( from_date != "" && to_date != "" ) {
      dateQuery = ` AND (orders.order_date >= CAST('${from_date}' AS DATE)  
          AND orders.order_date < (CAST('${to_date}' AS DATE)+1))`;
    }
    
  if (search_text != '') {
      searchQuery = ` AND (c.company_name like '%${search_text}%'
                      OR orders.order_number like '%${search_text}%'
          OR orders.order_description like '%${search_text}%'
        )`
  }

  var rownumber = 0;
      // SEARCHING WHEN SEARCH TEXT IS SENT, CASE INSENSITIVE
     const totalRecords1 = await sequelize.query(`SELECT count(*) FROM orders
      INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
      INNER JOIN company c ON c.company_id=ctm.company_id
      WHERE supplier_company_key_id = ${companykey_id} AND orders.is_deleted = 0 AND is_fulfilled = 0
          AND (orders.order_status = 'Placed')                                               
          ${searchQuery} ${dateQuery}
           `)

      totalRecords = totalRecords1[0][0].count
  
      
  const result = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) - 1 AS id ,
      orders.order_id, 
      orders.order_number, 
      orders.supplier_company_key_id as receiver_company_key_id,
      orders.order_company_key_id as sender_company_key_id, 
      c.company_name as sender_company_name,
      orders.order_date, 
      orders.order_description, 
      orders.order_status, 
      orders.is_order_placed,
      orders.is_linked, 
      orders.is_deleted, 
      orders.is_cancelled, 
      orders.asset_id,
      orders.created_date, 
      orders.created_by, 
      orders.modified_date, 
      orders.modified_by
  
      FROM orders

      INNER JOIN company_type_map ctm ON ctm.company_key_id = orders.order_company_key_id
      INNER JOIN company c ON c.company_id=ctm.company_id
      WHERE supplier_company_key_id = ${companykey_id} AND orders.is_deleted = 0 AND is_fulfilled = 0
          AND (orders.order_status = 'Placed')                                               
          ${searchQuery} ${dateQuery}
          ORDER BY orders.created_date DESC 
      ${limitQuery}`)

  return [result[0], totalRecords]
}



export {
  getincomingorderServices,
  viewOrderServices,
  getneworderServices,
  getorderproductServices,
  getproducttypeServices,
  getproductcategoryServices,
  updateorderreadServices,
  getAllGarmentTypeServices,
  getalllablelistServices,
  gettagrequeststatusServices,
  getsuppliercompaniesServices,
  cancelOrderService,
  getsuppliertypeServices,
  createtagrequestService,
  fulfilledorderServices,
  dashboardgetordersServices,
  getincomingordersdownloadServices,
  getoutgoingordersServices,
  getoutgoingordersdownloadServices,
  placeOrderService,
  updateorderprocessflowServices,
  updateIPorderprocessflowServices,
  getUomServices, createOrderServices, unlinkOrderServices,checkOrderNoDuplicateServices, addOrderProductServices,uploadOrderServices,
  getOrderEmailUsersService, getOrderIdByOrderNumberService, updateOrderService, updateOrderProductService,
  deleteOrderService, deleteOrderProductService, unlinkOrderService, isOrderShipmentStartedService, getLinkingOrdersServices, linkOrderService,
  getIncomingOrderService, getOutgoingOrderService
}