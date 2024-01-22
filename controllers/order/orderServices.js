import sequelize from "../../config/config.js"
// import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import orderDAO from "./orderDAO.js";
// import { UomDTO } from "../../utils/DTO/uomDTO.js";
import { UomDTOMapper } from "../../utils/dtoMappers/uomDTOMapper.js"
import { CompanyViewsDTOMapper } from "../../utils/dtoMappers/companyViewsDTOMapper.js"
import { checkIfSomethingExists, getNextIdtoInsert, getId } from "../../helpers/commonFunctions.js";
import {ORDERS} from "../../helpers/commonStrings.js"
import OrderDTOMapper from "../../utils/dtoMappers/orderDTOMapper.js";
import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js";
import { OrderProductEntityMapper } from "../../utils/entitiesMappers/OrderProductEntityMapper.js";
import OrderProductDTOMapper from "../../utils/dtoMappers/OrderProductDTOMapper.js";
// import { CompanyViewsDTO } from "../../utils/DTO/companyViewsDTO.js";

// this query is user for vieworder bu order_id
const viewOrder = async (value) => {
  const orderDetails =  await orderDAO.viewOrder(value)
  const productDetails = await orderDAO.getOrderProduct(value)
  const [OrdersDetail] = orderDetails
  const orderDTO = new OrderDTOMapper().map(OrdersDetail);
  const orderProductDTOArray = productDetails.map((product) => new OrderProductDTOMapper().map(product))
  return [orderDTO, orderProductDTOArray]
};

//  for getting incoming orders
const getIncomingOrder = async ( companyKeyId, fromDate='', toDate='', searchText='', dbParamText='', action='', pageSize = 12, pageNumber = 1 ) => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  //  console.log("companyId",companyId);
    let orderDTO = []
    const orderCompanyKeyIdArray = await orderDAO.getOrderCompanyKeyId({ companyKeyId });
    const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
    const totalRecords = await orderDAO.getTotalIncomingRecords({ orderCompanyKeyIds });
  if(orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD){
    const orders =  await orderDAO.getIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, "pageSize":totalRecords , "recordStartCount":0 });
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
    // const tagDispatchDetailsDTO = tagDispatchDetails.map((item) => new DispatchTagsDTOMapper().map(item))
  }
  else if(orderCompanyKeyIds){
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
   const orders = await orderDAO.getIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize , recordStartCount });
   orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
  }
  return orderDTO
   
}

const getOutgoingOrder = async ( companyKeyId, fromDate='', toDate='', searchText='', dbParamText='', action='', pageSize = 12, pageNumber = 1 ) => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  //  console.log("companyId",companyId);
  let orderDTO = []
    const orderCompanyKeyIdArray = await orderDAO.getOrderCompanyKeyId({ companyKeyId });
    const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
    const totalRecords = await orderDAO.getTotalOutgoingRecords({ orderCompanyKeyIds });
  if(orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD){
    const orders  =  await orderDAO.getOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, "pageSize":totalRecords , "recordStartCount":0 });
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
  }
  else if(orderCompanyKeyIds){
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
    const orders =  await orderDAO.getOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize , recordStartCount });
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
  }
  return orderDTO
   
}

// this query is used to get the new record count 
const getNewIncomingOrdersCount = async (value) => {
  return await orderDAO.getNewIncomingOrdersCount(value)
};

const getOrderProduct = async (value) => {
    return await orderDAO.getOrderProduct(value);

};

const getproductcategory = async () => {
  const data = await sequelize.query(
    `SELECT product_category_id, product_category_name FROM product_category WHERE is_deleted=0;`
  );
  return data[0];
};

const updateOrderRead = async (value) => {
  return await orderDAO.updateOrderRead(value)
};

// const gettagrequeststatus = async (value) => {
//   const data = await sequelize.query(
//     `SELECT tag_id FROM tagging_request WHERE order_id = $ID;`,
//     {
//       bind: value,
//       type: QueryTypes.SELECT
//     }
//   );
//   return data[0];
// };

// TODO - transfer the below service in companyServices.js 
// const getsuppliercompanies = async (company_keyid) => {
//   const data =
//     await sequelize.query(`  SELECT DISTINCT vwc.company_key_id,vwc.company_name, vwc.company_type_shortname , vwc.company_type_name 
//     FROM vw_companies vwc 
//     INNER JOIN company_roles_mapping crm ON crm.company_key_id = vwc.company_key_id
//     INNER JOIN company c ON c.company_id = vwc.company_key_id
//     WHERE crm.company_role_id IN (
                        
//                         SELECT access_company_type_id FROM company_type_access_map 
//                             WHERE company_type_id IN (
                                
//                                 SELECT company_role_id FROM company_roles_mapping 
//                                     WHERE company_key_id=${company_keyid})
//                     ) 
//             AND vwc.company_name is not null 
//             AND  c.is_active = 1
//         ORDER BY company_name;`);
//   return data[0];
// };

