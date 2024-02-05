import { getNextIdToInsert, getStatus } from "../../helpers/commonFunctions.js";
import { v4 } from "uuid"
import ShipmentDTOMapper from '../../utils/dtoMapper/ShipmentDTOMapper.js';
import ShipmentProductDTOMapper from '../../utils/dtoMapper/ShipmentProductDTOMapper.js';
import shipmentDAO from "./shipmentDAO.js";
import { APIError } from "../../utils/api-error.js";
import { shipmentMessage } from "../../utils/Messages.js";
import httpStatus from "http-status";
import sequelize from "../../config/config.js";

const getNewShipmentCount = async (value) => {
  return await shipmentDAO.getNewShipmentCount(value);
};

const viewShipment = async (value) => {
  let data;
  let receivedShipmentIds = "";
  let tempInvoices = await shipmentDAO.getShipmentDetailsInvoice(value);
  if (tempInvoices.length != 0) {
    tempInvoices.map((i) => (receivedShipmentIds = receivedShipmentIds + i.r_invoice_number + ","));
  }
  receivedShipmentIds = receivedShipmentIds.slice(0, receivedShipmentIds.length - 1);
  let invoices = await shipmentDAO.getShipmentDetailsReceivedInvoice(value);
  if (invoices.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT INVOICE NOT FOUND");
  }
  invoices[0].r_invoice_number = receivedShipmentIds.length > 0 ? receivedShipmentIds : null;
  value.shipmentId = invoices[0].shipment_id;
  const OrderIdObj = await shipmentDAO.getShipmentOrderIDShip(value);
  value.orderId = OrderIdObj[0].order_id;
  const checkShipmentExist = await shipmentDAO.getShipmentCheckExist(value);
  if (value.orderId != "" && checkShipmentExist[0].count > 0) {
    const CheckExistsOrderIdShipTemp =
      await shipmentDAO.getShipmentCheckExistTemp({ orderId: value.orderId });
    if (CheckExistsOrderIdShipTemp > 0) {
      data = await shipmentDAO.getProductDetailsByOrderProduct(value);
    } else {
      data = await shipmentDAO.getProductDetailsByOrderProducts(value);
    }
  } else {
    data = await shipmentDAO.getProductDetailsByOrderShipment(value);
  }
  // return res.filter((shipment) =>  new ShipmentDTOMapper().map(shipment: invoices, products: data))

 return { shipment: invoices, products: data };
};

const patchShipment = async (value) => {
  return await shipmentDAO.patchShipment(value);
};

const deleteShipment = async (value) => {
  await sequelize.transaction(async (t) => {
    await shipmentDAO.deleteShipment(value, t);
    await shipmentDAO.deleteShipmentProducts(value);
    // throw(new APIError(404, "err"))
    await shipmentDAO.deleteShipmentLots(value);
  });
};
const unlinkShipment = async (value) => {
 
  await shipmentDAO.deleteFromOrderShipment(value);
  await shipmentDAO.deleteFromShipment(value);
  await shipmentDAO.deleteFromShipmentProduct(value);
  const shipmentProductId = await shipmentDAO.getShipmentProductId(value);
  value.shipmentProductId = shipmentProductId[0].shipment_product_id;
  return await shipmentDAO.deleteFromShipmentProductLots(value);
};

