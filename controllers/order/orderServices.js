import sequelize from "../../config/config.js"
import { v4 } from 'uuid';
//import { QueryTypes } from 'sequelize';
import orderDAO from "./orderDAO.js";
// import { UomDTO } from "../../utils/DTO/uomDTO.js";
import { UomDTOMapper } from "../../utils/dtoMappers/uomDTOMapper.js"
import { checkIfSomethingExists, getNextIdToInsert, getId } from "../../helpers/commonFunctions.js";
import { ORDERS } from "../../helpers/commonStrings.js"
import OrderDTOMapper from "../../utils/dtoMappers/orderDTOMapper.js";
import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js";
import { OrderProductEntityMapper } from "../../utils/entitiesMappers/OrderProductEntityMapper.js";
import OrderProductDTOMapper from "../../utils/dtoMappers/OrderProductDTOMapper.js";
import { orderErrorMessage } from "../../utils/Messages.js";
import httpStatus from "http-status";
import { APIError } from "../../utils/api-error.js"
import companyDAO from "../company/companyDAO.js";

//import  uploadController  from "../upload/uploadController.js";
// import { CompanyViewsDTO } from "../../utils/DTO/companyViewsDTO.js";

//const fileR = require('../upload/uploadController.js');

// this query is user for vieworder bu order_id
const viewOrder = async (value) => {
  const orderDetails = await orderDAO.viewOrder(value)
  const productDetails = await orderDAO.getOrderProduct(value)
  const [OrdersDetail] = orderDetails
  const orderDTO = new OrderDTOMapper().map(OrdersDetail, productDetails);
  return orderDTO;
};

//  for getting incoming orders
const getIncomingOrders = async (companyKeyId, fromDate = '', toDate = '', searchText = '', dbParamText = '', action = '', pageSize = 12, pageNumber = 1, orderStatus = '', birlaProduct = '') => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  let totalLength = 0
  let orderDTO = []
  const orderCompanyKeyIdArray = await orderDAO.getOrderCompanyKeyId({ companyKeyId });
  //console.log("orderCompanyKeyIdArray", orderCompanyKeyIdArray)
  const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
  // console.log("orderCompanyKeyIds", orderCompanyKeyIds)
  if (orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD) {
    const orders = await orderDAO.downloadIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, orderStatus, birlaProduct });
    console.log(orders, "checking data111")
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
    return orderDTO
  }
  else {
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
    const orders = await orderDAO.getIncomingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize, recordStartCount, orderStatus, birlaProduct });
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
    totalLength = await orderDAO.getIncomingOrdersCount({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, orderStatus, birlaProduct })

    return [orderDTO, totalLength.length]
  }


}

const getOutgoingOrders = async (companyKeyId, fromDate = '', toDate = '', searchText = '', dbParamText = '', action = '', pageSize = 12, pageNumber = 1, orderStatus = '', birlaProduct = '') => {
  //  const companyId = await getId('company_id',companyKeyId,'vw_companies','company_key_id');// present in SP but not in API(may be not req)
  let orderDTO = []
  let totalLength = 0
  const orderCompanyKeyIdArray = await orderDAO.getOrderCompanyKeyId({ companyKeyId });
  const orderCompanyKeyIds = orderCompanyKeyIdArray.map(company => company.company_key_id);
  if (orderCompanyKeyIds != undefined && action === ORDERS.DOWNLOAD) {
    const orders = await orderDAO.downloadOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, orderStatus, birlaProduct });
    orderDTO = orders.map((orders) => new OrderDTOMapper().map(orders))
  }
  else if (orderCompanyKeyIds) {
    const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
    const orders = await orderDAO.getOutgoingOrders({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, pageSize, recordStartCount, orderStatus, birlaProduct });
    //console.log(orders)
    orderDTO = orders.map((order) => new OrderDTOMapper().map(order))
    totalLength = await orderDAO.getOutgoingOrdersCount({ orderCompanyKeyIds, fromDate, toDate, searchText, dbParamText, orderStatus, birlaProduct })
  }
  return [orderDTO, totalLength.length]
}
// this query is used to get the new record count 
const getNewIncomingOrdersCount = async (value) => {
  return await orderDAO.getNewIncomingOrdersCount(value)
};

const getOrderProduct = async (value) => {
  const ordersProduct = await orderDAO.getOrderProduct(value);
  const orderDTO = ordersProduct.map((ordersProduct) => new OrderProductDTOMapper().map(ordersProduct));
  return orderDTO

};

const updateOrderRead = async (value) => {
  return await orderDAO.updateOrderRead(value)
};
const cancelOrder = async (value) => {
  await orderDAO.cancelOrder(value);
  console.log(value, "valuee")
  const data = await orderDAO.getOrderNumberByOrderId(value);
  return data[0]['order_number'];
};