const cancelOrder = async (value) => {
  return await orderDAO.cancelOrder(value);
};

// const createtagrequest = async (
//   company_keyid,
//   orderid,
//   ordernumber,
//   quantityrequest,
//   labelid,
//   styleno,
//   p_color,
//   p_remarks,
//   fibre_name,
//   p_garment_type,
//   gst_no,
//   p_address,
//   p_pincode,
//   person_name,
//   csvemail,
//   person_no,
//   user_id
// ) => {
//   let date_ob = new Date();

//   // current date
//   // adjust 0 before single digit date
//   let date = ("0" + date_ob.getDate()).slice(-2);

//   // current month
//   let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

//   // current year
//   let year = date_ob.getFullYear();

//   // current hours
//   let hours = date_ob.getHours();

//   // current minutes
//   let minutes = date_ob.getMinutes();

//   // current seconds
//   let seconds = date_ob.getSeconds();

//   // prints date in YYYY-MM-DD format
//   console.log(year + "-" + month + "-" + date);

//   // prints date & time in YYYY-MM-DD HH:MM:SS format
//   console.log(
//     "assetid",
//     year +
//     "-" +
//     month +
//     "-" +
//     date +
//     " " +
//     hours +
//     ":" +
//     minutes +
//     ":" +
//     seconds
//   );

//   // prints time in HH:MM format
//   const id = await sequelize.query(`SELECT MAX(tag_id) from tagging_request;`);
//   const brand_comp_id1 = await sequelize.query(
//     `Select order_company_key_id from orders Where order_id = ${orderid};`
//   );
//   // const moment = moment().format('yyyy-mm-dd:hh:mm:ss');
//   const brand_comp_id = brand_comp_id1[0][0].order_company_key_id;
//   console.log("brand_comp_id", brand_comp_id);
//   const assetid1 = await sequelize.query(
//     `Select asset_id from orders Where order_id = ${orderid};`
//   );
//   const assetid = assetid1[0][0].asset_id;
//   //console.log('assetid',new Date().toISOString().slice(0,10))
//   // const date1 = new Date().toISOString().slice(0,10)
//   const date1 =
//     year +
//     "-" +
//     month +
//     "-" +
//     date +
//     " " +
//     hours +
//     ":" +
//     minutes +
//     ":" +
//     seconds;
//   const tagid = id[0][0].max + 1;
//   //const company_key_id = 2626
//   // console.log('USER ID',user_id,'company_key_id',company_key_id)

//   const res =
//     await sequelize.query(`INSERT INTO tagging_request (tag_id, order_id, order_number, order_company_key_id,brand_company_key_id,asset_id,quantity_requested,
//      label , style_no,fibre, color,remarks,garment_type, gst,address,pincode,contact_no,contact_name,email,created_date,created_by) VALUES (${tagid}, '${orderid}', '${ordernumber}', '${company_keyid}', '${brand_comp_id}', '${assetid}',${quantityrequest},'${labelid}', 
//    '${styleno}', '${fibre_name}', ${p_color}, ${p_remarks},${p_garment_type}, ${gst_no},${p_address}, ${p_pincode},${person_no}, 
//    ${person_name}, ${csvemail},'${date1}', ${user_id});`);
//   //     (tagid, orderid, ordernumber , company_keyid,brand_comp_id , assetid, quantityRequest ,
//   //labelid , styleno ,fibre_name, p_color, p_remarks ,
//   //	 p_garment_type,gst_no, p_address, p_pincode, person_no, person_name, csvEmail, now(), user_id );

//   return { data: res };
// };

// const getDashboardOrders = async (value) => {
//   return orderDAO.getDashboardOrders(value)
// };

const placeOrder = async (value) => {
   const order = await orderDAO.placeOrder(value);
   // await orderDAO.
    //await updateorderprocessflow(value.orderId, value.orderCompanyKeyId, value.userId);
  return order;
};