const linkShipment = async (value) => {
  console.log("VALUE",value)
  const checkExist = await shipmentDAO.CheckExistOrderShipment(value);
  if (checkExist[0].count > 0) {
    const orderShipmentID = await shipmentDAO.OrderShipmentId(value); //restoreOrderShipments
    value.orderShipmentId = orderShipmentID[0].order_shipment_id;
    await shipmentDAO.restoreOrderShipments(value);
  } else {
    const maxValue = await shipmentDAO.selectMaxValue(value);
    const incrementedVal = maxValue[0].max + 1;
    value.incrementedOrderShipmentID = incrementedVal;
    await shipmentDAO.insertIntoOrderShipments(value);
  }
  if (value.orderShipmentId > 0) {
    const assetId = await shipmentDAO.selectAssetID(value);
    value.assetId = assetId[0].asset_id;
    await shipmentDAO.linkedShipment(value);
    await createShipmentProductLinkedOrder(value);
  }
};
const createShipmentProductLinkedOrder = async (value) => {
  const checkExist = await shipmentDAO.CheckExistShipmentProduct(value);
  if (checkExist[0].count > 0) {
    await shipmentDAO.insertIntoShipmentProduct(value);
  }
  return checkExist;
};
const getShipmentProductLotsByShipmentId = async (value) => {
  const shipmentProduct = await shipmentDAO.getShipmentProductLotsByShipmentId(
    value
  );
  return shipmentProduct;
};
const getExternalShipmentDetails = async (value) => {
  const externalShipmentDetails = await shipmentDAO.getExternalShipmentDetails(
    value
  );
  return externalShipmentDetails;
};
const addShipmentProduct = async (value) => {
  const addShipmentProduct = await shipmentDAO.getShipmentProductIdByProduct(value);
  if (addShipmentProduct.length != 0) {
    throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.productExist);
  } else {
    await shipmentDAO.insertIntoShipmentProductShipment(value);
  }
  return addShipmentProduct;
};
const deleteShipmentProduct = async (value) => {
  // const ShipmentId = await shipmentDAO.selectShipmentId(value)
  // value.shipmentId = ShipmentId[0].shipment_id selectProductId
  const isReceived = await shipmentDAO.selectIsReceived(value);
  value.isReceived = isReceived[0].is_received;
  value.isShipped = isReceived[0].is_shipped;
  if (value.isReceived == 0 && value.isShipped == 0) {
    await shipmentDAO.deleteShipmentProductLots(value);
    const selectProductId = await shipmentDAO.selectProductId(value);
    value.productId = selectProductId[0].product_id;
    const orderId = await shipmentDAO.selectOrderId(value);
    value.orderId = orderId[0].order_id;
    await shipmentDAO.insertIntoTempRec(value);
  }
  else {
    throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.productAlreadyDeleted);
  }
};
const createExtShipment = async (value) => {
  const createdDate = await shipmentDAO.selectOrderId(value);
  value.createdDate = createdDate[0].created_date;
  value.modifiedDate = createdDate[0].created_date;
  await shipmentDAO.insertIntoExtShipment(value);
};
const viewExtShipment = async (value) => {
  return await shipmentDAO.viewExtShipment(value);
};
const createShipment = async (value) => {
  console.log("createShipment", value)
  const isDuplicate = await shipmentDAO.checkDuplicateInvoiceShipment(value);
  if (isDuplicate[0].count > 0) {
    throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.invoiceExist);
  } else {
    const checkExist = await shipmentDAO.checkExistCompanyRolesMapping(value);
    if (checkExist[0].count == 0) {
      value.forestCompanyKeyId = null;
    }
    if (value.forestCompanyKeyId == 0) {
      value.forestCompanyKeyId = null;
    }
    if (value.buyerCompanyBuId == 0) {
      value.buyerCompanyBuId = null;
    }
    if (value.sellerCompanyBuId == 0) {
      value.sellerCompanyBuId = null;
    }

    return await shipmentDAO.insertIntoShipment(value);
  }
};
// const viewTxnCertificate = async (value) =>{
//   const createdDate = await shipmentDAO.selectCreatedDate(value);
//    value.createdDate=createdDate[0].created_date;
//   console.log("createdDate",value)
// return  await shipmentDAO.getShipmentsProductByOrderId(value)
// };