const placeOrder = async (value) => {
  console.log('Place', value)
  // var orderStdQtyMeter = 0;
  // var orderStdQtyKg = 0;

  // var getOrderStdQtyPieces = 0;

  // var avgGLM = 0;
  // // var avgMPG = 0;
  // // var avgGPG = 0;
  // console.log("companyTypeShortName", value)
  const order = await orderDAO.placeOrder(value);
  const data = await orderDAO.getOrderNumberByOrderId(value);
  return data[0]['order_number'];
  //    const companyTypeShortName = await orderDAO.getCompanyTypeShortNameFromCompanyKeyID(value)
  //    value.companyTypeShortName=companyTypeShortName[0].company_type_shortname
  //    if(value.companyTypeShortName!='BR'&&value.companyTypeShortName!='BC' && value.companyTypeShortName!='TR' ){
  //     if(value.companyTypeShortName=='GM'){
  //      var orderStdQtyMeter =  await orderDAO.getOrderStdQtyMeter(value)
  //      value.orderStdQtyMeter=orderStdQtyMeter[0].case
  //      console.log("orderStdQtyMeter", orderStdQtyMeter)
  //      var orderStdQtyKg =  await orderDAO.getOrderStdQtyKg(value) 
  //      value.orderStdQtyKg=orderStdQtyKg[0].case
  //      console.log("orderStdQtyKg", orderStdQtyKg)
  //      var avgGLM = (value.order_std_qty_kg * 1000) / value.order_std_qty_meter;
  //      console.log("avgGLM", avgGLM)
  //     var getOrderStdQtyPieces = await orderDAO.getOrderStdQtyPieces(value)
  //     value.getOrderStdQtyPieces=getOrderStdQtyPieces[0].case
  //     console.log("orderStdQtyKg", getOrderStdQtyPieces)
  //     }
  //     // TODO this place API will be done while mass balancing of IP and FK
  //   else{
  // const linkedOrderId = await orderDAO.getLinkedOrderIDByOrderId(value)
  // value.linkedOrderId=linkedOrderId[0].linked_order_id
  // console.log("getLinkedOrderIDByOrderId",linkedOrderId)
  // if(value.linkedOrderId!=null)
  // {
  //   const orderProcessFlowId = await orderDAO.getOrderProcessFlowByOrderID(value)
  //   console.log("orderProcessFlowId",orderProcessFlowId)
  // }
  //   }
  //    }
  //    console.log("companyTypeShortName",value)
  //     //await updateorderprocessflow(value.orderId, value.orderCompanyKeyId, value.userId);
  //   return order;
};