const updateorderprocessflow = async (orderid, ordercompany_key_id, user_id,) => {
  var order_std_qty_meter = 0;
  var order_std_qty_kg = 0;

  var order_std_qty_pieces = 0;

  var avgGLM = 0;
  var avgMPG = 0;
  var avgGPG = 0;
  var linked_orderid = 0;
  var process_loss_factor = 0;
  var data1 =
    await sequelize.query(`SELECT company_type_shortname FROM vw_companies 
        WHERE company_key_id=${ordercompany_key_id}`);
  var companytype_shortname = data1[0][0].company_type_shortname;

  if (companytype_shortname != "BR" && companytype_shortname != "BC" && companytype_shortname != "TR") {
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
      const data3 = await sequelize.query(`SELECT (CASE    WHEN product_uom = 'Meter' THEN SUM(((product_qty * GLM)/1000))
                                    WHEN product_uom = 'kg' THEN SUM(product_qty)
                                    WHEN product_uom = 'Metric Ton' THEN SUM(product_qty*1000)
                                    WHEN product_uom = 'Pieces' THEN SUM((product_qty * MPG * GLM)/1000)
                             END
                            )
                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
      var order_std_qty_kg = data3[0][0].case;
      // console.log("product_uom", data2)
      const avgGLM = (order_std_qty_kg * 1000) / order_std_qty_meter;

      const data4 = await sequelize.query(`SELECT (CASE    WHEN product_uom = 'Meter' THEN SUM((product_qty/MPG))
                                    WHEN product_uom = 'kg' THEN SUM(((product_qty*1000)/GLM)/MPG)
                                    WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000*1000)/GLM)/MPG)
                                    WHEN product_uom = 'Pieces' THEN SUM(product_qty)
                             END
                            )
                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
      console.log("product_uom", data2)
      const order_std_qty_pieces = data4[0][0].case;
      var avgMPG = (order_std_qty_meter / order_std_qty_pieces);
      is_valid_entry = 1;

      console.log("product_uom", data2)
    }
    else if (companytype_shortname == 'IP') {
      await updateIPorderprocessflow(orderid, ordercompany_keyid, user_id, order_std_qty_meter, order_std_qty_kg, avgGLM, avgMPG);

      if (order_std_qty_meter != null && order_std_qty_kg != null) {
        is_valid_entry = 1;
      }
    }
    else if (companytype_shortname == 'FK') {

      const data5 = await sequelize.query(`SELECT (CASE  WHEN product_uom = 'kg' THEN SUM(product_qty)
                                                    WHEN product_uom = 'Metric Ton' THEN SUM(product_qty*1000)
                                                    WHEN product_uom = 'Pieces' THEN SUM((product_qty * GPG)/1000)
                                             END
                                            )
                                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
      const order_std_qty_kg = data5[0][0].case;
      const data6 = await sequelize.query(`SELECT (CASE WHEN product_uom = 'kg' THEN SUM((product_qty*1000)/GPG)
                                                    WHEN product_uom = 'Metric Ton' THEN SUM((product_qty*1000*1000)/GPG)
                                                    WHEN product_uom = 'Pieces' THEN SUM(product_qty)
                                             END
                                            )
                                        FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);
      const order_std_qty_pieces = data6[0][0].case;
      var avgGPG = (order_std_qty_kg * 1000) / order_std_qty_pieces;

      var is_valid_entry = 1;
    }
    else {

      const linked_orderid = await sequelize.query(`SELECT linked_order_id FROM order_linking WHERE order_id=${orderid}`);
      console.log("linked_orderid1222", linked_orderid[0].length)
      if (linked_orderid != null && linked_orderid != "undefined" && linked_orderid[0].length > 0) {

        const CheckExists = await sequelize.query(`SELECT COUNT(*) FROM order_process_flow 
                                WHERE order_id = ${linked_orderid} AND is_deleted = 0;`);

        console.log("\nCheckExists: ", CheckExists)

        if (CheckExists != 0) {

          const data7 = await sequelize.query(`SELECT process_loss FROM process_loss WHERE process_shortname=${companytype_shortname}`);
          const process_loss_factor = data7[0][0].case;
          if (companytype_shortname == 'FFM') {

            avgGLM = await sequelize.query(`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
          }
          else {
            avgGLM = await sequelize.query(`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
            if (avgGLM == null) {
              avgGPG = await sequelize.query(`SELECT avg_GPG FROM order_process_flow WHERE order_id=${linked_orderid}`);
              if (avgGPG != null) {

                avgGPG = avgGPG / ((100 - process_loss_factor) / 100);
              }
            }
            else {

              avgGLM = avgGLM / ((100 - process_loss_factor) / 100)
            }
          }
          const data8 = await sequelize.query(`SELECT order_qty_meter FROM order_process_flow WHERE order_id=${linked_orderid}`);
          const order_std_qty_meter = data8[0][0];
          if (order_std_qty_meter != null) {
            order_std_qty_meter = order_std_qty_meter / ((100 - process_loss_factor) / 100);
          }

          const data9 = await sequelize.query(`SELECT order_qty_kg FROM order_process_flow WHERE order_id=${linked_orderid}`);
          const order_std_qty_kg = data9[0][0];
          order_std_qty_kg = order_std_qty_kg / ((100 - process_loss_factor) / 100);

          is_valid_entry = 1;
        }

      }
    }

    if (is_valid_entry = 1) {

      var CheckExists1 = await sequelize.query(` SELECT COUNT(*) FROM order_process_flow 
                      WHERE order_id = ${orderid} AND is_deleted = 0`);

      if (CheckExists1 = 0) {

        await sequelize.query(`INSERT INTO order_process_flow(order_id, company_type_short_name,
                                  order_qty_meter, order_qty_kg, avg_GLM, avg_MPG, avg_GPG,created_by)
                                  VALUES (${orderid}, ${companytype_shortname}, 
                                          ${order_std_qty_meter}, ${order_std_qty_kg}, ${avgGLM}, ${avgMPG}, ${avgGPG}, ${user_id})`);
      }
      else {


        await sequelize.query(` UPDATE order_process_flow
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
const getUom = async (company_keyid,unit_map_type) => {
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
const addOrderProduct = async (orderId, companykeyId, productName, productDescription, productId, productQty, productUom, pGLM, pMPG, blendPercentage, userId, pGPG) => {
  //console.log('unit', companykey_id);
  const orderProductEntity = new OrderProductEntityMapper().map({productQty, productId, productDescription, productUom, pGLM, pMPG, pGPG, blendPercentage, userId, orderId});
  console.log("orderProductEntity",orderProductEntity);
  const data1 = await orderDAO.checkCompanyTypeMapping(companykeyId);
  
    const checkExist = data1[0].total;

      if (checkExist == 0) {
        const p_GLM = 'NULL';
        const p_MPG = 'NULL';

      }

  const data2 = await orderDAO.checkCompanyTypeMappingFkYd(companykeyId);

    const checkExist2 = data2[0].total;

      if (checkExist2 == 0) {
        const p_GPG = 'NULL';
      }

  const b_result = 0;


  if (productId = 0) {

    const productId = await addProductByProductName(companykeyId, productName, productDescription, productUom, userId)
      if (productId = 0) {
        const b_result = 1;
      } else {
        const b_result = 0;
      }
  }

  if (productId != 0) {

    const data3 = await orderDAO.checkOrderProductCount({orderId,productId});

    const checkExist3 = data3[0].total;

        if (checkExist3 == 0) {
          const data3  = await orderDAO.insertDataOrderProduct(orderProductEntity)
        
          const b_result = 1;

        } else {
          const b_result = 0;
        }

  } else {
    const b_result = 0;
  }

  return b_result;
}

// this query for add product
const addProductByProductName = async (companykeyId, productName, productDescription, productUom, userId) => {
  
  const v_companytype_name = await orderDAO.getCompanyTypeShortName(companykeyId);

  const v_companytype = v_companytype_name[0].company_type_shortname;

  const data1 = await orderDAO.saveProductTypeIds(companykeyId);

  const data2 = await sequelize.query(`SELECT COUNT(*) as total FROM t_product_type_ids`);

  const checkExist = data2[0][0].total;

  if (checkExist > 0) {

    if (v_companytype != 'BR') {
      const companykey_id = NULL;
    }

    const data3 = await orderDAO.saveProductTypeIds({companykeyId,productName});

    const checkExist2 = data3[0].total;

    if (checkExist2 > 0) {

      const data4 = await orderDAO.getProductIdByProductName({companykeyId,productName});

      const productid = data4[0].product_id;

    } else {

      if (v_companytype = 'BR') {

        const data5 = await sequelize.query(`SELECT t_product_type_id from t_product_type_ids LIMIT 1`);

        const vProductTypeId = data5[0][0].t_product_type_id;

        const data6 = await orderDAO.insertProductByProductName({productName,productDescription,vProductTypeId,productUom, companykeyId, userId});

        const productid = await sequelize.query(`select MAX(product_id) from product)`);
        
      } else {
        const productid = 0;

      }

    }
  } else {
    const productid = 0;

  }



  return productid;

}

// this query for create order
const createOrder = async (orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, createdBy) => {
  console.log('unit');

  const assetId = null;

  const data1 = await orderDAO.getCompanyKeyId({ orderCompanyKeyId });

  const companytype_id = data1[0].company_type_id;

  if (companytype_id == 6) {
    assetId = uuidv4();
  }
  const orderEntity =  new OrderEntityMapper().map({ orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, assetId, createdBy });
    console.log("orderentity",orderEntity)
  const data2 = await orderDAO.insertOrder(orderEntity);

  const orderId = await sequelize.query(`select max(order_id) as order_id from orders`);

  console.log(orderId);

  return orderId[0];

}

// this query for check duplicate order no
const checkOrderNoDuplicate = async (orderNo, companyKeyId, orderId) => {

  const data1 = await orderDAO.checkOrderNumberDuplicate({ orderNo, companyKeyId, orderId });

  const checkExists = data1[0].total;

  const b_result = 0;

  if (checkExists > 0) {
    const b_result = 1;
  } else {
    const b_result = 0;
  }


  return b_result;

}

// this query for check duplicate order no
const uploadOrder = async (user_id, companykey_id) => {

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

  console.log('data-', checkExists);

  const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
  const error_id = data2[0][0].floor;

  const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);


  //  INSERT INTO csv_errors (error_name,error_id,user_id) VALUES (err_message,error_id,user_id);

  //console.log('rand',err_message);

  if (checkExists > 0) {

    for (var i = 0; i < checkExists; i++) {

      const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
      const error_id = data2[0][0].floor;

      const rowcount = i + 1;
      const order_status = 0;
      // const supplier_companyid = 0;

      const data3 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name='${data1[0][i].supplier_company_name}'`);

      const supplier_companyid = data3[0][0].company_key_id;

      //const data4 = await sequelize.query(`select count(*) as checkexist13  from  vw_companies WHERE company_name='${supplier_companyname}'`);

      if (supplier_companyid < 1) {
        const err_message = 'Row no # ' + rowcount + ' Company does not exists for purchase order # ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

      }

      const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);

      const b_result = data6[0][0].result;

      if (b_result == 0) {

        const err_message = 'Row no # ' + rowcount + ' ' + data1[0][i].supplier_company_name + ' does not exists in Supplier list for purchase order # ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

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

      if (CheckUom == 0) {

        const punit = data1[0][i].product_unit;

        if (data1[0][i].product_unit == '') {
          punit = 'blank';
        }

        //   const err_message = 'Row no # '+rowcount+' Product #'+ data1[0][i].product+ 'Unit # '+punit+' not valid for # '+ data1[0][0].purchase_order;

        //  const errorInsert = await errorInsert(err_message,error_id,user_id);

      }

      const data8 = await sequelize.query(`select validate_date(${data1[0][i].order_date}) as result`);

      const orderdate = data8[0][0].result;

      if (orderdate == 0) {

        const err_message = 'Row no # ' + rowcount + ' Incorrect Date Format other than DD-MM-YYYY for purchase order -->  ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

      }

      if (data1[0][i].order_expected_date != '') {

        const data9 = await sequelize.query(`select validate_date(${data1[0][i].order_expected_date}) as result`);

        const orderexpecteddate = data9[0][0].result;

        if (orderexpecteddate == 0) {

          const err_message = 'Row no # ' + rowcount + ' Incorrect order expected Date Format other than DD-MM-YYYY for purchase order -->  ' + data1[0][i].purchase_order;

          const errorInsert = await errorInsert(err_message, error_id, user_id);

        }
      } else {

        data1[0][i].order_expected_date = 'NULL';
      }

      const data9 = await sequelize.query(`SELECT COUNT(*) as checkExists12 FROM orders
                WHERE order_number = '${data1[0][i].purchase_order}' and order_company_key_id  =  ${companykey_id} and is_deleted=0`);

      const checkExists12 = data9[0][0].checkExists12;

      if (checkExists12 > 0) {

        const err_message = 'Row no # ' + rowcount + ' Invoice number already exits #  ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

      }

      const data10 = await sequelize.query(`SELECT COUNT(*) INTO checkExists13 FROM order_upload 
                WHERE 	purchase_order = '${data1[0][i].purchase_order}'
                        AND supplier_company_name != '${data1[0][i].supplier_company_name}`);

      const checkExists13 = data10[0][0].checkExists13;

      if (checkExists13 > 0) {

        const err_message = 'Row no # ' + rowcount + ' Invoice number already exits #  ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

      }

      const data11 = await sequelize.query(`SELECT COUNT(*) INTO checkExists14 FROM order_upload 
                        WHERE purchase_order = '${data1[0][i].purchase_order}'
                                AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product}`);

      const checkExists14 = data11[0][0].checkExists14;

      if (checkExists14 > 0) {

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

      if (orderid = -1) {

        const err_message = 'Row no # ' + rowcount + ' Order is already placed # ' + data1[0][i].purchase_order;

        const errorInsert = await errorInsert(err_message, error_id, user_id);

      }

      if (supplier_companyid < 1) {
        let orderid = -1;
      }

      if (orderid == 0) {

        if (data1[0][i].order_description == 'null') {
          data1[0][i].order_description = " ";
        }

       // CALL`usp_create_order`(purchaseorder, companykey_id, supplier_companyid, dataorder_date, orderexpecteddate, orderdescription, 'Open', user_id, orderid);

        const orderid = await createOrder(data1[0][i].purchase_order, companykey_id, supplier_companyid, data1[0][i].order_date, data1[0][i].order_expected_date, data1[0][i].order_description, 'Open', user_id);

        // CALL `usp_place_order`(orderid,companykey_id,user_id);

        //let order_status = 1;

      }

      if (orderid > 0) {
        await sequelize.query(`UPDATE  orders SET is_csv = 1 where order_id = ${orderid}`)

        //  let productcategory_id = await sequelize.query(`SELECT product_category_id FROM product_category 
        //	WHERE product_category_name = productcategory`);

        // let productcategorytype_id = await sequelize.query(`SELECT product_type_id FROM product_type 
        //	WHERE product_type_name = product_type`);

        if (data1[0][i].blendpercentage = '') {
          data1[0][i].blendpercentage = "100";
        }


        const b_result_add_order_product = await addOrderProduct(orderid, companykey_id, data1[0][i].product, '', '', data1[0][i].quantity, data1[0][i].unit, data1[0][i].glm, data1[0][i].mpg, data1[0][i].blend_percentage, user_id, data1[0][i].gpg); // CALLING ANOTHER SP

        if (b_result_add_order_product = -1) {

          const err_message = 'Row no # ' + rowcount + ' Product # ' + data1[0][i].product + ' already added in # ' + data1[0][i].purchase_order;

          const errorInsert = await errorInsert(err_message, error_id, user_id);

        }

        if (b_result_add_order_product = 1) {

          if (data1[0][i].link_purchase_order != 'NULL' || data1[0][i].link_purchase_order != '') {


            const data16 = await sequelize.query(`SELECT COUNT(*) as checkExist4 from orders 
                                                     WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                    AND supplier_company_key_id=${companykey_id} and is_deleted =0`);

            const checkExist4 = daa16[0][0].checkExist4


            if (checkExist4 > 0) {

              const data17 = await sequelize.query(`SELECT order_id FROM orders
                                                             WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                                AND supplier_company_key_id=${companykey_id} and is_deleted =0 limit 1`);

              const linkedorder_id = data17[0][0].order_id;

              const data18 = await sequelize.query(`SELECT order_company_key_id FROM orders
                                                             WHERE order_id=${linkedorder_id} and is_deleted =0 limit 1`);

              const linkedcompany_key_id = data18[0][0].order_company_key_id;

              if (linkedorder_id > 0) {

                //  CALL usp_link_order(orderid, companykey_id, linkedorder_id, linkedcompany_key_id, user_id, b_result);

              } else {

                const err_message = 'Row no # ' + rowcount + ' Link purchase order # ' + data1[0][i].link_purchase_order + ' does not exists for purchase order # ' + data1[0][i].purchase_order;

                const errorInsert = await errorInsert(err_message, error_id, user_id);

              }
            }
          } else {

            const err_message = 'Row no # ' + rowcount + ' Found issue in product addition...';

            const errorInsert = await errorInsert(err_message, error_id, user_id);

          }

        } else {

          const err_message = 'Row no # ' + rowcount + ' Found issue in creating order...';

          const errorInsert = await errorInsert(err_message, error_id, user_id);

        }




      }

      const data18 = await sequelize.query(`select count(*) as total from csv_errors where user_id = ${user_id}`);

      const errorCount = data18[0][0].total;

      if (errorCount > 0) {

        await sequelize.query(`update orders set is_deleted=1 WHERE order_id = ${orderid}`);

        await sequelize.query(`update order_product set is_deleted=1 WHERE order_id = ${orderid}`);


      }
    }

  }
}