const downloadIncomingShipments = async (result) => {
  if (result.searchText == '') {
    result.searchText = null
  }
  const parentCompanyId = await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId)
  const _ids = [];
  _ids.push(result.companyId)
  const res = []
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id)
    }
  }
  for (var i = 0; i < _ids.length; i++) {
    const temp = await shipmentDAO.downloadIncomingShipments(_ids[i], result.searchText)
    res.push(...temp)
  }

return res
 // return res.filter((shipment) => getStatus(shipment.status, result.shipmentStatus)).map((shipment) => new ShipmentDTOMapper().map(shipment))
}

const getIncomingShipments = async (result) => {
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
  const parentCompanyId = await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId)
  const _ids = [];
  // PASSING PARENT COMPANY ID ALSO
  _ids.push(result.companyId)
  const res = []
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id)
    }
  }
  for (var i = 0; i < _ids.length; i++) {
    const temp = await shipmentDAO.getIncomingShipments(_ids[i], result.searchText, result.fromDate, result.toDate, result.pageSize, recordStartCount)
    res.push(...temp)
  }
  return res
  //.filter((shipment) => getStatus(shipment.status, result.shipmentStatus)).map((shipment) => new ShipmentDTOMapper().map(shipment))
}

const getOutgoingShipments = async (result) => {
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
  const parentCompanyId = await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId)
  const _ids = [];
  _ids.push(result.companyId)
  const res = []
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id)
    }
  }
  for (var i = 0; i < _ids.length; i++) {
    const temp = await shipmentDAO.getOutgoingShipments(_ids[i], result.searchText, result.fromDate, result.toDate, result.pageSize, recordStartCount)
    res.push(...temp)
  }
  return res.filter((shipment) => getStatus(shipment.status, result.shipmentStatus)).map((shipment) => new ShipmentDTOMapper().map(shipment))
}

const downloadOutgoingShipments = async (result) => {
  if (result.searchText == '') {
    result.searchText = null
  }
  const parentCompanyId = await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId)
  const _ids = [];
  _ids.push(result.companyId)
  const res = []
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id)
    }
  }
  for (var i = 0; i < _ids.length; i++) {
    const temp = await shipmentDAO.downloadOutgoingShipments(_ids[i], result.searchText)
    res.push(...temp)
  }
  return res.filter((shipment) => getStatus(shipment.status, result.shipmentStatus)).map((shipment) => new ShipmentDTOMapper().map(shipment))
}

const deleteShipmentProductLots = async (results) => {
  const _shipmentProductId = await shipmentDAO.getShipmentProductIdFromShipmentProductLotId(results.productLotId)
  let shipmentProductId
  let isShipped, isReceived
  if (_shipmentProductId.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCT LOT FOUND WITH THE GIVEN ID")
  }
  shipmentProductId = _shipmentProductId[0].shipment_product_id
  const _status_data = await shipmentDAO.getReceivedStatusAndShippedStatusFromShipmentId(results.shipmentId)
  if (_status_data.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "NO SHIPMENT FOUND WITH THE GIVEN ID")
  }
  isShipped = _status_data[0].is_shipped
  isReceived = _status_data[0].is_received
  if (isShipped == 0 && isReceived == 0) {
    await shipmentDAO.deleteShipmentProductLots(results)
  } else {
    throw new APIError(httpStatus.CONFLICT, "NOT ABLE TO DELETE PRODUCT LOT")
  }
  return
}