const updateIPOrderProcessFlow = async (value) => {
  const supplierCompanyKeyId = await orderDAO.getSupplierCompanyKeyIdFromOrderID(value)
}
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
      const order_std_qty_pieces = data4[0][0].case;
      var avgMPG = (order_std_qty_meter / order_std_qty_pieces);
      is_valid_entry = 1;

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
      if (linked_orderid != null && linked_orderid != "undefined" && linked_orderid[0].length > 0) {

        const CheckExists = await sequelize.query(`SELECT COUNT(*) FROM order_process_flow 
                                WHERE order_id = ${linked_orderid} AND is_deleted = 0;`);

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
const getUom = async (companyKeyId, unitMapType) => {

  if (unitMapType.length === 0) {
    const data = await orderDAO.getUomWithoutType();

    return data;

  } else {
    const data = await orderDAO.getUomWithType({ companyKeyId: companyKeyId, unitMapType: unitMapType })

    return data;
  }
  //  const result = data[0].map((uomData) => new UomDTO(uomData).getUomAndId());
  const result = UomDTOMapper.getUomDetails(data[0]);
  return result;
}

const addOrderProductForCsv = async (value, company_key_id, productName) => {
  //console.log("FDSJDK", value, company_key_id, productName)

  value.GLM = 0;

  value.MPG = 0;

  if (value.GPG == '') {
    value.GPG = 0;
  }
  value.company_key_id = company_key_id
  // console.log("KHANS,", company_key_id)
  //const orderProductEntity = new OrderProductEntityMapper().map({productQty, productId, productDescription, productUom, GLM, MPG, GPG, blendPercentage, userId, orderId});

  const data1 = await orderDAO.checkCompanyTypeMapping({ company_key_id });

  const checkExist = data1[0].total;

  if (checkExist == 0) {
    value.GLM = 0;// to confirm on this With Anil
    value.MPG = 0;// to confirm on this With Anil
  }

  const data2 = await orderDAO.checkCompanyTypeMappingFkYd({ company_key_id });

  const checkExist2 = data2[0].total;

  if (checkExist2 == 0) {
    value.GPG = 0;// to confirm on this With Anil
  }

  let b_result = 0;

  let productIds = 0;
  if (value.product_id == 0) {

    value.product_name = productName;

    productIds = await addProductByProductName(value)
    console.log('productIds', productIds, value)
    if (productIds == 0) {
      b_result = -2;
    } else {
      b_result = 1;
    }
  }

  console.log('outsode', productIds)

  if (productIds != 0) {

    value.product_id = productIds

    let data3 = await orderDAO.checkOrderProductCount(value);

    const checkExist3 = data3[0].total;

    console.log('eveing', value)

    const checkSameProduct = await orderDAO.checkSameProduct(value)

    if (checkSameProduct > 0 && checkExist3 > 0) {
      b_result = 1;
      console.log('tesyingHere')

    } else if (checkExist3 == 0) {
      console.log('tesyingHere2', value)
      data3 = await orderDAO.insertDataOrderProduct(value)

      b_result = 1;

    } else {
      b_result = 0;
    }

  }
  return b_result;
}


const addOrderProduct = async (value, company_key_id, productName) => {
  console.log("FDSJDK", value, company_key_id, productName)
  if (value.GLM == '') {
    value.GLM = 0;
  }
  if (value.MPG == '') {
    value.MPG = 0;
  }
  if (value.GPG == '') {
    value.GPG = 0;
  }
  //const orderProductEntity = new OrderProductEntityMapper().map({productQty, productId, productDescription, productUom, GLM, MPG, GPG, blendPercentage, userId, orderId});

  const data1 = await orderDAO.checkCompanyTypeMapping({ company_key_id });

  const checkExist = data1[0].total;

  if (checkExist == 0) {
    value.GLM = 0;// to confirm on this With Anil
    value.MPG = 0;// to confirm on this With Anil
  }

  const data2 = await orderDAO.checkCompanyTypeMappingFkYd({ company_key_id });

  const checkExist2 = data2[0].total;

  if (checkExist2 == 0) {
    value.GPG = 0;// to confirm on this With Anil
  }

  let b_result = 0;


  if (value.product_id == 0) {

    value.product_name = productName;
    value.company_key_id = company_key_id
    const productIds = await addProductByProductName(value)
    if (productIds == 0) {
      b_result = 1;
    } else {
      b_result = 0;
    }
  }

  if (value.product_id != 0) {

    let data3 = await orderDAO.checkOrderProductCount(value);

    const checkExist3 = data3[0].total;

    if (checkExist3 == 0) {
      console.log('test here', value)
      data3 = await orderDAO.insertDataOrderProduct(value)

      b_result = 1;

    } else {
      throw new APIError(httpStatus.CONFLICT, orderErrorMessage.error.productExists);
    }

  } else {
    b_result = 0;
  }
  return b_result;
}

// this query for add product
const addProductByProductName = async (value) => {
  console.log('new', value)
  let productId = 0;

  const v_companytype_name = await orderDAO.getCompanyTypeShortName(value);

  const v_companytype = v_companytype_name[0].company_type_shortname;

  console.log('bbbb', v_companytype)

  const data2 = await orderDAO.saveProductTypeIds(value);

  console.log('saveProductTypeIds', data2)

  // data2 = await sequelize.query(`SELECT COUNT(*) as total FROM t_product_type_ids`);

  const checkExist = data2.length;

  if (checkExist > 0) {

    if (v_companytype != 'BR') {
      // value.company_key_id = null;
    }
    console.log('ZNNN')
    const data3 = await orderDAO.getCountProductByProductName(value);

    //const checkExist2 = data3[0].total;
    const checkExist2 = data3.length;
    console.log('checkE', checkExist2, data3)
    if (checkExist2 > 0) {

      const data4 = await orderDAO.getProductIdByProductName(value);

      if (data4.length > 0) {

        productId = data4[0].product_id;

      }

    } else {
      // TODO: need product DTO and DAO have to extend here
      // if (v_companytype == 'BR') {
      //   const vProductTypeId = data2[0].product_type_id;
      //   value.vProductTypeId = vProductTypeId
      //   const data6 = await orderDAO.insertProductByProductName(value);

      //   productId = await sequelize.query(`select MAX(product_id) as product_id from product`);

      //   productId = productId[0][0].product_id

      // } else {
      //   productId = 0;

      // }

      productId = 0;

    }
  } else {
    productId = 0;

  }

  return productId;

}

const createOrderCSV = async (orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, userId) => {

  let assetId = null;

  const data1 = await orderDAO.getCompanyKeyId({ orderCompanyKeyId });

  const companytype_id = data1[0].company_type_id;

  if (companytype_id == 6) {
    assetId = v4();
  }
  const orderEntity = new OrderEntityMapper().map({ orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, assetId, userId });
  const data2 = await orderDAO.insertOrderCSV(orderEntity);

  const orderId = await sequelize.query(`select max(order_id) as orderId from orders`);

  return orderId[0];

}

// this query for create order
const createOrder = async (orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, createdBy) => {

  let assetId = null;
  let userId = createdBy

  const data1 = await orderDAO.getCompanyKeyId({ orderCompanyKeyId });

  const companytype_id = data1[0].company_type_id;
  const orderNoDuplicate = await orderDAO.checkOrderNumberDuplicate({ orderNo: orderNumber, companyKeyId: orderCompanyKeyId })
  if (orderNoDuplicate[0].count > 0) {
    throw new APIError(httpStatus.CONFLICT, orderErrorMessage.error.orderPOExists);
  }
  else {
    if (companytype_id == 6) {
      assetId = v4();
    }
    const orderEntity = new OrderEntityMapper().map({ orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderStatus, orderDescription, orderExpectedDate, assetId, userId });
    const data2 = await orderDAO.insertOrder(orderEntity);

    const orderId = await sequelize.query(`select max(order_id) as orderId from orders`);

    return orderId[0];
  }
}

// this query for check duplicate order no
const checkOrderNoDuplicate = async (value) => {
  console.log("checkOrderNoDuplicate SERVICE", value)
  const data1 = await orderDAO.checkOrderNumberDuplicate(value);
  if (data1[0].count > 0) {
    throw new APIError(httpStatus.CONFLICT, orderErrorMessage.error.orderPOExists);
  }

  // const checkExists = data1[0].total;
  // const b_result = 0;

  // if (checkExists > 0) {
  //   const b_result = 1;
  // } else {
  //   const b_result = 0;
  // }


  // return b_result;

}

// this query for check duplicate order no
const uploadOrder = async (value, companyId, userId, isDummy) => {
  //const companyId = req.user.companyId
  //console.log('value', value)
  //await orderDAO.deleteCsvData(value);
  var err_message


  // const data1 = await orderDAO.getOrderUploadData(value)  

  //const checkExists = data1.length;

  //console.log('data-', checkExists);

  // const t = await sequelize.transaction();

  await sequelize.query(`BEGIN`);

  const errors = [];

  const length = value.entities.length
  const entities = value.entities

  //console.log('length', entities)

  if (length < 1) {

    var err_message = 'Please fill all required fields';
    err_message = { err_message }
    errors.push(err_message);

  }

  for (let i = 0; i < length; i++) {

    //console.log('Loop54-'+i, entities[i].product)
    // console.log('Loop345-'+i, entities[0].product)
    // console.log('Loop445-'+i, entities[1].product)

    //const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
    //const error_id = data2[0][0].floor;

    const rowcount = i + 1;
    const order_status = 0;
    // const supplier_companyid = 0;
    entities[i].supplier_company_name = entities[i].supplier_company_name.trim()
    entities[i].purchase_order = entities[i].purchase_order.trim()
    entities[i].product = entities[i].product.trim()

    const productDetails = await orderDAO.getProductDetails({ productName: entities[i].product })

    if (productDetails.length < 1) {

      var err_message = 'Row Number # ' + rowcount + ' ' + entities[i].product + ' does not exists ';
      err_message = { rowcount: err_message }
      errors.push(err_message);
    }

    if (productDetails.length > 0) {
      entities[i].product_unit = productDetails[0].product_uom 
      entities[i].blend_percentage = productDetails[0].blend_percentage 
    }

    // // CHECK IF COMPANY IS ACTIVE 
    // const isActiveCompany = await companyDAO.getCompanyStatusAndCompanyIdfromCompanyName(entities[i]?.supplier_company_name)

    // // IF COMPANY IS INACTIVE THROW AN ERROR
    // if (isActiveCompany.length > 0 && isActiveCompany[0]?.is_active != 1) {
    //   console.log("isActiveCompany ", isActiveCompany, " ", isActiveCompany?.is_active !== 1)
    //   var err_message = 'Row Number # ' + rowcount + ' Company with the name ' + entities[i].supplier_company_name + ' does not exists ';
    //   err_message = { rowcount: err_message }
    //   errors.push(err_message);
    // }

    //console.log('product unit',entities[i].product_unit)

    // const supplierCompanyId = await orderDAO.getCompanyKeyIdFromCompanyName({ supplierCompanyName: entities[i].supplier_company_name })

    // Restricitng real accounts to place the orders to the dummy accounts
    const supplierCompanyId = await orderDAO.getCompanyKeyIdFromCompanyNameEliminateDummyAccounts({ isDummy: isDummy, supplierCompanyName: entities[i].supplier_company_name })

    if (supplierCompanyId < 1) {
      var err_message = 'Row Number # ' + rowcount + ' Company does not exists for purchase order # ' + entities[i].purchase_order;
      err_message = { rowcount: err_message }
      errors.push(err_message);

    }



    const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid('${companyId}', '${supplierCompanyId}') as result`);

    const b_result = data6[0][0].result;

    if (b_result == 0) {

      var err_message = 'Row Number # ' + rowcount + ' ' + entities[i].supplier_company_name + ' does not exists in Supplier list for purchase order # ' + entities[i].purchase_order;
      err_message = { rowcount: err_message }
      errors.push(err_message);

    }
    // BELOW CODE NOT REQUIRED AS PRODUCT UNIT IS FETCHED FROM MASTER DIRECTLY AND NOT A USER INPUT ANYMORE.
    // const checkUom = await orderDAO.getProductUomCount({ productUnit: entities[i].product_unit, companyKeyId: companyId })

    // if (checkUom == 0) {

    //   const punit = entities[i].product_unit;

    //   if (entities[i].product_unit == '') {
    //     punit = 'blank';
    //   }

    //   var err_message = 'Row Number # ' + rowcount + ' Product #' + entities[i].product + 'Unit # ' + punit + ' not valid for # ' + entities[i].purchase_order;
    //   err_message = { rowcount: err_message }
    //   errors.push(err_message);

    // }
    // TODO: NEED TO CONFIRM TO ANIL SIR: COMMENTED AS IT WAS THROWING ERROR AND SEEMS TO BE REDUNDANT.
    // const data8 = await sequelize.query(`select validate_date('${entities[i].order_date}') as result`);
    // console.log("data8", data8)
    // const orderdate = data8[0][0].result;
    // console.log("ORDERDATE", orderdate)
    // if (orderdate == 0) {

    //   var err_message = 'Row Number # ' + rowcount + ' Incorrect Date Format other than DD-MM-YYYY for purchase order  ' + entities[i].purchase_order;
    //   err_message = { rowcount: err_message }
    //   errors.push(err_message);

    // }
    // var orderexpecteddate = null
    // console.log("entities[i].order_expected_date", entities[i].order_expected_date)
    // if (entities[i].order_expected_date != '' && entities[i].order_expected_date != null) {

    //   const data9 = await sequelize.query(`select validate_date('${entities[i].order_expected_date}') as result`);

    //   orderexpecteddate = data9[0][0].result;
    //   console.log("ORDEREXPECTED", orderexpecteddate)
    //   if (orderexpecteddate == 0) {

    //     var err_message = 'Row Number # ' + rowcount + ' Incorrect order expected Date Format other than DD-MM-YYYY for purchase order  ' + entities[i].purchase_order;
    //     err_message = { rowcount: err_message }
    //     errors.push(err_message);

    //   }
    // } else {

    //   entities[i].order_expected_date = null;

    // }

    const checkExists12 = await orderDAO.getOrderCountWithOrderNumber({ purchaseOrder: entities[i].purchase_order, companyKeyId: companyId })

    // if (checkExists12 > 0) {

    //   var err_message = 'Row no # ' + rowcount + ' Invoice number already exits #  ' + entities[i].purchase_order;
    //   err_message = {rowcount:err_message}
    //   errors.push(err_message);

    // }

    let checkPurchaseCount = value.getByPurchaseOrder(entities[i].purchase_order)
    let checkCompanyCount = value.getBySupplierCompanyNameCount(entities[i].supplier_company_name)
    // console.log("CSV Check ew", checkCompanyCount.length, checkPurchaseCount.length)
    // if (checkCompanyCount.length != checkPurchaseCount.length) {
    //   var err_message = 'Row no# ' + rowcount + ' same invoice number ' + entities[i].purchase_order + ' for different companies #  ' + entities[i].supplier_company_name;
    //   err_message = { rowcount: err_message }
    //   errors.push(err_message);
    // }

    if (checkPurchaseCount.length > 1) {
      let checkPurchaseAndSupplierCount = value.getByPurchaseOrderAndSupplierCompanyName(entities[i].purchase_order, entities[i].supplier_company_name)

      if (checkPurchaseAndSupplierCount.length < 2) {
        var err_message = 'Row Number # ' + rowcount + ' PO No. #' + entities[i].purchase_order + ' already exists # ' + entities[i].supplier_company_name;
        err_message = { rowcount: err_message }
        errors.push(err_message);
      }
    }
    else if (checkExists12 > 0) {

      var err_message = 'Row Number # ' + rowcount + ' PO No. already exits #  ' + entities[i].purchase_order;
      err_message = { rowcount: err_message }
      errors.push(err_message);

    }
    //TODO: Will chekc this

    // const checkExists13 = await orderDAO.getOrderUploadCountWithOrderNumber({ purchaseOrder: entities[i].purchase_order, supplierCompanyName: entities[i].supplier_company_name })

    // if (checkExists13 > 0) {

    //   var err_message = 'Row no # ' + rowcount + ' Invoice number already exits #  ' + entities[i].purchase_order;
    //   err_message = {rowcount:err_message}
    //   errors.push(err_message);

    // }
    const productValue = entities[i].product;


    var checkVal = value.getByPurchaseOrderAndSupplierCompanyNameAndProduct(entities[i].purchase_order, entities[i].supplier_company_name, productValue)

    if (checkVal.length > 1) {
      let totalQty = 0
      for (let k = 0; k < checkVal.length; k++) {
        totalQty += checkVal[k].quantity
      }
      entities[i].quantity = totalQty
    }
    //  } else {

    var checkVal = []
    //value.getByPurchaseOrderAndSupplierCompanyNameAndProduct = []
    //entities[i].product =  productValue

    // console.log('checkkkkkkk',Check)

    // const checkExists14 = await orderDAO.getOrderUploadCountWithProduct({ purchaseOrder: entities[i].purchase_order, supplierCompanyName: entities[i].supplier_company_name, product: entities[i].product })
    const checkExists14 = 0

    var orderId = await getOrderIdByOrderNumberCsv(entities[i].purchase_order, companyId)

    if (orderId == -1) {

      var err_message = 'Row Number # ' + rowcount + ' Order is already placed # ' + entities[i].purchase_order;
      err_message = { rowcount: err_message }
      errors.push(err_message);

    }

    if (supplierCompanyId < 1) {
      orderId = -1;
    }

    if (orderId == 0) {

      if (entities[i].order_description == 'null') {
        entities[i].order_description = " ";
      }

      const orderIdInsert = await createOrderCSV(entities[i].purchase_order, companyId, supplierCompanyId, entities[i].order_date, 'Open', entities[i].order_description, entities[i].order_expected_date, userId);  // TODO: To check if we need to pass above validated date here i.e, orderdate and orderexpecteddate

      orderId = orderIdInsert[0].orderid

      console.log('orderiD', orderId)

      await placeOrder({ orderId: orderId, orderCompanyKeyId: companyId, userId: userId })

      let order_status = 1;

    }

    if (orderId > 0) {
      await orderDAO.updateCsv({ orderId: orderId })

      //  let productcategory_id = await sequelize.query(`SELECT product_category_id FROM product_category 
      //	WHERE product_category_name = productcategory`);

      // let productcategorytype_id = await sequelize.query(`SELECT product_type_id FROM product_type 
      //	WHERE product_type_name = product_type`);

      if (entities[i].blendpercentage == '') {
        entities[i].blendpercentage = "100";
      }
      console.log('OrderId', orderId)

      const b_result_add_order_product = await addOrderProductForCsv({ supplierCompanyId: supplierCompanyId, order_id: orderId, product_id: 0, product_description: entities[i].product_description, product_qty: entities[i].quantity, product_uom: entities[i].product_unit, blend_percentage: entities[i].blend_percentage, created_by: userId, GPG: entities[i].gpg }, companyId, entities[i].product);

      console.log('ABCD', b_result_add_order_product)

      if (b_result_add_order_product == -1) {

        var err_message = 'Row Number # ' + rowcount + ' Product # ' + entities[i].product + ' already added in # ' + entities[i].purchase_order;
        err_message = { rowcount: err_message }
        errors.push(err_message);

      }

      if (b_result_add_order_product == -2) {

        var err_message = 'Row Number # ' + rowcount + ' Product # ' + entities[i].product + ' does not exist for this Purchase order # ' + entities[i].purchase_order;
        err_message = { rowcount: err_message }
        errors.push(err_message);

      }

      if (b_result_add_order_product == 1) {

        if (entities[i].link_purchase_order != null) {
          if (entities[i].link_purchase_order != '') {
            console.log('codeHere1', entities[i].link_purchase_order)
            const checkExist4 = await orderDAO.getCountOrderByOrderNumber({ linkPurchaseOrder: entities[i].link_purchase_order, companyKeyId: companyId })
            console.log('codeHere12', checkExist4)
            if (checkExist4 > 0) {

              const linkedOrderId = await orderDAO.getOrderIdByOrderNumberCSV({ linkPurchaseOrder: entities[i].link_purchase_order, companyKeyId: companyId })

              // console.log("KHANSSS", linkedCompanyKeyId)
              if (linkedOrderId > 0) {
                const linkedCompanyKeyId = await orderDAO.getOrderCompanyIdBylinkedNumber({ linkedOrderId: linkedOrderId })
                console.log("KHANSLINKING", linkedCompanyKeyId, linkedOrderId)
                await linkOrder(orderId, companyId, linkedOrderId, linkedCompanyKeyId, userId)

              } else {
                console.log('err')
                console.log("KHANSLINKING1")
                var err_message = 'Row Number # ' + rowcount + `PO No. # ` + entities[i].purchase_order + ` can't be linked since the mentioned PO # ` + entities[i].link_purchase_order + ` has already been used. Please update the PO No.`;
                err_message = { rowcount: err_message }
                errors.push(err_message);

              }
            }
            else {
              var err_message = 'Row Number # ' + rowcount + `PO No. # ` + entities[i].purchase_order + ` can't be linked since the mentioned PO # ` + entities[i].link_purchase_order + ` has already been used. Please update the PO No.`;
              err_message = { rowcount: err_message }
              errors.push(err_message);
            }

          }
        }

      } else {

        var err_message = 'Row Number # ' + rowcount + ' Found issue in product addition...';
        err_message = { rowcount: err_message }
        errors.push(err_message);

      }



    }
    // } else {

    //   var err_message = 'Row no # ' + rowcount + ' Found issue in creating order...';
    //   err_message = { rowcount: err_message }
    //   errors.push(err_message);



    // }

    // const errorCount = await orderDAO.getCsvCount({userId:userId})

  }

  if (errors.length == 0) {
    await sequelize.query(`COMMIT`);
    return true
  } else {
    await sequelize.query(`ROLLBACK`);
    //  console.log('Found errors')
    console.log('Errors', errors)
    //throw new APIError(httpStatus.CONFLICT, errors);
    return { status: false, errors: errors };

  }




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
  console.log('KHANsss', order_number)
  let orderid;
  const checkOrderExists = await orderDAO.checkIsOrderExists(order_number, order_companykeyid, "orders", "order_number", "order_company_key_id");
  console.log('here11', checkOrderExists)
  if (checkOrderExists[0].count > 0) {
    const checkOrderPlaced = await orderDAO.checkOrderPlaced({ order_number, order_companykeyid });
    console.log('testing here', checkOrderPlaced)
    if (checkOrderPlaced.length > 0) {
      console.log('testing here')
      if (checkOrderPlaced[0].is_order_placed == 0) {
        orderid = await orderDAO.getOrderIdByOrderNumber({ order_number, order_companykeyid });
        orderid = orderid[0].order_id;
      }
      else {
        orderid = -1;
      }
    } else {
      console.log('testing here1')
      orderid = -1
    }

  }
  else {
    orderid = 0;
  }
  return orderid;
}