const errorInsert = async (err_message, error_id, user_id) => {

  const inserError = await sequelize.query(`INSERT INTO csv_errors (error_name,error_id,user_id) VALUES ('${pg_escape_string(err_message)}','${error_id}','${user_id}')`);
}

const updateIPorderprocessflow = async (orderid, ordercompany_key_id, user_id) => {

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
  if (CheckExists > 0) {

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

    avgGLM = ((order_std_qty_kg * 1000) / order_std_qty_meter);

    //  -- Calculate average MPG for GM process loss calculation..
    order_std_qty_pieces = await sequelize.query(`SELECT (CASE 	WHEN product_uom = 'Meter' THEN SUM((product_qty/MPG))
												WHEN product_uom = 'kg' THEN SUM(((product_qty*1000)/GLM)/MPG)
												WHEN product_uom = 'Metric Ton' THEN SUM(((product_qty*1000*1000)/GLM)/MPG)
												WHEN product_uom = 'Pieces' THEN SUM(product_qty)
										 END
										)
									FROM order_product WHERE order_id=${orderid} GROUP BY product_uom`);

    avgMPG = (order_std_qty_meter / order_std_qty_pieces);

    order_std_qty_meter = fn_calculate_agg_processloss(order_std_qty_meter, process_loss_per_values);
    order_std_qty_kg = fn_calculate_agg_processloss(order_std_qty_kg, process_loss_per_values);
  }
  else {
    linked_orderid = await sequelize.query(`SELECT linked_order_id FROM order_linking WHERE order_id=${orderid}`);

    if (linked_orderid != null) {
      CheckExists = 0;
      await sequelize.query(`SELECT COUNT(*) INTO CheckExists FROM order_process_flow 
							WHERE order_id = ${linked_orderid} AND is_deleted = 0`);

      if (CheckExists > 0) {
        //	-- IF IP is having FFM then do following 		
        await sequelize.query(`SELECT COUNT(*) INTO CheckExists FROM t_company_roles WHERE company_role_shortname = 'FFM'`);
        if (CheckExists > 0) {
          //-- Calculate process loss aggregation %
          //  startIndex = (SELECT SNo FROM t_process_loss WHERE process_shortname = 'FFM');
          //  endIndex = (SELECT SNo FROM t_process_loss WHERE process_shortname = supplier_companytype_shortname);
          //  process_loss_per_values = (SELECT group_concat(process_loss) FROM t_process_loss
          // 				WHERE SNo >= startIndex AND SNo < endIndex );

          //           -- as per calculation excel sheet we are using same value of GLM which we are having for GM
          //  avgGLM = (SELECT avg_GLM FROM order_process_flow WHERE order_id=linked_orderid);
        }
        else {
          // -- IF IP is having GFM then do following 
          CheckExists = 0;
          await sequelize.query(`SELECT COUNT(*) INTO CheckExists FROM t_company_roles WHERE company_role_shortname = 'GFM'`);
          if (CheckExists > 0) {
            //	-- Calculate process loss aggregation %
            startIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = 'GFM'`);
            endIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = ${supplier_companytype_shortname}`);
            process_loss_per_values = await sequelize.query(`SELECT group_concat(process_loss) FROM t_process_loss
									WHERE SNo >= startIndex AND SNo < endIndex`);

            avgGLM = await sequelize.query(`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
            avgGLM = fn_calculate_agg_processloss(avgGLM, process_loss_per_values);
          }
          else {
            // -- ELSE IF IP is having SPG then do the following
            // -- Calculate process loss aggregation %
            startIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = 'SPG'`);
            endIndex = await sequelize.query(`SELECT SNo FROM t_process_loss WHERE process_shortname = ${supplier_companytype_shortname}`);
            process_loss_per_values = await sequelize.query(`SELECT group_concat(process_loss) FROM t_process_loss
									WHERE SNo >= startIndex AND SNo < endIndex`);

            avgGLM = await sequelize.query(`SELECT avg_GLM FROM order_process_flow WHERE order_id=${linked_orderid}`);
            avgGLM = fn_calculate_agg_processloss(avgGLM, process_loss_per_values);
          }
        }

        order_std_qty_meter = await sequelize.query(`SELECT order_qty_meter FROM order_process_flow WHERE order_id=${linked_orderid}`);
        order_std_qty_meter = fn_calculate_agg_processloss(order_std_qty_meter, process_loss_per_values);

        order_std_qty_kg = await sequelize.query(`SELECT order_qty_kg FROM order_process_flow WHERE order_id=${linked_orderid}`);
        order_std_qty_kg = fn_calculate_agg_processloss(order_std_qty_kg, process_loss_per_values);

      }
    }
  }
};