const createForestShipment = async (results) => {
  let prevDate
  let conversionFactor
  let productQty
  let assetId
  let pulpShipmentProductId
  let forestStockId
  // shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
  //   seller_company_key_id, buyer_company_key_id,
  //   asset_id, is_shipped, shipment_date, is_received, received_date,
  //   seller_company_bu_id, buyer_company_bu_id, created_by, created_date, modified_date
  const invoiceNumber = 'INV' + Math.floor(Math.random() * 90000 + 10000); //1, invoice_number
  //2 : now invoice_date
  const shipmentTransportMode = 'Rail Transport'  //3 shipment_transport_mode
  const shipmentDescription = 'AUTO-GENERATED Shipment by system' //4 shipment_description
  // sellerCompanyKeyId 5 seller_company_key_id
  // buyerCompanyKeyId 6 buyer_company_key_id
  // 294 : assetId 7 asset_id
  // 1 : 8 is_shipped
  // now() : 9 shipment_date
  // 1 : 10 is_received
  // now() : 11 received_date
  // NULL : 12 seller_company_bu_id
  // NULL : 13 buyer_company_bu_id
  // userId : 14 created_by
  // prevDate : 15
  // prevDate : 16
  const _prevDate = await shipmentDAO.getPreviousModifiedDateFromShipmentId(results.shipmentId)
  if (_prevDate.length > 0) {
    prevDate = _prevDate[0].modified_date
  } else {
    prevDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
  }
  const _conversionFactor = await shipmentDAO.getPulpConversionFactorFromCompanyId(results.companyId)
  if (_conversionFactor.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "CONVERSION FACTOR NOT FOUND FOR THE GIVEN COMPANY ID")
  }
  conversionFactor = _conversionFactor[0].conversion_factor
  const _productQty = await shipmentDAO.getProductQuantityFromShipmentId(results.shipmentId)
  if (_productQty.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "PRODUCT NOT FOUND FOR THE GIVEN SHIPMENT ID")
  }
  productQty = _productQty[0].product_qty
  const _assetId = await shipmentDAO.getAssetIdFromShipmentId(results.shipmentId)
  if (_assetId.length == 0) {
    assetId = null
  } else {
    assetId = _assetId[0].asset_id
  }

  const generatedShipmentId = await getNextIdToInsert("shipment_id", "shipment");
  // TODO CALL DAO TO INSERT A SHIPMENT
  // await shipmentDAO.addShipment(ShipmentEntity s)

  //
  // TODO : TO CHECK AND UNCOMMENT AFTER OTHER CHANGES
  // await shipmentDAO.addShipmentProductFromForestProductMapping(results.shipmentId, results.userId, generatedShipmentId)

  await receiveShipment({ shipmentId: results.shipmentId, userId: results.userId })

  const _shipmentProductId = await shipmentDAO.getShipmentProductIdFromShipmentId(results.shipmentId)
  if (_shipmentProductId.length != 0) {
    pulpShipmentProductId = _shipmentProductId[0].shipment_product_id
  }

  const _forestStockId = await shipmentDAO.getStockLotIdFromShipmentId(generatedShipmentId)
  if (_forestStockId.length != 0) {
    forestStockId = _forestStockId[0].shipment_product_id
  }

  // TODO : CALL usp_add_shipment_product_lots( pulp_shipment_product_id::int, pulp_company_keyid::int ,forest_stock_id::int, forest_product_qty::int , userid::int , shipment_productlot_id )   ;
  // await shipmentDAO.addShipmentProductLots()



  return

}

const generateShipmentAutoOrder = async (results) => {
  var orderDescription;
  var orderStatus;
  var orderCompanyKeyId
  var supplierCompanyKeyId
  var companyTypeId
  var assetId

  const checkIfShipmentExists = await shipmentDAO.checkIfShipmentOrderExists(results.id)
  if (checkIfShipmentExists[0].count == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID")
  }
  orderDescription = 'AUTO-GENERATED Order by system';
  orderStatus = 'Placed';
  const _ids = await shipmentDAO.getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId(results.id)
  if (_ids.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID")
  }
  orderCompanyKeyId = _ids[0].buyer_company_key_id
  supplierCompanyKeyId = _ids[0].seller_company_key_id

  // TODO : getCompanyTypeIdFromCompanyId PRESENT IN COMPANY DAO WHICH IS TO BE USED HERE
  companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(orderCompanyKeyId)
  if (companyTypeId.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
  }
  if (companyTypeId[0].company_type_id == 6) {
    assetId = v4()
  }
  // TODO : INSERT ORDER IN THE ORDER TABLE
  // await orderDAO.addOrder(new OrderEntity)

  // TODO : INSERT ORDER_PRODUCT INFO IN THE ORDER_PRODUCT TABLE
  // await orderDAO.addOrderProduct(new OrderEntity)

  // TODO : ORDER_SHIPMENT IN THE ORDER_SHIPMENT TABLE
  // await orderDAO.addOrderShipment(new OrderEntity)


  await shipmentDAO.updateShipmentLinkedStatus(results.id, 1)

  return

}