const getOrderIdByOrderNumberCsv = async (order_number, order_companykeyid) => {
  console.log('here11', order_number)
  let orderid;
  const checkOrderExists = await orderDAO.checkIsOrderExists(order_number, order_companykeyid, "orders", "order_number", "order_company_key_id");
  console.log('here11', checkOrderExists)
  if (checkOrderExists[0].count > 0) {
    console.log('hre1')
    const checkOrderPlaced = await orderDAO.checkOrderPlacedCsv({ order_number, order_companykeyid });
    if (checkOrderPlaced.length > 0) {
      if (checkOrderPlaced[0].is_csv == 1) {

        orderid = await orderDAO.getOrderIdByOrderNumber({ order_number, order_companykeyid });
        orderid = orderid[0].order_id;

      } else if (checkOrderPlaced[0].is_order_placed == 0) {
        console.log('hre3')
        orderid = await orderDAO.getOrderIdByOrderNumber({ order_number, order_companykeyid });
        orderid = orderid[0].order_id;
      } else {
        orderid = -1;
      }
    }

  }
  else {
    orderid = 0;
  }
  return orderid;
}


//  to update the order
const updateOrder = async (value) => {
  const orderEntity = new OrderEntityMapper().map(value);
  // const orderNoDuplicate = await orderDAO.checkOrderNumberDuplicate({ orderNo: orderEntity.order_number, companyKeyId: orderEntity.order_company_key_id })
  const orderNoDuplicate = await orderDAO.checkOrderNumberDuplicateForEdit({ orderNo: orderEntity.order_number, companyKeyId: orderEntity.order_company_key_id })
  if (orderNoDuplicate.length > 0) {
    if (orderNoDuplicate[0].order_id != orderEntity.order_id) {
      throw new APIError(httpStatus.CONFLICT, orderErrorMessage.error.orderPOExists);
    }
  }
  await orderDAO.updateOrder(orderEntity)
  return [1];
}