const getOrderEmailUsers = async (value) => {
    return await orderDAO.getOrderEmailUsers(value);

}

//  to get the orderId by orderNumber
const getOrderIdByOrderNumber = async (order_number, order_companykeyid) => {
    let orderid;
    const checkOrderExists = await orderDAO.checkIsOrderExists(order_number, order_companykeyid,"orders","order_number","order_company_key_id");
    if (checkOrderExists[0].count > 0) {
        const checkOrderPlaced = await orderDAO.checkOrderPlaced({order_number, order_companykeyid});
        if (checkOrderPlaced[0].is_order_placed == 0) {
            orderid = await orderDAO.getOrderIdByOrderNumber({order_number, order_companykeyid});
            orderid = orderid[0].order_id;
        }
        else {
            orderid = -1;
        }

    }
    else {
      orderid = -1;
    }
    return orderid;
  }

//  to update the order
const updateOrder = async (value) => {
    const orderEntity =  new OrderEntityMapper().map(value);
    console.log("orderentity",orderEntity)
    await orderDAO.updateOrder(orderEntity)
    return [1];
}

//  to update the products in an Oder
const updateOrderProduct = async (orderProductId, companyKeyId, productName, productDescription, productId, productQty, productUom, pGLM, pMPG, blendPercentage, userId, pGPG) => {
  // const updateOrderProduct = async (order_productid, companykey_id, productname, productdescription, productid, productqty, productuom, p_GLM, p_MPG, blendpercentage, user_id, p_GPG) => {
    const CheckExists1 = await orderDAO.checkIsGarmenter({companyKeyId});  //checkIsGarmenter
    console.log("CheckExists1", CheckExists1)
    if (CheckExists1[0].count === 0) {
        pGLM = null;
        pMPG = null;
    }
    const CheckExists2 = await orderDAO.checkIsFlatknitterOrYarnDyeing({companyKeyId});  ////checkIsFlatknitterOrYarnDyeing
    console.log("CheckExists2", CheckExists2);
    if (CheckExists2[0].count === 0) {
        pGPG = null;
    }

    if (productId === '') {
        await addProductByProductName(companyKeyId, productName, productDescription, productUom, userId);
    }

    if (productId != '0') {
      const orderProductEntity = new OrderProductEntityMapper().map({productQty, productId, productDescription, productUom, pGLM, pMPG, pGPG, blendPercentage, userId, orderProductId});
      console.log("orderProductEntity",orderProductEntity);
        await orderDAO.updateOrderProduct(orderProductEntity);
        return [1];
    } else {
        return [0];
    }
}