const receiveShipment = async (results) => {
  let orderId
  let orderProductQuantity
  let shippedProductQuantity

  const result = await sequelize.transaction(async (t) => {
    await shipmentDAO.updateShipmentReceivedStatus(results.shipmentId, results.userId)

    // TODO CALL THE BELOW SP/API
    // CALL usp_get_shipment_certificate SP TO FETCH THE CERTIFICATE DETAILS
    // 1)shipmentDAO.getShipmentCertificate(result.id, certificateNumber)

    await shipmentDAO.updateOrderStatusToPartiallyFulfilledFromShipmentId(results.shipmentId, results.userId, t)

    const _orderId = await shipmentDAO.getOrderIdFromShipmentId(results.shipmentId)
    if (_orderId.length == 0) {
      throw new APIError(httpStatus.NOT_FOUND, "NO ORDER ID FOUND WITH THE GIVEN SHIPMENT ID")
    }

    orderId = _orderId[0].order_id

    await shipmentDAO.updateShipmentProductOrderIdFromShipmentId(results.shipmentId, orderId, t)

    const stockLotsId = await getNextIdToInsert("stock_lot_id", "stock_lots")
    await shipmentDAO.insertStockLotDataFromShipmentProductTableByShipmentId(results.shipmentId, results.userId, stockLotsId, t)
    //     --after doing shipment, we need to update order fulfilled status if its delivered completely....


    // ----In case of partial acceptance where some shipment - products items are going to return back to supplier
    // ----then we need to make a call to below procedure to add back raw material to supplier raw - stock so that
    // ----they can consume this returned stock to make another new shipment....

    // TODO CALL THE BELOW SP/API 
    //  usp_update_return_shipment_stock(shipmentid, userid);
    // updateShipmentStock(results.id, results.userId)

    // TODO : UPDATE THE LOGIC OF THE BELOW FUNCTIONS 
    const _orderProductQuantity = await shipmentDAO.getSumOfProductQuantityFromOrderProductByOrderId(orderId)
    if (_orderProductQuantity.length == 0) {
      throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCTS FOR THE GIVEN ORDER ID")
    }
    orderProductQuantity = _orderProductQuantity[0].sum
    const _shippedProductQuantity = await shipmentDAO.getSumOfProductQuantityFromShipmentProductByOrderId(orderId)
    if (_shippedProductQuantity.length == 0) {
      throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCTS FOR THE GIVEN ORDER ID")
    }
    shippedProductQuantity = _shippedProductQuantity[0].sum

    if (Math.round(shippedProductQuantity) >= Math.round(orderProductQuantity)) {
      await shipmentDAO.updateOrderStatusToFulfilledFromOrderId(orderId, t)
    } else {
      // TODO : IMPLEMENT ELSE CONDITION

    }
    // TODO : UNDERSTAND THE FUNCTIONALITY AND NAME THE FUNCTION
    await shipmentDAO.getSumProductQuantity(orderId)
    return 1;
  });
  return result;

}