//  to update the products in an Oder
const updateOrderProduct = async (value, company_key_id) => {
  console.log("updateOrderProduct", company_key_id)
  // const updateOrderProduct = async (order_productid, companykey_id, productname, productdescription, productId, productqty, productuom, p_GLM, p_MPG, blendpercentage, user_id, p_GPG) => {
  const CheckExists1 = await orderDAO.checkIsGarmenter({ company_key_id });  //checkIsGarmenter
  if (CheckExists1[0].count === 0) {
    value.glm = null;
    value.mpg = null;
  }
  const CheckExists2 = await orderDAO.checkIsFlatknitterOrYarnDyeing({ company_key_id });  ////checkIsFlatknitterOrYarnDyeing
  if (CheckExists2[0].count === 0) {
    value.gpg = null;
  }

  if (value.product_id === '') {
    await addProductByProductName(value);
  }

  if (value.product_id != '0') {
    // const orderProductEntity = new OrderProductEntityMapper().map({ productQty, productId, productDescription, productUom, GLM, MPG, GPG, blendPercentage, userId, orderProductId });
    await orderDAO.updateOrderProduct(value, company_key_id);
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
const linkOrder = async (orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId) => {
  let orderLinkingId;
  let checkExists = 0;
  let b_result;
  console.log("LINKING", orderId, userId)
  const data = await orderDAO.checkOrderExists(orderId, orderCompanyKeyId, "order_linking", "order_id", "order_company_key_id");
  checkExists = data[0]?.count || 0;

  if (checkExists > 0) {
    const orderlinkingData = await orderDAO.getOrderLinkingId({ orderId, orderCompanyKeyId });
    orderLinkingId = orderlinkingData[0]?.order_linking_id;
    await orderDAO.updateOrderLinking({ linkedOrderId, linkedCompanyKeyId, userId, orderLinkingId })
  } else {
    orderLinkingId = await getNextIdToInsert('order_linking_id', "order_linking")
    console.log("getNextIdToInsert", orderLinkingId)
    await orderDAO.insertOrderLinking({ orderLinkingId, orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId });
  }

  if (orderLinkingId > 0) {
    let linkedOrderAssetId = await orderDAO.getAssetIdByLinkedId({ linkedOrderId });
    linkedOrderAssetId = linkedOrderAssetId != null ? linkedOrderAssetId : null;
    await orderDAO.updateOrderForLinkOrder({ linkedOrderAssetId, userId, orderId });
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
const getLinkingOrders = async (result) => {
  console.log("res", result)
  if (result.searchText == '') {
    result.searchText = null
  }
  if (result.fromDate == '') {
    result.fromDate = null
  }
  if (result.toDate == '') {
    result.toDate = null
  }

  const recordEndCount = result.pageNumber * result.pageSize;
  const recordStartCount = recordEndCount - result.pageSize;

  const totalRecords = await orderDAO.getOrderLinkingCount({ companyKeyId: result.companyId, fromDate: result.fromDate, toDate: result.toDate, searchText: result.searchText, pageSize: result.pageSize, recordStartCount: recordStartCount })

  const results = await orderDAO.getLinkingOrdersList({ companyKeyId: result.companyId, fromDate: result.fromDate, toDate: result.toDate, searchText: result.searchText, pageSize: result.pageSize, recordStartCount: recordStartCount })

  return [results, totalRecords[0].count]
}

const generateOrder = async (shipmentId, orderNumber, userId) => {
  const checkExists = await checkIfSomethingExists("order_shipments", "shipment_id", shipmentId);
  const text1 = "SYS-";
  const assetId = null
  const text2 = Math.floor((Math.random()) * (90000 - 50000 + 1)) + 50000;
  if (!checkExists) {
    if (orderNumber == '')
      //concat('SYS-', FLOOR(rand() * 90000 + 10000));
      orderNumber = text1.concat(text2);
    const orderDescription = 'AUTO-GENERATED Order by system';
    const orderStatus = 'Placed';
    const orderCompanyKeyId = await getId("buyer_company_key_id", shipmentId, "shipment", "shipment_id");
    const id_1 = orderCompanyKeyId[0].buyer_company_key_id

    const supplierCompanyKeyId = await getId("seller_company_key_id", shipmentId, "shipment", "shipment_id");

    const companyTypeId = await getId("company_type_id", id_1, "company_type_map", "company_key_id");
    if (companyTypeId == 6)
      assetId = 90704;
    // assetIdTemp = (SELECT uuid_generate_v4());
    const orderId = await getNextIdToInsert("order_id", "orders");
    console.log('orderNumber', orderNumber)
    const orderEntity = new OrderEntityMapper().map({ shipmentId, orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId: orderCompanyKeyId[0].buyer_company_key_id, supplierCompanyKeyId: supplierCompanyKeyId[0].seller_company_key_id, assetId, userId });
    //const orderProductEntity = new OrderProductEntityMapper().map({ orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId, supplierCompanyKeyId, userId});
    orderEntity.shipment_id = shipmentId
    orderEntity.user_id = userId
    await orderDAO.generateOrder(orderEntity);
  }
}

const getSupplierCompanies = async (value) => {
  const supplierCompanies = await orderDAO.getSupplierCompanies(value)
  return supplierCompanies;
}
const getSupplierType = async (value) => {
  const supplierCompanies = await orderDAO.getSupplierType(value)
  return supplierCompanies;
}

// Service to check for the duplicate Purchase Order for create and update Order
const checkDuplicatePurchaseOrder = async (values) => {
  var result = await orderDAO.checkPOExists(values)
  var data = []
  if (result[0].count > 0) {
    data = [{ "exists": "Yes" }]
    return data;
  } else {
    data = [{ "exists": "No" }]
    return data;
  }
};

const getOrderTraceService = async (value) => {



  const resultShip = await orderDAO.getViewOrderIds({
    linkedOrderId: value.orderId,
  });

  var shpIds = [];
  var oldVal = new Array();
  //var currentVal = ['44010'];
  console.log('resultShip', resultShip)
  if (resultShip.length > 0) {
    for (var k = 0; k < resultShip.length; k++) {
      shpIds.push(resultShip[k].order_id);
    }

  }

  console.log('gggggg', shpIds)
  //shpIds.push(currentVal)

  let bRunLoop = 1;

  if (shpIds.length > 0) {

    while (bRunLoop === 1) {
      var inVal = shpIds.toString();

      const data1 = await orderDAO.getCountLinkedOrderIds({
        inVal: inVal,
      });

      console.log("data1", data1);

      console.log('oldVal', oldVal)
      if (data1.length > 0) {
        var oldVal = oldVal.concat(shpIds);

        var shpIds = new Array();

        for (var i = 0; i < data1.length; i++) {
          // console.log(data1[0].consume_shipment_id)
          if (data1[i].order_id != null) {
            // shpIds = data1[i].consume_shipment_id

            shpIds.push(data1[i].order_id);
          }
        }

        if (Array.isArray(shpIds)) {
          if (shpIds.length == 0) {
            bRunLoop = 0;
          }
        }
      } else {
        var oldVal = oldVal.concat(shpIds);
        bRunLoop = 0;
      }
    }

  }

  //var shipmentIdVals = oldVal.toString();
  oldVal.push(value.orderId)
  var shipmentIdVals = oldVal.map((d) => `'${d}'`).join();

  console.log('shipmentIdVals', shipmentIdVals)

  const result = await orderDAO.getTracerResult({
    shipmentIdVals: shipmentIdVals,
  });
  console.log('res', result)
  return result

};

const deleteProductOrder = async (value) => {
  await orderDAO.deleteProductOrder(value)
  return 1
}

export default {
  viewOrder,
  getNewIncomingOrdersCount,
  getOrderProduct,
  updateOrderRead,
  cancelOrder,
  placeOrder,
  updateorderprocessflow,
  updateIPorderprocessflow,
  getUom, createOrder, checkOrderNoDuplicate, addOrderProduct, uploadOrder,
  getOrderEmailUsers, getOrderIdByOrderNumber, updateOrder, updateOrderProduct,
  deleteOrder, deleteOrderProduct, unlinkOrder, isOrderShipmentStarted, getLinkingOrders, linkOrder,
  getIncomingOrders, getOutgoingOrders, updateIPOrderProcessFlow, generateOrder, getSupplierCompanies, getSupplierType,
  addOrderProductForCsv,
  createOrderCSV,
  getOrderIdByOrderNumberCsv,
  checkDuplicatePurchaseOrder,
  getOrderTraceService,
  deleteProductOrder
}