//  to unlink the order
const unlinkOrder = async (value) => {
    await orderDAO.unlinkOrder(value);
    return [1];
}

//  to link the order
const linkOrder = async ( orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId ) => {
    let orderLinkingId;
    let checkExists = 0;
    let b_result;

    const data = await orderDAO.checkOrderExists(orderId, orderCompanyKeyId,"order_linking","order_id","order_company_key_id");
    checkExists = data[0]?.count || 0;

    // console.log("checkExists in link",checkExists);

    if (checkExists > 0) {  
        const orderlinkingData = await orderDAO.getOrderLinkingId({ orderId, orderCompanyKeyId });
        // console.log("orderlinkingData",orderlinkingData);
        orderLinkingId = orderlinkingData[0]?.order_linking_id;
        // console.log("orderLinkingId",orderLinkingId);
        await orderDAO.updateOrderLinking({ linkedOrderId, linkedCompanyKeyId, userId, orderLinkingId })
    } else {
        orderLinkingId = await getNextIdtoInsert('order_linking_id', "order_linking")
        await orderDAO.insertOrderLinking({ orderLinkingId, orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId });
        // const lastInsertedId = await sequelize.query(`SELECT MAX(order_linking_id) as last_id from order_linking`) // Access the returned ID // redundant not required

        // orderLinkingId = lastInsertedId[0][0].last_id;
        //  console.log('Order Linking Id is lastInsertedId[0][0].last_id', lastInsertedId[0][0].last_id)
    }

    if (orderLinkingId > 0) {
        let linkedOrderAssetId = await orderDAO.getAssetIdByLinkedId({ linkedOrderId });
        linkedOrderAssetId = linkedOrderAssetId != null ? linkedOrderAssetId : 'ab';
        console.log("linkedOrderAssetId",linkedOrderAssetId)
        await orderDAO.updateOrderForLinkOrder({linkedOrderAssetId, userId, orderId});
        b_result = 1;
    } else {
        b_result = 0;
    }

  return b_result;
};