// TODO : IMPLEMENT THIS SERVICE IN PRODUCTS MODULE BY PASSING COMPANY ID
const getShipmentProducts = async (results) => {
  // TODO : getCompanyTypeIdFromCompanyId PRESENT IN COMPANY DAO WHICH IS TO BE USED HERE
  var companyTypeId
  var companyShortName
  const _companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(results.companyId)
  if (_companyTypeId.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
  }
  companyTypeId = _companyTypeId[0].company_type_id
  const _companyShortName = await shipmentDAO.getCompanyTypeShortNameFromCompanyId(results.companyId)
  if (_companyShortName.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID")
  }
  companyShortName = _companyShortName[0].company_type_shortname

  const products = await shipmentDAO.getShipmentProducts(results.companyId, companyTypeId)
  return products.map((product) => new ShipmentProductDTOMapper().map(product))

}

const getExternalVendorShipmentFromShipmentId = async (result) => {
  return await shipmentDAO.getExternalVendorShipmentFromShipmentId(result.shipmentId)
}

const addExternalShipmentProduct = async (result) => {
  const id = await getNextIdToInsert("ext_vendor_shipment_product_id", "ext_vendor_shipment_product")
  result.ext_vendor_shipment_product_id = id
  await shipmentDAO.addExternalShipmentProduct(result)
  return id
}

const receiveMultipleShipment = async (results) => {
  for (var i = 0; i < results.shipmentIds.length; i++) {
    const response = await receiveShipment(
      {
        shipmentId: results.shipmentIds[i],
        userId: results.userId
      })
    if (response != 1) {
      break
    }
  }
  return 1
}

const getUom = async (value) => {
  if (value.unitMapType === 0 || value.unitMapType === undefined ) { 
    const data = await shipmentDAO.getUomWithoutType();

    return data;

  } else {
    const data = await shipmentDAO.getUomWithType(value)

    return data;
  }
        //  const result = data[0].map((uomData) => new UomDTO(uomData).getUomAndId());
    //    const result = UomDTOMapper.getUomDetails(data[0]);
        //  return result;
}

export default {
  getNewShipmentCount, receiveMultipleShipment, receiveShipment,
  getShipmentProducts, addExternalShipmentProduct, getExternalVendorShipmentFromShipmentId,
  getIncomingShipments, getOutgoingShipments, downloadIncomingShipments, downloadOutgoingShipments,
  deleteShipmentProductLots, createForestShipment
  , getNewShipmentCount,
  viewShipment,
  patchShipment,
  deleteShipment,
  unlinkShipment,
  linkShipment,
  createShipmentProductLinkedOrder,
  getShipmentProductLotsByShipmentId,
  getExternalShipmentDetails,
  addShipmentProduct,
  deleteShipmentProduct,
  createExtShipment,
  viewExtShipment,
  createShipment,
  getUom,
  createShipment,
  getNewShipmentCount, 
  // rejectShipmentDocumentServices, 
  // updateShipmentProductServices, 
  // updateShipmentServices,
  // cancelShipmentServices, placeShipmentServices, addShipmentProductLotsServices, deleteExtVendorShipmentServices, deleteExtVendorShipmentProductServices, validateStockServices, getShipmentProductIdServices, getShipmentProductIdCsvServices, shipmentLotsServices, shipmentTraceByOrderIdServices, shipmentTraceByShipmentIdServices,
  //   getShipmentIdByInvoiceNumberServices, getShipmentIdByInvoiceNumberCsvServices, getShipmentTraceService, checkShipmentLotsServices, checkProductLotsDuplicateServices, rejectShipmentServices, uploadShipmentServices, updateShipmentDocumentServices, updateReturnShipmentStockServices, updateShipmentProductLotServices, getShipmentCertificateServices, extVendorUpdateServices, extVendorProductUpdateServices, getExportDocumentShipmentIdServices, getShipmentDocumentServices, updateReversalReceRejShipmentServices, getShipmentEmailUsersServices, updateShipmentProductReceQtyServices, validateShipmentLotExistenceServices, getShipmentIdByAssetsIdServices, getShipmentProductsByOrderIdServices, getShipmentGeoTraceService, getShipmentProductByShipmentIdServices

}