//  to delete Order
const deleteOrder = async (value) => {
    await orderDAO.deleteOrder(value)
    return [value.orderId, 1]
}

//  to delete Order
const deleteOrderProduct = async (value) => {
  await orderDAO.deleteOrderProduct(value);
    return [value.orderProductId, 1]
}

//to check whether the shipment is started or not 
const isOrderShipmentStarted = async (orderid) => {
  const response = await sequelize.query(`SELECT COUNT(*) FROM order_shipments
    WHERE 	order_id = ${orderid}
            AND is_deleted = 0;`)
  return response[0][0].count;
}

// SERVICE TO GET ALL LINKING ORDERS WITH PAGINATION AND SEARCH TEXT FEATURE
const getLinkingOrders = async (companykey_id, from_date, to_date, search_text, page_size, page_number) => {
  var totalRecords = 0
  // console.log(totalRecords)
  var limitQuery = "";
  var searchQuery = "";
  const recordEndCount = page_number * page_size; // SETTING END COUNT
  const recordStartCount = recordEndCount - page_size + 1; // GETTING START COUNT FROM START COUNT
  var dateQuery = "";

  limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

  if (from_date != "" && to_date != "") {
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

const generateOrder = async (shipmentId, orderNumber, userId) => {
  const checkExists = await checkIfSomethingExists("order_shipments","shipment_id",shipmentId);
  console.log("checkExists",checkExists)
  if(!checkExists) {
    if (orderNumber = '') 
      orderNumber = concat('SYS-',FLOOR(rand() * 90000 + 10000));     
    console.log("indissdeeeeeeeeeeee")  
    const orderDescription = 'AUTO-GENERATED Order by system';
    const orderStatus = 'Placed';
    const orderCompanyKeyId = await getId("buyer_company_key_id", shipmentId, "shipment", "shipment_id");
    console.log("orderCompanyKeyId",orderCompanyKeyId)
    const supplierCompanyKeyId = await getId("seller_company_key_id", shipmentId, "shipment", "shipment_id");
    const companyTypeId = await getId("company_type_id", orderCompanyKeyId[0], "company_type_map", "company_key_id");
    if (companyTypeId = 6) 
    assetIdTemp = 90704;
    // assetIdTemp = (SELECT uuid_generate_v4());
    const orderId =  getNextIdtoInsert("order_id","orders");
    const orderEntity = new OrderEntityMapper().map({ shipmentId, orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId, supplierCompanyKeyId, userId});
    //const orderProductEntity = new OrderProductEntityMapper().map({ orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId, supplierCompanyKeyId, userId});
    await orderDAO.generateOrder(orderEntity);
  }
}

export default {
  viewOrder,
  getNewIncomingOrdersCount,
  getOrderProduct,
  getproductcategory,
  updateOrderRead,
  //gettagrequeststatus,
  //getsuppliercompanies,
  cancelOrder,
  ///createtagrequest,
  //getDashboardOrders,
  placeOrder,
  updateorderprocessflow,
  updateIPorderprocessflow,
  getUom, createOrder,checkOrderNoDuplicate, addOrderProduct,uploadOrder,
  getOrderEmailUsers, getOrderIdByOrderNumber, updateOrder, updateOrderProduct,
  deleteOrder, deleteOrderProduct, unlinkOrder, isOrderShipmentStarted, getLinkingOrders, linkOrder,
  getIncomingOrder, getOutgoingOrder, generateOrder
}
