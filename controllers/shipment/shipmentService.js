import { checkIfSomethingExists, getNextIdToInsert, getStatus, getId, getIdCsv, checkEqualSet } from "../../helpers/commonFunctions.js";
import { v4 } from "uuid";
import ShipmentDTOMapper from "../../utils/dtoMapper/ShipmentDTOMapper.js";
import ShipmentProductDTOMapper from "../../utils/dtoMapper/ShipmentProductDTOMapper.js";
import shipmentDAO from "./shipmentDAO.js";
import { APIError } from "../../utils/api-error.js";
import { shipmentMessage } from "../../utils/Messages.js";
import httpStatus from "http-status";
import sequelize from "../../config/config.js";
import { SHIPMENTS } from "../../helpers/commonStrings.js";
import orderDAO from "../order/orderDAO.js";
import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js";
import orderServices from "../order/orderServices.js";

import {
  validateProductStockLot,
  validateProductStockLotForKnits,
  validateProductStockLotForKnitsInMeter,
  validateProductStockLotForFlatknit
} from "./MassBalancingFunctions.js";
import {
  validateProductStockLotCsv,
  // validateProductStockLots,
} from "./MassBalancingFunction.js";
import processLossDAO from "../processLoss/processLossDAO.js";
import ProductDTOMapper from "../../utils/dtoMapper/ProductDTOMapper.js";
import AuditTrailService from "../auditTrail/AuditTrailService.js";
import AuditTrailDAO from "../auditTrail/AuditTrailDAO.js";

// FUNCTION TO CHECK WHETHER STOCKS FOR ALL BIRLA FIBRES PRESENT IN SHIPMENT PRODUCT ARE ATTACHED OR NOT.
const checkFibres = (shippedBirlaFibreName, consumedBirlaFibreName) => {
  let shippedBirlaSet = new Set(shippedBirlaFibreName?.toLowerCase()?.replace('&', ',').split(',').map(fibre => fibre.trim()));
  let consumedBirlaSet = new Set(consumedBirlaFibreName?.toLowerCase()?.replace('&', ',').split(',').map(fibre => fibre.trim()));
  // Check if all fibres in shippedBirlaSet exist in consumedBirlaSet
  return [...shippedBirlaSet].every(fibre => consumedBirlaSet.has(fibre));
}

// FUNCTION TO CHECK AND PROHIBIT THE SHIPMENT PLACEMENT IF ANY STOCK HAVING BIRLA FIBRE THAT IS NOT PRESENT IN SHIPPED PRODUCT IS ATTACHED.
const verifyFibres = (shippedBirlaFibreName, consumedBirlaFibreName) => {
  let shippedBirlaSet = new Set(shippedBirlaFibreName?.toLowerCase()?.replace('&', ',').split(',').map(fibre => fibre.trim()));
  let consumedBirlaSet = new Set(consumedBirlaFibreName?.toLowerCase()?.replace('&', ',').split(',').map(fibre => fibre.trim()));
  // Check if all fibres in consumedBirlaSet exist in shippedBirlaSet
  return [...consumedBirlaSet].every(fibre => shippedBirlaSet.has(fibre));
}

const getNewShipmentCount = async (value) => {
  return await shipmentDAO.getNewShipmentCount(value);
};

const viewShipment = async (value) => {
  let data;
  let receivedShipmentIds = "";
  let tempInvoices = await shipmentDAO.getShipmentDetailsInvoice(value);
  // await revertStockCancelShipments();
  if (tempInvoices.length != 0) {
    tempInvoices.map(
      (i) =>
        (receivedShipmentIds = receivedShipmentIds + i.r_invoice_number + ",")
    );
  }
  receivedShipmentIds = receivedShipmentIds.slice(
    0,
    receivedShipmentIds.length - 1
  );
  let invoices = await shipmentDAO.getShipmentDetailsReceivedInvoice(value);
  if (invoices.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT INVOICE NOT FOUND");
  }
  invoices[0].r_invoice_number =
    receivedShipmentIds.length > 0 ? receivedShipmentIds : null;
  value.shipmentId = invoices[0].shipment_id;
  const OrderIdObj = await shipmentDAO.getShipmentOrderIDShip(value);

  if (OrderIdObj.length == 0) {
    value.orderId = null;
  } else {
    value.orderId = OrderIdObj[0].order_id;
  }

  const checkShipmentExist = await shipmentDAO.getShipmentCheckExist(value);

  if (
    value.orderId != null &&
    (checkShipmentExist.length == 0 || checkShipmentExist[0].count > 0)
  ) {
    const CheckExistsOrderIdShipTemp =
      await shipmentDAO.getShipmentCheckExistTemp({ orderId: value.orderId });
    if (CheckExistsOrderIdShipTemp > 0) {
      data = await shipmentDAO.getProductDetailsByOrderProduct(value);
    } else {
      // data = await shipmentDAO.getProductDetailsByOrderProducts(value);   // TODO: TO CHECK ON WHICH DAO SHOULD BE CALLED IN WHICH CASE.
      data = await shipmentDAO.getProductDetailsByOrderShipment(value);
      // console.log("DATAAAAAAAA", data);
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
    await shipmentDAO.deleteShipmentProducts(value, t);
    // throw(new APIError(404, "err"))
    await shipmentDAO.deleteShipmentLots(value, t);
  });
};
const unlinkShipment = async (value) => {
  console.log(value);
  value.shipmentId = value.shipment_id;
  await shipmentDAO.deleteFromOrderShipment(value);
  await shipmentDAO.deleteFromShipment(value);
  await shipmentDAO.deleteFromShipmentProduct(value);
  const shipmentProductId = await shipmentDAO.getShipmentProductId(value);
  value.shipmentProductId = shipmentProductId[0].shipment_product_id;
  return await shipmentDAO.deleteFromShipmentProductLots(value);
};

const linkShipment = async (value) => {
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
    const orderShipmentId = await shipmentDAO.getMaxOrderShipmentId();
    value.orderShipmentId = orderShipmentId;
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
  if (checkExist[0].count == 0) {
    const products = await shipmentDAO.getCountInsertIntoShipmentProduct(value);
    if (products.length > 0) {
      await shipmentDAO.insertIntoShipmentProduct(value);
      //for (let i = 0; i < products.length; i++) {
      // value.product_id = products[i].product_id;
      // value.product_description = products[i].product_description;
      // value.product_qty = products[i].product_qty;
      // value.product_uom = products[i].product_uom;
      // value.blend_percentage = products[i].blend_percentage;
      // await shipmentDAO.insertIntoShipmentProduct(value);
      // }
    }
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
const getExternalShipmentDetailsById = async (value) => {
  const externalShipmentDetails =
    await shipmentDAO.getExternalShipmentDetailsById(value);
  return externalShipmentDetails;
};
const addShipmentProduct = async (value) => {
  let shipmentProductId = 0;
  const addShipmentProduct = await shipmentDAO.getShipmentProductIdByProduct(
    value
  );
  if (addShipmentProduct.length != 0) {
    throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.productExist);
  } else {
    shipmentProductId = await getNextIdToInsert("shipment_product_id", "shipment_product");
    await shipmentDAO.insertIntoShipmentProductShipment(value);
    console.log("shipmentProductId", shipmentProductId);
  }
  return shipmentProductId;
};
const deleteShipmentProduct = async (value) => {
  console.log(value);
  // const ShipmentId = await shipmentDAO.selectShipmentId(value)
  // value.shipmentId = ShipmentId[0].shipment_id selectProductId
  const isReceived = await shipmentDAO.selectIsReceived(value);

  if (isReceived.length > 0) {
    value.isReceived = isReceived[0].is_received;
    value.isShipped = isReceived[0].is_shipped;
  } else {
    value.isReceived = 0;
    value.isShipped = 0;
  }
  if (value.isReceived == 0 && value.isShipped == 0) {
    await shipmentDAO.deleteShipmentProductLots(value);
    const selectProductId = await shipmentDAO.selectProductId(value);
    if (selectProductId.length > 0) {
      value.productId = selectProductId[0].product_id;
    } else {
      value.productId = 0;
    }
    console.log("here111");
    const orderId = await shipmentDAO.selectOrderId(value);
    if (orderId.length == 0) {
      value.orderId = null;
    } else {
      value.orderId = orderId[0].order_id;
    }
    // value.orderId = orderId[0].order_id;
    await shipmentDAO.insertIntoTempRec(value);
  } else {
    throw new APIError(
      httpStatus.CONFLICT,
      shipmentMessage.error.productAlreadyDeleted
    );
  }
};
const createExtShipment = async (value) => {
  const createdDate = await shipmentDAO.selectOrderId(value);
  value.createdDate = createdDate[0]?.created_date;
  value.modifiedDate = createdDate[0]?.created_date;
  const ext_vendor_shipment_id1 =
    await shipmentDAO.getNextIdToInsertExtVendorShipmentId(value);
  value.ext_vendor_shipment_id = ext_vendor_shipment_id1;
  await shipmentDAO.insertIntoExtShipment(value);
  return ext_vendor_shipment_id1;
};
const viewExtShipment = async (value) => {
  return await shipmentDAO.viewExtShipment(value);
};
const createShipment = async (value) => {
  let shipment_id1 = "";
  // console.log("createShipment", value)
  const isDuplicate = await shipmentDAO.checkDuplicateInvoiceShipment(value);
  if (isDuplicate[0].count > 0) {
    throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.invoiceExist);
  } else {
    const checkExist = await shipmentDAO.checkExistCompanyRolesMapping(value);
    if (checkExist[0].count == 0) {
      value.linked_forest_key_id = null;
    }
    if (value.linked_forest_key_id == 0) {
      value.linked_forest_key_id = null;
    }
    if (value.buyerCompanyBuId == 0) {
      value.buyerCompanyBuId = null;
    }
    if (value.sellerCompanyBuId == 0) {
      value.sellerCompanyBuId = null;
    }
    shipment_id1 = await shipmentDAO.getNextIdToInsertShipmentId(value);
    // console.log("shipment_id", shipment_id1)
    value.shipment_id = shipment_id1;
    console.log("shipment_id values appended", value);
    await shipmentDAO.insertIntoShipment(value);
  }
  return { shipment_id: shipment_id1 };
};

const downloadIncomingShipments = async (result) => {
  if (result.searchText == "") {
    result.searchText = null;
  }
  if (result.fromDate == "") {
    result.fromDate = null;
  }
  if (result.toDate == "") {
    result.toDate = null;
  }
  if (result.birlaProduct == "") {
    result.birlaProduct = null;
  }
  if (result.blendPercent == "") {
    result.blendPercent = 0;
  }
  const parentCompanyId =
    await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId);
  const _ids = [];
  _ids.push(result.companyId);
  const res = [];
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id);
    }
  }
  const temp = await shipmentDAO.downloadIncomingShipments(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.birlaProduct,
    result.blendPercent
  );
  console.log("pppppppppppppppppppppppppp",temp)
  res.push(...temp);
  return res
    .filter((shipment) => getStatus(shipment.status, result.shipmentStatus))

    .map((shipment) => new ShipmentDTOMapper().map(shipment));
};

const getIncomingShipments = async (result) => {
  if (result.searchText == "") {
    result.searchText = null;
  }
  if (result.fromDate == "") {
    result.fromDate = null;
  }
  if (result.toDate == "") {
    result.toDate = null;
  }
  if (result.shipmentStatus == "") {
    result.shipmentStatus = null;
  }
  if (result.birlaProduct == "") {
    result.birlaProduct = null;
  }
  if (result.blendPercent == "") {
    result.blendPercent = 0;
  }
  const recordEndCount = result.pageNumber * result.pageSize;
  const recordStartCount = recordEndCount - result.pageSize;
  const parentCompanyId =
    await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId);
  const _ids = [];
  // PASSING PARENT COMPANY ID ALSO
  _ids.push(result.companyId);
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id);
    }
  }
  let res = await shipmentDAO.getIncomingShipments(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.pageSize,
    recordStartCount,
    result.shipmentStatus,
    result.birlaProduct,
    result.blendPercent,
  );
  res = res.map((shipment) => new ShipmentDTOMapper().map(shipment));
  const totalRecords = await shipmentDAO.getTotalIncomingShipmentsCount(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.shipmentStatus,
    result.birlaProduct,
    result.blendPercent
  );
  return [res, totalRecords];
};

const getOutgoingShipments = async (result) => {
  console.log("rrrrrrrrrrrrrrrrrr",result)
  if (result.searchText == "") {
    result.searchText = null;
  }
  if (result.fromDate == "") {
    result.fromDate = null;
  }
  if (result.toDate == "") {
    result.toDate = null;
  }
  if (result.shipmentStatus == "") {
    result.shipmentStatus = null;
  }
  if (result.birlaProduct == "") {
    result.birlaProduct = null;
  }
  if (result.blendPercent == "") {
    result.blendPercent = 0;
  }
  const recordEndCount = result.pageNumber * result.pageSize;
  const recordStartCount = recordEndCount - result.pageSize;
  const parentCompanyId =
    await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId);
  const _ids = [];
  _ids.push(result.companyId);
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id);
    }
  }
  let res = await shipmentDAO.getOutgoingShipments(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.pageSize,
    recordStartCount,
    result.shipmentStatus,
    result.birlaProduct,
    result.blendPercent
  );
  res = res.map((shipment) => new ShipmentDTOMapper().map(shipment));
  const totalRecords = await shipmentDAO.getTotalOutgoingShipmentsCount(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.shipmentStatus,
    result.birlaProduct,
    result.blendPercent
  );
  return [res, totalRecords];
};

const downloadOutgoingShipments = async (result) => {
  console.log(result);
  if (result.searchText == "") {
    result.searchText = null;
  }

  if (result.fromDate == "") {
    result.fromDate = null;
  }
  if (result.toDate == "") {
    result.toDate = null;
  }
  if (result.birlaProduct == "") {
    result.birlaProduct = null;
  }
  if (result.blendPercent == "") {
    result.blendPercent = 0;
  }
  const parentCompanyId =
    await shipmentDAO.getChildCompanyIdFromParentCompanyId(result.companyId);
  const _ids = [];
  _ids.push(result.companyId);
  const res = [];
  if (parentCompanyId.length != 0) {
    for (var i = 0; i < parentCompanyId.length; i++) {
      _ids.push(parentCompanyId[i].company_key_id);
    }
  }
  const temp = await shipmentDAO.downloadOutgoingShipments(
    _ids,
    result.searchText,
    result.fromDate,
    result.toDate,
    result.birlaProduct,
    result.blendPercent
  );
  res.push(...temp);
  return res
    .filter((shipment) => getStatus(shipment.status, result.shipmentStatus))
    .map((shipment) => new ShipmentDTOMapper().map(shipment));
};

const deleteShipmentProductLots = async (results) => {
  const _shipmentProductId =
    await shipmentDAO.getShipmentProductIdFromShipmentProductLotId(
      results.shipmentProductLotId
    );
  let shipmentProductId;
  let isShipped, isReceived;
  if (_shipmentProductId.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "NO PRODUCT LOT FOUND WITH THE GIVEN ID"
    );
  }
  shipmentProductId = _shipmentProductId[0].shipment_product_id;
  const _status_data =
    await shipmentDAO.getReceivedStatusAndShippedStatusFromShipmentId(
      results.shipmentId
    );
  if (_status_data.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "NO SHIPMENT FOUND WITH THE GIVEN ID"
    );
  }
  isShipped = _status_data[0].is_shipped;
  isReceived = _status_data[0].is_received;
  if (isShipped == 0 && isReceived == 0) {
    // await shipmentDAO.deleteShipmentProductLots(results)
    await shipmentDAO.deleteShipmentProductLotsByProductLotId(results);
  } else {
    throw new APIError(httpStatus.CONFLICT, "NOT ABLE TO DELETE PRODUCT LOT");
  }
  return;
};

const createForestShipment = async (results) => {
  let prevDate;
  let conversionFactor;
  let productQty;
  let assetId;
  let pulpShipmentProductId;
  let forestStockId;
  // shipment_id, invoice_number, invoice_date, shipment_transport_mode, shipment_description,
  //   seller_company_key_id, buyer_company_key_id,
  //   asset_id, is_shipped, shipment_date, is_received, received_date,
  //   seller_company_bu_id, buyer_company_bu_id, created_by, created_date, modified_date
  const invoiceNumber = "INV" + Math.floor(Math.random() * 90000 + 10000); //1, invoice_number
  //2 : now invoice_date
  const shipmentTransportMode = "Rail Transport"; //3 shipment_transport_mode
  const shipmentDescription = "AUTO-GENERATED Shipment by system"; //4 shipment_description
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
  const _prevDate = await shipmentDAO.getPreviousModifiedDateFromShipmentId(
    results.shipmentId
  );
  if (_prevDate.length > 0) {
    prevDate = _prevDate[0].modified_date;
  } else {
    prevDate = new Date().toISOString().slice(0, 19).replace("T", " ");
  }
  const _conversionFactor =
    await shipmentDAO.getPulpConversionFactorFromCompanyId(results.companyId);
  if (_conversionFactor.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "CONVERSION FACTOR NOT FOUND FOR THE GIVEN COMPANY ID"
    );
  }
  conversionFactor = _conversionFactor[0].conversion_factor;
  const _productQty = await shipmentDAO.getProductQuantityFromShipmentId(
    results.shipmentId
  );
  if (_productQty.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "PRODUCT NOT FOUND FOR THE GIVEN SHIPMENT ID"
    );
  }
  productQty = _productQty[0].product_qty;
  const _assetId = await shipmentDAO.getAssetIdFromShipmentId(
    results.shipmentId
  );
  if (_assetId.length == 0) {
    assetId = null;
  } else {
    assetId = _assetId[0].asset_id;
  }

  const generatedShipmentId = await getNextIdToInsert(
    "shipment_id",
    "shipment"
  );

  // TODO CALL DAO TO INSERT A SHIPMENT
  // await shipmentDAO.addShipment(ShipmentEntity s)

  //
  // TODO : TO CHECK AND UNCOMMENT AFTER OTHER CHANGES
  // await shipmentDAO.addShipmentProductFromForestProductMapping(results.shipmentId, results.userId, generatedShipmentId)

  await receiveShipment({
    shipmentId: results.shipmentId,
    userId: results.userId,
  });

  const _shipmentProductId =
    await shipmentDAO.getShipmentProductIdFromShipmentId(results.shipmentId);
  if (_shipmentProductId.length != 0) {
    pulpShipmentProductId = _shipmentProductId[0].shipment_product_id;
  }

  const _forestStockId = await shipmentDAO.getStockLotIdFromShipmentId(
    generatedShipmentId
  );
  if (_forestStockId.length != 0) {
    forestStockId = _forestStockId[0].shipment_product_id;
  }

  // TODO : CALL usp_add_shipment_product_lots( pulp_shipment_product_id::int, pulp_company_keyid::int ,forest_stock_id::int, forest_product_qty::int , userid::int , shipment_productlot_id )   ;
  // await shipmentDAO.addShipmentProductLots()

  return;
};

const generateShipmentAutoOrder = async (results, t) => {
  console.log("generateShipmentAutoOrder", results);
  var orderDescription;
  var orderStatus;
  var orderCompanyKeyId;
  var supplierCompanyKeyId;
  var companyTypeId;
  var assetId = "";

  const checkIfShipmentExists = await shipmentDAO.checkIfShipmentOrderExists(
    results.shipmentId
  );
  if (checkIfShipmentExists[0].count != 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID"
    );
  }
  orderDescription = "AUTO-GENERATED Order by system";
  orderStatus = "Placed";
  const _ids =
    await shipmentDAO.getBuyerCompanyKeyIdAndSellerCompanyKeyIdFromShipmentId(
      results.shipmentId
    );
  if (_ids.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "SHIPMENT NOT PRESENT WITH THE GIVEN SHIPMENT ID"
    );
  }
  orderCompanyKeyId = _ids[0].buyer_company_key_id;
  supplierCompanyKeyId = _ids[0].seller_company_key_id;

  // TODO : getCompanyTypeIdFromCompanyId PRESENT IN COMPANY DAO WHICH IS TO BE USED HERE
  companyTypeId = await shipmentDAO.getCompanyTypeFromCompanyId(
    orderCompanyKeyId
  );
  if (companyTypeId.length == 0) {
    throw new APIError(
      httpStatus.NOT_FOUND,
      "COMPANY TYPE ID NOT FOUND FOR THE GIVEN COMPANY KEY ID"
    );
  }
  if (companyTypeId[0].company_type_id == 6) {
    assetId = v4();
  }
  const orderId = await getNextIdToInsert("order_id", "orders");
  // TODO : INSERT ORDER IN THE ORDER TABLE
  if (results.orderNumber == "") {
    results.orderNumber = "SYS-".concat(Math.floor(Math.random() * 100000));
  }
  console.log("results.orderNumber", results.orderNumber)
  const orderEntity = new OrderEntityMapper().map({
    orderId: orderId,
    shipmentId: results.shipmentId,
    assetId,
    orderNumber: results.orderNumber,
    orderDescription,
    orderStatus,
    orderCompanyKeyId,
    supplierCompanyKeyId,
    userId: results.userId,
  });
  orderEntity.shipment_id = results.shipmentId;
  orderEntity.created_by = results.userId;
  // await orderDAO.generateOrder(orderEntity)
  // await sequelize.transaction(async (t) => {
  await shipmentDAO.generateOrder(orderEntity, t);
  let id = await getNextIdToInsert("order_product_id", "order_product");
  const products = await shipmentDAO.getProductsToBeInsertedInGeneratedOrder(
    orderEntity,
    t
  );
  for (let i = 0; i < products.length; i++) {
    // console.log("product is",products[i],"id",id)
    await shipmentDAO.addProductsInGeneratedOrder(
      {
        order_product_id: id++,
        order_id: orderEntity.order_id,
        product_id: products[i].product_id,
        product_description: products[i].product_description,
        product_qty: products[i].product_qty,
        product_uom: products[i].product_uom,
        blend_percentage: products[i].blend_percentage,
        created_by: orderEntity.created_by,
      },
      t
    );
  }
  await shipmentDAO.linkGeneratedOrderToShipment(
    {
      order_id: orderEntity.order_id,
      shipment_id: results.shipmentId,
      created_by: orderEntity.created_by,
    },
    t
  );
  await shipmentDAO.updateShipmentLinkedStatus(
    results.shipmentId,
    1,
    assetId,
    t
  );
  // });
};

const receiveShipment = async (results) => {
  let orderId;
  let orderProductQuantity;
  let shippedProductQuantity;

  const result = await sequelize.transaction(async (t) => {
    await shipmentDAO.updateShipmentReceivedStatus(
      results.shipmentId,
      results.userId,
      t
    );

    await getShipmentCertificateServices(results);

    await shipmentDAO.updateOrderStatusToPartiallyFulfilledFromShipmentId(
      results.shipmentId,
      results.userId,
      t
    );

    const _orderId = await shipmentDAO.getOrderIdFromShipmentId(
      results.shipmentId
    );
    if (_orderId.length == 0) {
      throw new APIError(
        httpStatus.NOT_FOUND,
        "NO ORDER ID FOUND WITH THE GIVEN SHIPMENT ID"
      );
    }
    orderId = _orderId[0].order_id;

    await shipmentDAO.updateShipmentProductOrderIdFromShipmentId(
      results.shipmentId,
      orderId,
      t
    );

    // const stockLotsId = await getNextIdToInsert("stock_lot_id", "stock_lots")

    const shipmentProducts =
      await shipmentDAO.getShipmentProductsWithLotsByShipmentId(results.shipmentId);
    // console.log('shipmentProducts', shipmentProducts)
    // console.log("shipmentProducts getShipmentProductsWithLotsByShipmentId shipmentProducts", shipmentProducts)
    let stockLotsId = await getNextIdToInsert("stock_lot_id", "stock_lots");
    let shipmentProductQty = 0;
    let fibreNamesArr = [], fibreQuantitiesArr = [], birlaFibreNamesArr = [], birlaFibreQuantitiesArr = [];
    // ADDING THE SUM OF FIBRE PRODUCT QUANTITY IN SHIPMENT PRODUCT TABLE
    // ITERATING THROUGH EACH SHIPMENT PRODUCT WITH THEIR ATTACHED LOT COMBINATION.
    shipmentProducts.map(async (prod, index) => {
      // console.log("prod issssss", prod)
      if (prod.product_type_id === 1) {
        // IF BLOCK WILL EXECUTE WHEN SPINNER ENTITY WILL RECEIVE THE SHIPMENT - IN THIS CASE SHIPPED PRODUCT IS THE FIBRE NAME .
        const fibreProductIndex = fibreNamesArr.indexOf(prod.product_name);
        if (fibreProductIndex < 0) {
          // IF BLOCK WILL RUN IF THE CURRENT FIBRE PRODUCT NAME IS NOT ALREADY PRESENT IN fibreNamesArr, OTHERWISE ELSE WILL RUN
          // INSERTING FIBRE NAME AND ITS CORRESPONDING TOTAL CONSUMED QUANTITY.
          fibreNamesArr.push(prod.product_name);
          fibreQuantitiesArr.push(Number(prod.product_qty));
        }
        const fibreIndex = birlaFibreNamesArr.indexOf(prod.birla_fibre_name);
        if (fibreIndex < 0) {
          // IF BLOCK WILL RUN IF THE CURRENT FIBRE PRODUCT NAME IS NOT ALREADY PRESENT IN birlaFibreNamesArr, OTHERWISE ELSE WILL RUN
          // INSERTING FIBRE NAME AND ITS CORRESPONDING TOTAL CONSUMED QUANTITY.
          birlaFibreNamesArr.push(prod.birla_fibre_name);
          birlaFibreQuantitiesArr.push(Number(prod.product_qty));
        }
      } else {
        //  ELSE BLOCK WILL RUN WHEN ANY ENTITY OTHER THAN SPINNER RECEIVES THE SHIPMENT.
        const fibreProducts = prod.fibre_product_names ? prod.fibre_product_names.split(',') : []; // CONTAINS ARRAY OF FIBRE PRODUCT NAME PRESENT IN ATTACHED STOCK TO THIS PRODUCT
        const quantities = prod.fibre_product_quantities ? prod.fibre_product_quantities // CONTAINS ARRAY OF FIBRE PRODUCT QUANTITIES CORRESPONDING TO FIBRE PRODUCT NAME
          .split(',')
          .map(item => parseFloat(item.trim()) || 0) : [];
        const birlaFibres = prod.birla_fibre_names ? prod.birla_fibre_names.split(',') : []; // CONTAINS ARRAY OF BIRLA FIBRE NAME PRESENT IN ATTACHED STOCK TO THIS PRODUCT
        const birlaFibreQuantities = prod.birla_fibre_quantities ? prod.birla_fibre_quantities // CONTAINS ARRAY OF BIRLA FIBRE QUANTITIES CORRESPONDING TO BIRLA FIBRE NAME
          .split(',')
          .map(item => parseFloat(item.trim()) || 0) : [];
        // console.log(fibreQuantitiesArr, quantities,"fibreProducts fibreQuantitiesArr", fibreProducts)
        // LOOPING THROUGH EACH FIBRE PRODUCT NAME PRESENT IN CONSUMED PRODUCT
        fibreProducts.map((fibre, index) => {
          const fibreIndex = fibreNamesArr.indexOf(fibre);
          // console.log(typeof(fibreIndex), "fibreIndex", fibreIndex)
          if (fibreIndex < 0) {
            // console.log("inside else-if")
            // IF BLOCK WILL RUN IF THE CURRENT FIBRE PRODUCT NAME IS NOT ALREADY PRESENT IN fibreNamesArr, OTHERWISE ELSE WILL RUN
            // INSERTING FIBRE NAME AND ITS CORRESPONDING TOTAL CONSUMED QUANTITY.
            fibreNamesArr.push(fibre);
            fibreQuantitiesArr.push(quantities[index]);
          } else {
            // console.log("inside else else")
            // console.log(typeof(fibreIndex), "fibreIndex", fibreIndex)
            // ADDING THE TOTAL CONSUMED QUANTITY OF FIBRE INTO THE ALREADY PRESENT FIBRE PRODUCT NAME
            fibreQuantitiesArr[fibreIndex] += quantities[index]
          }
          console.log(typeof (fibreQuantitiesArr), index, fibreQuantitiesArr, "fibreNamesArr index", fibreNamesArr)
        })

        // LOOPING THROUGH EACH BIRLA FIBRE NAME PRESENT IN CONSUMED PRODUCT
        birlaFibres.map((birlaFibre, index) => {
          const fibreIndex = birlaFibreNamesArr.indexOf(birlaFibre);
          // console.log(typeof(fibreIndex), "fibreIndex", fibreIndex)
          if (fibreIndex < 0) {
            // console.log("inside else-if")
            // IF BLOCK WILL RUN IF THE CURRENT FIBRE PRODUCT NAME IS NOT ALREADY PRESENT IN birlaFibreNamesArr, OTHERWISE ELSE WILL RUN
            // INSERTING FIBRE NAME AND ITS CORRESPONDING TOTAL CONSUMED QUANTITY.
            birlaFibreNamesArr.push(birlaFibre);
            birlaFibreQuantitiesArr.push(birlaFibreQuantities[index]);
          } else {
            // console.log("inside else else")
            // console.log(typeof(fibreIndex), "fibreIndex", fibreIndex)
            // ADDING THE TOTAL CONSUMED QUANTITY OF FIBRE INTO THE ALREADY PRESENT FIBRE PRODUCT NAME
            birlaFibreQuantitiesArr[fibreIndex] += birlaFibreQuantities[index]
          }
          // console.log(typeof(birlaFibreQuantitiesArr), index, birlaFibreQuantitiesArr,"birlaFibreNamesArr index", birlaFibreNamesArr)
        })
      }
      if (index < shipmentProducts.length - 1 && prod.shipment_product_id === shipmentProducts[`${index + 1}`].shipment_product_id) {

      } else {
        // FOR LOOP TO REPLACE TOTAL QUANTITY OF ALL FIBRE PRODUCTS IN A SHIPPED PRODUCT BY QUANTITY PER UNIT.
        // console.log(birlaFibreNamesArr , "elseeeeeeeeeee birlaFibreNamesArr")

        for (let i = 0; i < fibreQuantitiesArr.length; i++) {
          fibreQuantitiesArr[i] = fibreQuantitiesArr[i] / Number(prod.product_qty);
          fibreQuantitiesArr[i] = fibreQuantitiesArr[i]
        }
        // FOR LOOP TO REPLACE TOTAL QUANTITY OF ALL BIRLA FIBRES IN A SHIPPED PRODUCT BY QUANTITY PER UNIT.
        for (let i = 0; i < birlaFibreQuantitiesArr.length; i++) {
          birlaFibreQuantitiesArr[i] = birlaFibreQuantitiesArr[i] / Number(prod.product_qty);
          birlaFibreQuantitiesArr[i] = birlaFibreQuantitiesArr[i]
        }

        const fibreProductNames = fibreNamesArr.join(', ');
        const fibreProductQuantitiesPerUnit = fibreQuantitiesArr.join(', ');
        const birlaFibreNames = birlaFibreNamesArr?.length > 0 ? birlaFibreNamesArr.join(', ') : null;
        const birlaFibreQuantitiesPerUnit = birlaFibreQuantitiesArr.join(', ');
        // console.log(fibreProductQuantitiesPerUnit, "fibreProductQuantitiesPerUnit fibreProductNames", fibreProductNames)
        // console.log(birlaFibreNames, "birlaFibreNames birlaFibreQuantitiesPerUnit", birlaFibreQuantitiesPerUnit)
        fibreNamesArr = [];
        fibreQuantitiesArr = [];
        birlaFibreNamesArr = [];
        birlaFibreQuantitiesArr = [];
        console.log("AT LAST fibreQuantitiesArr", fibreQuantitiesArr, "fibreNamesArr", fibreNamesArr);
        stockLotsId += 1;
        shipmentProductQty += parseInt(prod.product_qty_received);
        console.log('stockQtyCheck', prod.product_qty_received)
        await shipmentDAO.insertStockLotDataFromShipmentProductTableByShipmentId(
          stockLotsId,
          prod.shipment_product_lot_no,
          prod.shipment_id,
          prod.product_id,
          prod.product_qty_received,
          prod.product_uom,
          prod.blend_percentage,
          prod.buyer_company_key_id,
          prod.seller_company_key_id,
          results.userId,
          fibreProductNames,
          fibreProductQuantitiesPerUnit,
          birlaFibreNames,
          birlaFibreQuantitiesPerUnit,
          t
        );
      }
    });

    // await shipmentDAO.insertStockLotDataFromShipmentProductTableByShipmentId(results.shipmentId, results.userId, stockLotsId, t)
    //     --after doing shipment, we need to update order fulfilled status if its delivered completely....

    // ----In case of partial acceptance where some shipment - products items are going to return back to supplier
    // ----then we need to make a call to below procedure to add back raw material to supplier raw - stock so that
    // ----they can consume this returned stock to make another new shipment....

    // TODO CALL THE BELOW SP/API
    //  usp_update_return_shipment_stock(shipmentid, userid);
    // updateShipmentStock(results.id, results.userId)
    const _shipmentProductQuantity =
      await shipmentDAO.getSumOfProductQuantityFromOrderProductByShipmentId(
        results.shipmentId
      );
    // TODO : UPDATE THE LOGIC OF THE BELOW FUNCTIONS
    const _orderProductQuantity =
      await shipmentDAO.getSumOfProductQuantityFromOrderProductByOrderId(
        orderId
      );
    console.log("orderId", orderId, "_orderProductQuantity", _orderProductQuantity);
    let orderFulfillStatus = 0;
    if (_orderProductQuantity.length == 0) {
      throw new APIError(
        httpStatus.NOT_FOUND,
        "NO PRODUCTS FOR THE GIVEN ORDER ID"
      );
    }
    // orderProductQuantity = _orderProductQuantity[0].sum
    //  console.log("_shipmentProductQuantity", _shipmentProductQuantity)
    //     console.log("_orderProductQuantity", _orderProductQuantity)
    //     console.log("HERE IN THE orderFulfillStatus", _orderProductQuantity.length)
    // LOOP TO CHECK WHETHER THE ORDER IS FULFILLED IN THE CURRENT SHIPMENT i.e, FOR ALL PRODUCTS ORDERED THE QUANTITY RECEIVED >= QUANTITY ORDERED.
    for (let i = 0; i < _orderProductQuantity.length; i++) {
      console.log(
        "IF ",
        _orderProductQuantity[i].product_qty,
        _shipmentProductQuantity[i]?.product_qty_received
      );
      if (
        parseInt(_orderProductQuantity[i].product_qty) <=
        parseInt(_shipmentProductQuantity[i]?.product_qty_received)
      ) {
        orderFulfillStatus = 1;
        console.log("INSIDE IF", orderFulfillStatus)
        // console.log("PRODUCT ID IF", _orderProductQuantity[i].product_id)
      } else {
        orderFulfillStatus = 0;
        break;
      }
    }
    // console.log("_shipmentProductQuantity2", _shipmentProductQuantity)
    // console.log("_orderProductQuantity2", _orderProductQuantity)
    // console.log("HERE IN THE orderFulfillStatus", orderFulfillStatus)
    //orderProductQuantity = _orderProductQuantity[0].sum
    // const _shippedProductQuantity = await shipmentDAO.getSumOfProductQuantityFromShipmentProductByOrderId(orderId)
    // if (_shippedProductQuantity.length == 0) {
    //   throw new APIError(httpStatus.NOT_FOUND, "NO PRODUCTS FOR THE GIVEN ORDER ID")
    // }
    // shippedProductQuantity = _shippedProductQuantity[0].sum
    if (orderFulfillStatus == 1) {
      // console.log("INSIDE UPDATE", orderFulfillStatus)
      await shipmentDAO.updateOrderStatusToFulfilledFromOrderId(orderId, t);
    } else {
      // ELSE BLOCK TO CHECK WHETHER THE ORDER IS FULFILLED IN THE CUMULATIVE SHIPMENTS i.e, FOR ALL PRODUCTS ORDERED THE QUANTITY RECEIVED >= QUANTITY ORDERED.
      // console.log("IN ELSE")
      const totalReceive = await shipmentDAO.checkTotalReceiveQty({
        orderId: orderId,
      });
      // console.log("totalReceive ", totalReceive)
      let newStatus = 0
      if (totalReceive.length > 0) {
        for (let i = 0; i < _orderProductQuantity.length; i++) {
          // console.log(parseInt(_orderProductQuantity[i].product_qty) <=parseInt(totalReceive[i]?.product_qty_received), "totalReceive2 ",_orderProductQuantity[i].product_qty , totalReceive[i].product_qty_received )

          // console.log('inside loop', _orderProductQuantity.length, i)
          if (
            parseInt(_orderProductQuantity[i].product_qty) <=
            parseInt(totalReceive[i]?.product_qty_received)
          ) {
            // console.log('qty1', parseInt(_orderProductQuantity[i].product_qty))
            // console.log('qty2', parseInt(totalReceive[i]?.product_qty_received))
            await shipmentDAO.updateFulfilledOrderProduct(orderId, _orderProductQuantity[i].product_id, t);
            orderFulfillStatus = 1;
          } else {
            // console.log('qty3',parseInt(_shipmentProductQuantity[i].product_qty))
            //  console.log('qty4',parseInt(_shipmentProductQuantity[i]?.product_qty_received))
            // console.log('qty5',parseInt(_shipmentProductQuantity[i]?.product_id))

            const PartiallyQtyLeft = parseInt(_shipmentProductQuantity[i]?.product_qty) - parseInt(_shipmentProductQuantity[i]?.product_qty_received)
            // console.log('PartiallyQtyLeft', PartiallyQtyLeft)
            if (parseInt(_shipmentProductQuantity[i]?.product_qty_received) < parseInt(_shipmentProductQuantity[i]?.product_qty)) {
              await shipmentDAO.revertConsumedProductQuantitiesForPartillayCase(results.shipmentId, PartiallyQtyLeft, parseInt(_shipmentProductQuantity[i]?.product_qty), _shipmentProductQuantity[i]?.shipment_product_id, t);
            }
            orderFulfillStatus = 0;
            newStatus = 1
            // break;
          }
        }
        if (newStatus == 1) { orderFulfillStatus = 0 }
        if (orderFulfillStatus == 1) {
          // console.log("INSIDE UPDATE 604", orderFulfillStatus)
          await shipmentDAO.updateOrderStatusToFulfilledFromOrderId(orderId, t);
        }
      }
    }
    // console.log("HERE5")
    // TODO : UNDERSTAND THE FUNCTIONALITY AND NAME THE FUNCTION
    // await shipmentDAO.getSumProductQuantity(orderId)
    return 1;
  });
  return result;
};

const receiveShipmentById = async (results) => {
  await shipmentDAO.updateShipmentProductReceivedQuantities(results.shipmentProducts)
  await receiveShipment(results);
}

// TODO : IMPLEMENT THIS SERVICE IN PRODUCTS MODULE BY PASSING COMPANY ID
const getShipmentProducts = async (value) => {
  const products = await shipmentDAO.getShipmentProducts(value);
  return products.map((product) => new ProductDTOMapper().map(product));
};

const getExternalVendorShipmentFromShipmentId = async (result) => {
  return await shipmentDAO.getExternalVendorShipmentFromShipmentId(
    result.shipmentId
  );
};

const addExternalShipmentProduct = async (result) => {
  const id = await getNextIdToInsert(
    "ext_vendor_shipment_product_id",
    "ext_vendor_shipment_product"
  );
  result.ext_vendor_shipment_product_id = id;
  await shipmentDAO.addExternalShipmentProduct(result);
  return id;
};

const receiveMultipleShipment = async (results) => {
  await shipmentDAO.updateReceivedQuantityInMultipleShipment(results.shipmentIds)
  for (var i = 0; i < results.shipmentIds.length; i++) {
    const response = await receiveShipment({
      shipmentId: results.shipmentIds[i],
      userId: results.userId,
    });
    if (response != 1) {
      break;
    }
  }
  return 1;
};

const getUom = async (value) => {
  if (value.unitMapType === 0 || value.unitMapType === undefined) {
    const data = await shipmentDAO.getUomWithoutType();

    return data;
  } else {
    const data = await shipmentDAO.getUomWithType(value);

    return data;
  }
  //  const result = data[0].map((uomData) => new UomDTO(uomData).getUomAndId());
  //    const result = UomDTOMapper.getUomDetails(data[0]);
  //  return result;
};

const rejectShipmentDocumentServices = async (value) => {
  const shipmentDocumentId = value.shipment_document_id;
  const rejectRemarks = value.remarks;
  const userId = value.created_by;
  return await shipmentDAO.updateShipmentDocument({
    shipmentDocumentId,
    rejectRemarks,
    userId,
  });
};

const updateShipmentProductServices = async (value) => {
  const shipmentId = value.shipment_id;
  const shipmentProductId = value.shipment_product_id;
  const productId = value.product_id;
  const shipmentProductLotNo = value.shipment_product_lot_no;
  const productDescription = value.product_description;
  const productQty = value.product_qty;
  const productUom = value.product_uom;
  const blendPercentage = value.blend_percentage;
  const userId = value.created_by;

  // Avoid duplicate data entry by validating, if same product is already added for same shipment

  const checkExist = await shipmentDAO.checkShipmentProductDuplicate({
    shipmentId,
    shipmentProductId,
    productId,
  });

  if (checkExist > 0) {
    // this means that this product id is already mapped and added with shipment id
    // so we need to return duplicate indicator
    return 0;
  } else {
    // otherwise update product details in shipment product table

    await shipmentDAO.updateShipmentProduct(value);

    return 1;
  }
};

const updateShipmentServices = async (value) => {
  const shipmentId = value.shipment_id;
  const invoiceNumber = value.invoice_number;
  const invoiceDate = value.invoice_date;
  const shipmentTransportMode = value.shipment_transport_mode;
  const shipmentDescription = value.shipment_description;
  const buyerCompanykeyId = value.buyer_company_key_id;
  let sellerCompanykeyId = value.seller_company_key_id;
  let buyerCompanybuId = value.buyer_company_bu_id;
  let sellerCompanybuId = value.seller_company_bu_id;
  let forestKeyId = value.linked_forest_key_id;
  const userId = value.created_by;
  //let forestKeyId

  //console.log('sellerCompanykeyId',sellerCompanykeyId)

  //find that company is having Pulp role or NOT

  const checkExist = await shipmentDAO.checkCompanyPulp({ sellerCompanykeyId });

  if (checkExist == 0) {
    // forest company id is realted to ONLY Pulp and for the companies with role other than Pulp
    // forest company id would be NULL
    forestKeyId = null;
  }

  if (forestKeyId == "") {
    forestKeyId = null;
  }

  if (buyerCompanybuId == "") {
    buyerCompanybuId = null;
  }

  if (sellerCompanybuId == "") {
    sellerCompanybuId = null;
  }

  // otherwise update shipment details in shipment table

  await shipmentDAO.updateShipment({
    invoiceNumber,
    invoiceDate,
    shipmentTransportMode,
    shipmentDescription,
    sellerCompanykeyId,
    buyerCompanykeyId,
    sellerCompanybuId,
    buyerCompanybuId,
    forestKeyId,
    userId,
    shipmentId,
  });

  return 1;
};

const cancelShipmentServices = async (value) => {
  const userId = value.userId;
  const cancelReason = value.reason;
  const shipmentId = value.shipmentId;
  // cancel shipment from shipment table 
  try {
    await sequelize.transaction(async (t) => {
      const checkExist = await shipmentDAO.cancelShipment({
        cancelReason,
        userId,
        shipmentId,
      }, t);

      if (checkExist == 1) {
        // if shipment is shipped and cancelled then we need to add back stock to supplier raw stock for making further shipment
        const isShipmentPlaced = await shipmentDAO.getShipmentPlacedVal({
          shipmentId,
        }, t);

        if (isShipmentPlaced == 1) {
          await shipmentDAO.revertConsumedProductQuantities(shipmentId, t)
        }
      }
    });
  }
  catch (error) {
    console.log("Rolling back", error);
  }
  return 1;
};

const rejectShipmentServices = async (value) => {
  const userId = value.userId;
  const cancelReason = value.reason;
  const shipmentId = value.shipmentId;

  // reject shipment from shipment table
  await sequelize.transaction(async (t) => {
    const checkExist = await shipmentDAO.rejectShipment({
      cancelReason,
      userId,
      shipmentId,
    }, t);

    if (checkExist == 1) {
      // if shipment is shipped and rejected then we need to add back stock to supplier raw stock for making further shipment
      const isShipmentPlaced = await shipmentDAO.getShipmentPlacedVal({
        shipmentId,
      }, t);

      if (isShipmentPlaced == 1) {
        await shipmentDAO.revertConsumedProductQuantities(shipmentId, t)
      }
    }
  });
  return 1;
};

// const placeShipmentServices = async (value) => {
//   const userId = value.userId
//   const shipmentId = value.shipmentId

//   let b_result = 0;

//   const checkExist = await shipmentDAO.extVendorShipmentCount({ shipmentId })

//   if (checkExist > 0) {

//     const checkExist2 = await shipmentDAO.extVendorShipmentProductCount({ shipmentId })

//     if (checkExist2 < 1) {

//       b_result = 2;
//     }

//   }

//   if (b_result == 0) {

//     // update shipment flag ans shipment date against shipment id
//     await sequelize.transaction(async (t) => {

//       const updateStatus = await shipmentDAO.updateShipmentStatus({ userId, shipmentId }, t);  // UPDATING SHIPMENT STATUS TO SHIPPED

//       if (updateStatus == 1) {


//         const checkExist2 = await shipmentDAO.checkStockLotsCount({ shipmentId }, t)

//         if (checkExist2.length > 1) { //EXECUTES IF THERE IS MULTIPLE STOCKS CONSUMED IN THE SHIPMENT

//           const result = await shipmentDAO.updateAddStockPlace({ shipmentId }, t)

//           if (result == 1) {
//             // return 1;
//             const data = await shipmentDAO.getInvoiceNumberByShipmentId(value);
//             return data[0]['invoice_number'];
//           }

//         } else {

//           const consumeProductQty = await shipmentDAO.getConsumeProductQty({ shipmentId }, t)

//           const result = await shipmentDAO.updateAddStockPlaceSecond({ consumeProductQty, shipmentId }, t)

//           if (result == 1) {
//            // return 1;
//            const data = await shipmentDAO.getInvoiceNumberByShipmentId(value);
//             return data[0]['invoice_number'];
//           }
//         }

//       }

//     })

//   }

//   // const data = await shipmentDAO.getInvoiceNumberByShipmentId(value);
//   // return data[0]['invoice_number'];

// }

// TO AUTO-GENERATE A SHIPMENT FROM FOREST TO PULP AND ATTACH THIS AS A LOT IN THE CURRENT PULP SHIPMENT.
const generateAutoForestShipment = async (shipmentId, buyerCompanyKeyId, userId, t) => {
  let created_date;
  let conversionFactor;
  let asset_id;
  const invoice_number = "INV" + Math.floor(Math.random() * 90000 + 10000); //1, invoice_number
  //2 : now invoice_date
  const shipment_transport_mode = "Rail Transport"; //3 shipment_transport_mode
  const shipment_description = "AUTO-GENERATED Shipment by system"; //4 shipment_description

  const products = await shipmentDAO.getProductsWithNoLotByShipmentId({ shipmentId }, t);

  if (products.length > 0) {
    const seller_company_key_id = await shipmentDAO.getForestCompanyId({ shipmentId }, t);
    const _prevDate = await shipmentDAO.getPreviousModifiedDateFromShipmentId(shipmentId);
    if (_prevDate.length > 0) {
      created_date = _prevDate[0].modified_date;
    } else {
      created_date = new Date().toISOString().slice(0, 19).replace("T", " ");
    }
    const _conversionFactor = await shipmentDAO.getPulpConversionFactorFromCompanyId(buyerCompanyKeyId);
    if (_conversionFactor.length == 0) {
      throw new APIError(
        httpStatus.NOT_FOUND,
        "CONVERSION FACTOR NOT FOUND FOR THE GIVEN COMPANY ID"
      );
    }
    conversionFactor = _conversionFactor[0].conversion_factor;
    const _assetId = await shipmentDAO.getAssetIdFromShipmentId(shipmentId);
    if (_assetId.length == 0) {
      asset_id = null;
    } else {
      asset_id = _assetId[0].asset_id;
    }

    const generatedShipmentId = await getNextIdToInsert(
      "shipment_id",
      "shipment"
    );

    await shipmentDAO.createForestShipment({ shipment_id: generatedShipmentId, invoice_number, shipment_transport_mode, shipment_description, seller_company_key_id, buyer_company_key_id: buyerCompanyKeyId, asset_id, created_by: userId, created_date }, t)
    let shipment_product_id = await getNextIdToInsert("shipment_product_id", "shipment_product")
    let shipment_product_lot_id = await getNextIdToInsert("shipment_product_lot_id", "shipment_product_lots");
    let stock_lot_id = await getNextIdToInsert("stock_lot_id", "stock_lots");

    products.map(async (product, index) => {
      shipment_product_id = shipment_product_id + index;
      shipment_product_lot_id = shipment_product_lot_id + index;
      stock_lot_id = stock_lot_id + index;
      const forestProductQty = product.product_qty * conversionFactor;
      await shipmentDAO.addShipmentProductFromForestProductMapping(shipmentId, userId, generatedShipmentId, forestProductQty, stock_lot_id, buyerCompanyKeyId, seller_company_key_id, product.shipment_product_id, shipment_product_id, shipment_product_lot_id, t);
    })
  }

  return;
};

const placeShipmentServices = async (value) => {
  const { userId, companyId, companyTypeId, shipmentId, isLinked } = value;
  //console.log("userId, companyId, shipmentId, isLinked", userId, companyId, shipmentId, isLinked)

  let b_result = 0,
    result,
    errors = [],
    errorCount = 0;
  const errorsMap = new Map();

  // Check if the shipment exists and meets certain conditions
  const checkExist = await shipmentDAO.extVendorShipmentCount({ shipmentId });
  if (checkExist > 0) {
    const checkExist2 = await shipmentDAO.extVendorShipmentProductCount({ shipmentId });
    if (checkExist2 < 1) {
      b_result = 2;
    }
  }

  if (b_result == 0) {
    // update shipment flag ans shipment date against shipment id
    await sequelize.transaction(async (t) => {

      const updateStatus = await shipmentDAO.updateShipmentStatus(
        { userId, shipmentId },
        t
      ); // UPDATING SHIPMENT STATUS TO SHIPPED
      if (updateStatus == 1) {
        // CHECK FOR THE AVAILABILITY OF CONSUMED QUANTITY OF ATTACHED LOT
        const isQtyAvailableForAllStock =
          await shipmentDAO.checkSufficientStockAvailable(shipmentId, t);

        if (!isQtyAvailableForAllStock[0].condition_satisfied) {
          // console.log("Insufficient stock available.");
          // throw new Error("Insufficient stock available."); // Throw an error to rollback the transaction         
          throw new APIError(httpStatus.CONFLICT, 'Insufficient stock available.');
        }

        // BASIS THE TYPE ID OF CONSUMED LOT GROUPING THE DATA
        const products = await shipmentDAO.getProductAndLotsDataGroupByConsumedLotProductId(
          shipmentId
        );

        if (companyTypeId === 5 || companyTypeId === 4 || companyTypeId === 3 || companyTypeId === 2 || companyTypeId === 9) {
          // MASS BALANCING LOGIC CONSIDERING APPROACH 1 STARTS
          // const processLoss = await processLossDAO.getDefinedProcessLoss();
          // let processLossWoven = {}, processLossKnits = {};
          // processLoss.map((item) => {
          //   processLossWoven[item["process_name"]] = parseFloat(
          //     item["process_loss"]
          //   );
          //   processLossKnits[item["process_name"]] = parseFloat(
          //     item["process_loss_knits"]
          //   );
          // });
          let shipment_formula_id = await getNextIdToInsert('shipment_formula_id', 'shipment_formula')
          const data = products.map((product) => {
            let minQty, maxQty, formulas;
            if (product?.product_classification === 'Woven') {
              [minQty, maxQty, formulas] = validateProductStockLot(
                product
              );
            } else if (product?.product_classification === 'Flatknit') {
              [minQty, maxQty, formulas] = validateProductStockLotForFlatknit(
                product
              );
            } else {
              if(product["consumed_product_uom"] === 'Meter' || product["shipped_product_uom"] === 'Meter') { // TO TRIGGER KNITS IN METER MASS BALANCING FORMULAES IF EITHER SHIPPED OR CONSUMED PRODUCT UOM IS METER.
                [minQty, maxQty, formulas] = validateProductStockLotForKnitsInMeter(
                product
              );
              } else { // OTHERWISE TRIGGER KNITS IN KG MASS BALANCING FORMULAES FOR COMPUTATIONS.
                [minQty, maxQty, formulas] = validateProductStockLotForKnits(
                product
              );
              }              
            }
            // To throw an error if lot is not present for all birla fibres present in shipment product
            let isAllBirlafibrePresent = checkFibres(product.birla_fibre_name, product.consumed_birla_fibre_name);
            if (!isAllBirlafibrePresent) {
              errorsMap.set(product["shipment_product_id"], {
                shipmentProductId: product["shipment_product_id"],
                errorMessage: 'Please attach atleast one lot in Consumed Product for each birla fibre present in the shipment Product.'
              }); errorCount++;
            }

            // To throw an error if lot is present for a birla fibres which is not present in shipment product. - THIS CAN BE A CASE FOR HISTORIC OPEN SHIPMENTS
            let isAllStocksPermissible = verifyFibres(product.birla_fibre_name, product.consumed_birla_fibre_name);
            if (!isAllStocksPermissible) {
              errorsMap.set(product["shipment_product_id"], {
                shipmentProductId: product["shipment_product_id"],
                errorMessage: 'One or more stock lots contain a non-permissible Birla Fibre name. Please review and delete the incorrect entries to proceed.'
              });

              errorCount++;
            }
            // console.log(product.total_consumed_qty < minQty || product.total_consumed_qty > maxQty, "product.total_consumed_qty < minQty || product.total_consumed_qty > maxQty")
            // console.log(product.total_consumed_qty, minQty, maxQty, "max min qty")
            // console.log(product.total_consumed_qty > maxQty, product.total_consumed_qty < minQty, " product.total_consumed_qty < minQtymax min qty")
            if (
              parseFloat(product.total_consumed_qty) < parseFloat(minQty) ||
              parseFloat(product.total_consumed_qty) > parseFloat(maxQty)
            ) {
              if (errorsMap.has(product["shipment_product_id"])) {
                // Append new error message to existing one
                errorsMap.get(product["shipment_product_id"]).errorMessage += ` Consumed quantity must be between ${minQty} ${product["consumed_product_uom"]} to ${maxQty} ${product["consumed_product_uom"]}. Please click on 'Edit Shipment' button to edit the quantity.`
              } else {
                // Create new error object and store it in the map
                errorsMap.set(product["shipment_product_id"], {
                  shipmentProductId: product["shipment_product_id"],
                  minQty,
                  maxQty,
                  consumedProductUnit: product["consumed_product_uom"],
                  errorMessage: `Consumed quantity must be between ${minQty} ${product["consumed_product_uom"]} to ${maxQty} ${product["consumed_product_uom"]}. Please click on 'Edit Shipment' button to edit the quantity.`
                });
              }
              // const error = { shipmentProductId: product["shipment_product_id"], minQty, maxQty, consumedProductUnit: product["consumed_product_uom"], errorMessage: `Consumed quantity must be between ${minQty} ${product["consumed_product_uom"]} to ${maxQty} ${product["consumed_product_uom"]}. Please click on 'Edit Shipment' button to edit the quantity.` };
              // // error[product["shipment_product_id"]] = [minQty, maxQty];
              // errors.push(error);
              errorCount++;
            } else {
              product['shipment_formula_id'] = shipment_formula_id++;
              product['min_consumed_qty'] = minQty;
              product['max_consumed_qty'] = maxQty;
              product['formula_garmenter'] = formulas['formula_garmenter'];
              product['formula_ffm'] = formulas['formula_ffm'];
              product['formula_gfm'] = formulas['formula_gfm'];
              product['formula_spinner'] = formulas['formula_spinner'];
              product['formula_flatknitting'] = formulas['formula_flatknitting'];
              product['company_id'] = companyId;
              product['company_type_short_name'] = companyTypeId;
              // product['created_date'] = Date.now();
              product['created_by'] = userId;
              return product;
            }
          });
          // console.log("data of product", data)
          if (errorCount !== 0) {
            errors = Array.from(errorsMap.values());
            console.log("errors", errors);
            throw new APIError(
              httpStatus.CONFLICT,
              "Validation failed for one or more products. For more details, please hover on the exclamation mark(!) highlighted in red in product details.",
              errors
            );
          } else {
            await shipmentDAO.insertIntoShipmentFormula(data, t);
          }
        }

        if (companyTypeId === 7 || companyTypeId === 8) {
          const data = products.map((product) => {
            if (product.total_consumed_qty !== product.shipped_qty) {
              throw new APIError(
                httpStatus.CONFLICT,
                "Consumed Quantity must be equals to the shipped quantity for each product."
              );
            }
          }
          )
        }
        // MASS BALANCING LOGIC CONSIDERING APPROACH 1 ENDS

        if (isQtyAvailableForAllStock[0].condition_satisfied) {
          // DEDUCTING THE CONSUMED QUANTITY FROM RESPECTIVE STOCKS IF AND ONLY IF THE STOCK IS AVAILABLE
          await shipmentDAO.updateConsumedProductQuantities(shipmentId, t);
          result = 1;
        }

        if (isLinked !== 1) {
          const orderNumber = '';
          await generateShipmentAutoOrder({ shipmentId, userId, orderNumber }, t)
        }

        // TODO: IN CASE OF PULP SHIPMENT, CALLING AN API TO AUTO-GENERATE FOREST SHIPMENT AND LINK IT AS A LOT 
        if (companyTypeId === 10) {
          await generateAutoForestShipment(shipmentId, companyId, userId, t)
        }
      }
      await registerShipmentsForblockChain(value)

    });
    // .catch((error) => {
    //   // Handle the error, the transaction has already been rolled back
    //   console.error(error.message);
    //   result = error.message;
    // });
    // return errors.length > 0 ? errors : result;

    return result;

  }
};


const getInvoiceNumberByShipmentId = async (value) => {
  return await shipmentDAO.getInvoiceNumberByShipmentId(value);
}


const placeShipmentCsvServices = async (value) => {
  const userId = value.userId;
  const shipmentId = value.shipmentId;
  console.log('stockLotsCheck')

  var b_result = 0;

  const checkExist = await shipmentDAO.extVendorShipmentCount({ shipmentId });

  if (checkExist > 0) {
    const checkExist2 = await shipmentDAO.extVendorShipmentProductCount({
      shipmentId,
    });

    if (checkExist2 < 1) {
      var b_result = 2;
    }
  }

  if (b_result == 0) {
    // update shipment flag ans shipment date against shipment id

    await shipmentDAO.updateShipmentCsvStatus({ userId, shipmentId });
  }
};

const addShipmentProductLotsCsvServices = async (value) => {
  const shipmentProductId = value.shipmentProductId;
  const companyKeyId = value.companyId;
  const stockLotId = value.stockLotId;
  const consumeProductQty = value.consumeProductQty;
  const userId = value.userId;
  console.log("addShipmentProductLotsCsvServices", value);

  //get stock product id from stock lot id
  const stockLotProductId = await shipmentDAO.getStockLotProductId({
    stockLotId,
  });

  //check if same product lot is already added for shipment product id

  const checkExist = await shipmentDAO.getCountStockLotProduct({
    shipmentProductId,
    stockLotId,
    stockLotProductId,
  });

  console.log("checkExistV", checkExist);

  if (checkExist > 0) {
    //if its already exist then just update consume product qty

    const shipmentProductLotId = await shipmentDAO.getshipmentProductLotId({
      shipmentProductId,
      stockLotId,
      stockLotProductId,
    });
    console.log("checkExistV1", shipmentProductLotId);
    if (shipmentProductLotId > 0) {
      const totalConsumeProductQty =
        await shipmentDAO.totalConsumeProductQtyCsv({
          shipmentProductId,
          stockLotId,
          stockLotProductId,
        });
      console.log("totalConsumeProductQty", totalConsumeProductQty);
      console.log("consumeProductQty", consumeProductQty);
      const totalQty =
        Number(totalConsumeProductQty) + Number(consumeProductQty);

      console.log("totalQty", totalQty);

      const checkStockConsumeQty = await shipmentDAO.checkStockConsumeQtyCsv({
        shipmentProductId,
        stockLotId,
        stockLotProductId,
      });
      const checkStockProductQty = await shipmentDAO.checkStockProductQtyCsv({
        shipmentProductId,
        stockLotId,
        stockLotProductId,
      });

      const stockConsumeQty =
        Number(checkStockConsumeQty) + Number(consumeProductQty);

      if (Number(stockConsumeQty) > Number(checkStockProductQty)) {
        return -1;
      }

      await shipmentDAO.updateStockConsumeProductQtyCsv({
        stockConsumeQty,
        stockLotId,
      });

      const isUpdated = await shipmentDAO.updateConsumeProductQtyCsv({
        totalQty,
        shipmentProductLotId,
      });

      if (isUpdated == 1) {
        return shipmentProductLotId;
      }
    }
  } else {
    // else create a new record in shipment product lot table
    var shipmentProductLotId = value.shipmentProductLotId;
    await shipmentDAO.insertShipmentProductLots({
      shipmentProductLotId,
      shipmentProductId,
      stockLotId,
      consumeProductQty,
      userId,
    });
    const id = await sequelize.query(
      `select max(shipment_product_lot_id) as id from shipment_product_lots`
    );

    var shipmentProductLotId = id[0][0].id;

    const checkStockConsumeQty = await shipmentDAO.checkStockConsumeQtyCsv({
      shipmentProductId,
      stockLotId,
      stockLotProductId,
    });
    const checkStockProductQty = await shipmentDAO.checkStockProductQtyCsv({
      shipmentProductId,
      stockLotId,
      stockLotProductId,
    });

    const stockConsumeQty =
      Number(checkStockConsumeQty) + Number(consumeProductQty);

    if (Number(stockConsumeQty) > Number(checkStockProductQty)) {
      return -1;
    }

    await shipmentDAO.updateStockConsumeProductQtyCsv({
      stockConsumeQty,
      stockLotId,
    });

    return shipmentProductLotId;
  }
};

const addShipmentProductLotsServices = async (value) => {
  const shipmentProductId = value.shipmentProductId;
  const companyKeyId = value.companyId;
  const stockLotId = value.stockLotId;
  const consumeProductQty = value.consumeProductQty;
  const userId = value.userId;

  //get stock product id from stock lot id
  const stockLotProduct = await shipmentDAO.getStockLotProductId({
    stockLotId,
  });
  const stockLotProductId = stockLotProduct.product_id;
  const fibreProductNames = stockLotProduct.fibre_product_names;
  const fibreProductQtyPerUnit = stockLotProduct.fibre_product_qty_per_unit;
  const birlaFibreNames = stockLotProduct.birla_fibre_names;
  const birlaFibreQtyPerUnit = stockLotProduct.birla_fibre_qty_per_unit;
  let fibreProductQuantities = '', birlaFibreQuantities = '';
  if (fibreProductQtyPerUnit && fibreProductQtyPerUnit.trim() !== '') {
    fibreProductQuantities = fibreProductQtyPerUnit
      .split(',')
      .map(value => (parseFloat(value.trim()) * consumeProductQty).toString())
      .join(', ');
  }
  if (birlaFibreQtyPerUnit && birlaFibreQtyPerUnit.trim() !== '') {
    birlaFibreQuantities = birlaFibreQtyPerUnit
      .split(',')
      .map(value => (parseFloat(value.trim()) * consumeProductQty).toString())
      .join(', ');
  }
  //check if same product lot is already added for shipment product id

  const checkExist = await shipmentDAO.getCountStockLotProduct({
    shipmentProductId,
    stockLotId,
    stockLotProductId,
  });

  if (checkExist > 0) {
    //if its already exist then just update consume product qty

    const shipmentProductLotId = await shipmentDAO.getshipmentProductLotId({
      shipmentProductId,
      stockLotId,
      stockLotProductId,
    });
    // console.log('check', shipmentProductLotId)
    if (shipmentProductLotId > 0) {
      const isUpdated = await shipmentDAO.updateConsumeProductQty({
        consumeProductQty,
        shipmentProductLotId,
        fibreProductNames,
        fibreProductQuantities,
        birlaFibreNames,
        birlaFibreQuantities
      });

      if (isUpdated == 1) {
        return shipmentProductLotId;
      }
    }
  } else {
    // else create a new record in shipment product lot table
    var shipmentProductLotId = value.shipmentProductLotId;
    await shipmentDAO.insertShipmentProductLots({
      shipmentProductLotId,
      shipmentProductId,
      stockLotId,
      consumeProductQty,
      fibreProductNames,
      fibreProductQuantities,
      birlaFibreNames,
      birlaFibreQuantities,
      userId,
    });
    const id = await sequelize.query(
      `select max(shipment_product_lot_id) as id from shipment_product_lots`
    );

    var shipmentProductLotId = id[0][0].id;

    return shipmentProductLotId;
  }
};

const deleteExtVendorShipmentServices = async (value) => {
  // console.log(value)
  //delete Ext vandor shipment from Ext shipment table
  const isDeleted = await shipmentDAO.deleteExtVendorShipment(value);

  if (isDeleted == 1) {
    //delete shipment products from shipment product tabley

    const isDeletedProduct = await shipmentDAO.deleteExtVendorShipmentProduct(
      value
    );

    if (isDeletedProduct == 1) {
      return 1;
    } else {
      return 0;
    }
  }
};

const deleteExtVendorShipmentProductServices = async (value) => {
  //delete Ext vandor shipment from Ext shipment table
  const isDeleted = await shipmentDAO.deleteExtVendorShipmentProductFromExt(
    value
  );

  if (isDeleted == 1) {
    return 1;
  } else {
    return 0;
  }
};

const validateStockServices = async (value) => {
  await shipmentDAO.dropTempTableShipmentConsumeStockQty();

  await shipmentDAO.createTempTableShipmentConsumeStockQty(value);

  const checkExist = await shipmentDAO.getCountShipmentConsumeStock();

  if (checkExist > 0) {
    return 1;
  } else {
    return 0;
  }
};

const getShipmentProductIdServices = async (value) => {
  const checkExist = await shipmentDAO.getShipmentProductIdValue(value);

  return checkExist;
};

const getShipmentProductIdCsvServices = async (value) => {
  const checkExist = await shipmentDAO.getShipmentProductCsvId(value);

  return checkExist;
};

const shipmentLotsServices = async (value) => {
  const data = await shipmentDAO.getShipmentLots(value);

  return data;
};

const checkShipmentLotsServices = async (value) => {
  const data = await shipmentDAO.checkShipmentLotsBlank(value);

  return data;
};

const shipmentTraceByOrderIdServices = async (value) => {
  const assetsId = await shipmentDAO.getAssetsId(value);

  if (assetsId != "") {
    const shipmentId = await shipmentDAO.getShipmentTraceByOrderId({
      assetsId,
    });

    return shipmentId;
  }

  return 0;
};

const shipmentTraceByShipmentIdServices = async (value) => {
  // console.log(value)
  // will work later
  const assetsId = await shipmentDAO.getAssetsId(value);

  if (assetsId != "") {
    const shipmentId = await shipmentDAO.getShipmentTraceByOrderId({
      assetsId,
    });

    return shipmentId;
  }

  return 0;
};

const getShipmentIdByInvoiceNumberServices = async (value) => {
  const shipmentId = await shipmentDAO.getShipmentIdByInvoiceNumber(value);

  return shipmentId;
};

const getShipmentIdByInvoiceNumberCsvServices = async (value) => {
  console.log("value", value);
  const shipmentId = await shipmentDAO.getShipmentIdByInvoiceNumberCsv(value);
  console.log("shipmentIdTest", shipmentId);
  return shipmentId;
};

// SERVICE TO GET AUDIT TRAIL DATA
const getShipmentTraceForAssetIdService = async (value) => {
  console.log('here1')
  const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

  if (assetsId != "") {
    const resultShip = await shipmentDAO.getViewShipmentsIds({
      assetsId: assetsId,
    });

    var shpIds = new Array();
    var oldVal = new Array();
    let bRunLoop = 1;

    if (resultShip.length > 0) {
      for (var k = 0; k < resultShip.length; k++) {
        //var shpIds = resultShip[k].shipment_id;
        shpIds.push(resultShip[k].shipment_id);


      }
    }



    console.log('shpIds', shpIds)

    // shpIds.push(value.shipmentId)   

    while (bRunLoop === 1) {
      console.log('checkShip',shpIds)
      var inVal = shpIds.toString();
      console.log('inVsal',inVal)
      let data1 = []
      if (inVal.length > 0) {
        data1 = await shipmentDAO.getCountConsusmeShipmentIds({
          inVal: inVal,
        });
      }


      console.log('data1', data1)

      if (data1.length > 0) {
        var oldVal = oldVal.concat(shpIds);

        //  console.log('oldVal', oldVal)

        var shpIds = new Array();

        for (var i = 0; i < data1.length; i++) {
          // console.log(data1[0].consume_shipment_id)
          if (data1[i].consume_shipment_id != null) {
            // shpIds = data1[i].consume_shipment_id

            shpIds.push(data1[i].consume_shipment_id);

            let shipIdsCount = oldVal.filter(item => item === data1[i].consume_shipment_id).length;
            console.log('shipIdsCount',shipIdsCount)

              if(shipIdsCount > 20 ){
              bRunLoop = 0;
            }

          }
        }

        if (Array.isArray(shpIds)) {
          if (shpIds.length == 0) {
            bRunLoop = 0;
          }
        }
      } else {
        bRunLoop = 0;
      }
    }

    //var shipmentIdVals = oldVal.toString();
    oldVal.push(value.shipmentId)
    var shipmentIdVals = oldVal.map((buyer_name) => `'${buyer_name}'`).join();

    const result = await shipmentDAO.getTracerResult({
      shipmentIdVals: shipmentIdVals,
    });

    //console.log('oldVal', result)

    return result;
  } else {
    return []
  }
};

const getShipmentTraceService = async (value) => {
  console.log('here2')
  const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

  if (assetsId != "") {
    const resultShip = await shipmentDAO.getViewShipmentsIds({
      assetsId: assetsId,
    });

    var shpIds = new Array();
    var oldVal = new Array();

    if (resultShip.length > 0) {
      for (var k = 0; k < resultShip.length; k++) {
        //var shpIds = resultShip[k].shipment_id;
        shpIds.push(resultShip[k].shipment_id);
      }
    }

    let bRunLoop = 1;

    while (bRunLoop === 1) {
      var inVal = shpIds.toString();

      const data1 = await shipmentDAO.getCountConsusmeShipmentIds({
        inVal: inVal,
      });

      console.log("data1", data1);

      if (data1.length > 0) {
        console.log('Anil1', shpIds)
        var oldVal = oldVal.concat(shpIds);
        console.log('Anil2', shpIds)

        var shpIds = new Array();

        for (var i = 0; i < data1.length; i++) {
          // console.log(data1[0].consume_shipment_id)
          if (data1[i].consume_shipment_id != null) {
            // shpIds = data1[i].consume_shipment_id

            shpIds.push(data1[i].consume_shipment_id);
          }
        }

        if (Array.isArray(shpIds)) {
          if (shpIds.length == 0) {
            bRunLoop = 0;
          }
        }
      } else {
        bRunLoop = 0;
      }
    }

    //var shipmentIdVals = oldVal.toString();
    var shipmentIdVals = oldVal.map((d) => `'${d}'`).join();

    console.log('shipmentIdVals', shipmentIdVals)

    const result = await shipmentDAO.getTracerResult({
      shipmentIdVals: shipmentIdVals,
    });

    var arr = [];
    var map = {};

    for (var i = 0; i < result.length; i++) {
      if (result[i].seller_company_type_name === "Birla Cellulose") {
        var temp = {};
        var temp2 = {};
        var product = {};
        var fibre = {};
        if (map[result[i].shipment_id] === undefined) {
          temp2 = fibre[i];
          temp = result[i];
          temp.product = [];

          console.log("in 1");

          console.log(result[i].product_name);
          arr.push(result[i].product_name);
          map[result[i].shipment_id] = arr.length - 1;
        } else {
          console.log("in here ");

          arr.push(result[i].product_name);
          map[result[i].shipment_id] = arr.length - 1;
        }
      }
    }

    return [result, arr];
  }
};

const getShipmentGeoTraceService = async (value) => {
  const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

  if (assetsId != "") {
    const resultShip = await shipmentDAO.getViewShipmentsIds({
      assetsId: assetsId,
    });

    var shpIds = new Array();
    var oldVal = new Array();

    if (resultShip.length > 0) {
      for (var k = 0; k < resultShip.length; k++) {
        // var shpIds = resultShip[k].shipment_id;
        shpIds.push(resultShip[k].shipment_id);
      }
    }

    let bRunLoop = 1;

    while (bRunLoop === 1) {
      var inVal = shpIds.toString();

      const data1 = await shipmentDAO.getCountConsusmeShipmentIds({
        inVal: inVal,
      });

      if (data1.length > 0) {
        var oldVal = oldVal.concat(shpIds);

        var shpIds = new Array();

        for (var i = 0; i < data1.length; i++) {
          // console.log(data1[0].consume_shipment_id)
          if (data1[i].consume_shipment_id != null) {
            //shpIds = data1[i].consume_shipment_id
            shpIds.push(data1[i].consume_shipment_id);
          }
        }

        if (Array.isArray(shpIds)) {
          if (shpIds.length == 0) {
            bRunLoop = 0;
          }
        }
      } else {
        bRunLoop = 0;
      }
    }

    //var shipmentIdVals = oldVal.toString();
    var shipmentIdVals = oldVal.map((d) => `'${d}'`).join();

    console.log("shipmentIdVals", shipmentIdVals);

    const result = await shipmentDAO.getTracerGeoResult({
      shipmentIdVals: shipmentIdVals,
    });

    return result;
  }
};



const getShipmentIdTraceService = async (value) => {
  console.log('here2')
  //const assetsId = await shipmentDAO.getAssetsIdForTrace(value);

  if (value.shipmentId != "") {
    var resultShip = await shipmentDAO.getViewShipmentsIdsForNotCompleted({
      shipmentId: value.shipmentId,
    });

    console.log('resultShip',resultShip)

    var shpIds = new Array();
    var oldVal = new Array();

    if (resultShip.length > 0) {
      for (var k = 0; k < resultShip.length; k++) {
        //var shpIds = resultShip[k].shipment_id;

        shpIds.push(resultShip[k].shipment_id);


        let bRunLoop = 1;

        while (bRunLoop === 1) {

          console.log(' shpIds[0]', shpIds[0])

          for (var j = 0; j < shpIds.length; j++) {
            const data1 = await shipmentDAO.getCompanyTypeWithShipmentId({
              shipmentId: shpIds[j],
            });

            console.log("data1", data1);


            if (data1 === "Birla Cellulose") {

              var fibreProductName = await shipmentDAO.getFibreProductName({
                shipmentId: shpIds[j],
              });

              var productName = await shipmentDAO.getProductName({
                productId: resultShip[k].product_id,
              });



              console.log('we here Birla Cellulose')




              for (var i = 0; i < fibreProductName.length; i++) {

                var obj = {};
                obj["shipmentId"] = value.shipmentId;
                obj["shipmentProductId"] = resultShip[k].shipment_product_id;
                obj["productName"] = productName;
                obj["fibre_shipment_id"] = shpIds[j];
                obj['FibreProductNames'] = fibreProductName[i].product_name;
                obj['invoiceNumberOfFibreProduct'] = fibreProductName[i].invoice_number;
                oldVal.push(obj)

              }


              if (j == shpIds.length - 1) {
                bRunLoop = 0;
                shpIds.length = 0
              }

            } else {

              var resultShip1 = await shipmentDAO.getViewShipmentsIdsForNotCompleted({
                shipmentId: shpIds[j],
              });

        console.log('resultShip1',resultShip1)

              shpIds.length = 0

              if (resultShip1.length > 0) {
                console.log('Anil1', shpIds)

                for (var i = 0; i < resultShip1.length; i++) {
                  // console.log(data1[0].consume_shipment_id)
                  if (resultShip1[i].shipment_id != null) {
                    // shpIds = data1[i].consume_shipment_id

                    shpIds.push(resultShip1[i].shipment_id);
                  }
                }

              } else {
                bRunLoop = 0;

              }

            }
          }

        }

      }

    }

  }

  let groupedData = {};


  oldVal.forEach(item => {
    const key = item.shipmentProductId;
    if (!groupedData[key]) {
      groupedData[key] = {
        shipmentId: item.shipmentId,
        shipmentProductId: item.shipmentProductId,
        productName: item.productName,
        fibre_shipment_id: item.fibre_shipment_id,
        FibreProductNames: [],
        invoiceNumberOfFibreProduct: []//item.invoiceNumberOfFibreProduct
      };
    }

    groupedData[key].FibreProductNames.push(item.FibreProductNames);
    groupedData[key].invoiceNumberOfFibreProduct.push(item.invoiceNumberOfFibreProduct);
  });

  let finalResult = Object.values(groupedData).map(obj => {
    return {
      ...obj,
      FibreProductNames: [...new Set(obj.FibreProductNames)].join(', '),
      invoiceNumberOfFibreProduct: [...new Set(obj.invoiceNumberOfFibreProduct)].join(', ')
    };
  });

  return finalResult


};
const checkProductLotsDuplicateServices = async (value) => {
  const data = await shipmentDAO.checkProductLotsDuplicate(value);

  if (data > 0) {
    return 1;
  } else {
    return 0;
  }
};

const updateShipmentDocumentServices = async (value) => {
  const action = value.action;

  if (action == SHIPMENTS.DELETE_DOC) {
    await shipmentDAO.deleteShipmentDocument(value);

    return true;
  }

  if (action == SHIPMENTS.DELETE_LINK_DOC) {
    await shipmentDAO.deleteLinkedDocument(value);

    return true;
  }

  if (action == SHIPMENTS.APPROVE) {
    await shipmentDAO.approveShipmentDoc(value);

    return true;
  }
};

const validateProductByProductname = async (value) => {
  // console.log("jump", value);
  // const vCompanyType = await shipmentDAO.getVCompanyType(value);

  // const productTypeId = await shipmentDAO.getProductTypeId(value);

  // const vProductTypeId = await shipmentDAO.getVproductTypeId({
  //   companyKeyId: value.companyKeyId,
  //   productTypeId: productTypeId,
  // });

  // if (vProductTypeId > 0) {
  //   if (vCompanyType != "BR") {
  //     value.companyKeyId = null;
  //   }

  const checkExist = await shipmentDAO.getProductCountByProductName({
    // vProductTypeId: vProductTypeId,
    //companyKeyId: value.companyKeyId,
    productName: value.productName,
  });
  console.log('productCheck', checkExist)
  if (checkExist > 0) {
    const productDetails = await shipmentDAO.getProductIdByProductName({
      // vProductTypeId: vProductTypeId,
      // companyKeyId: value.companyKeyId,
      productName: value.productName,
    });
    console.log('productCheck', productDetails)
    return [productDetails.product_id, productDetails.product_uom, productDetails.product_type_id, productDetails.product_count];
  } else {
    return [0, 0, 0, 0];
  }

};

const uploadProductServices = async (value, companyId, userId) => {
  await sequelize.query(`BEGIN`);
  const errors = [];
  const checkExists = value.productEntities.length;
  const data1 = value.productEntities;
  console.log('yaha', checkExists)
  if (checkExists < 1) {
    var err_message = "Please fill all required fields";
    err_message = { err_message };
    errors.push(err_message);
  }

  console.log("length", data1);

  if (checkExists > 0) {
    for (let i = 0; i < checkExists; i++) {
      const rowcount = i + 2;

      const getProductCategoryTypeId =
        await shipmentDAO.getProductCategoryTypeId({
          productType: data1[i].product_type,
        });

      if (getProductCategoryTypeId > 0) {
        const productExist = await shipmentDAO.checkProductExists({
          productName: data1[i].product_name,
        });

        const uomCheck = await shipmentDAO.getProductUom({
          uom: data1[i].product_unit,
          productTypeId: getProductCategoryTypeId
        });

        if (uomCheck < 1) {
          const err_message =
            "Row no # " +
            rowcount +
            " Product Unit #" + data1[i].product_unit + " is not correct with product type #" + data1[i].product_type;
          // console.log('buyer1 ', err_message)

          errors.push({ err_message });
        }

        if (data1[i]?.product_classification === "Flatknit" && getProductCategoryTypeId !== 5) {
          const err_message =
            "Row no # " +
            rowcount +
            " Product Classification #" + data1[i].product_classification + " is not correct with product type #" + data1[i].product_type + "Only Grament products can be classified as flatknit.";
            errors.push({ err_message });
        }

        // VALIDATING COUNT VALUE: FOR GARMENT PRODUCTS IT MUST BE NA.
        if (data1[i]?.product_count_value != "NA" && getProductCategoryTypeId === 5) {
          const err_message =
            "Row no # " +
            rowcount +
            " Count Value #" + data1[i].product_count_value + " is not correct with product type #" + data1[i].product_type + "Count value for Grament products must be NA.";
            errors.push({ err_message });
        }

        const checkFibreName =
          await shipmentDAO.checkFibreNameExists({ birlaFibreName: data1[i].product_birla_fibre_name });

        if (checkFibreName < 1) {
          const err_message =
            "Row no # " +
            rowcount +
            " Birla Fibre Name #" + data1[i].product_birla_fibre_name + " not Exists";
          // console.log('buyer1 ', err_message)

          errors.push({ err_message });
        }

        const checkExist6 =
          await value.checkProductDublicate(
            data1[i].product_name
          );

        if (checkExist6.length > 1) {
          const err_message =
            "Row no # " +
            rowcount +
            " Duplicate Product #" + data1[i].product_name + " in Sheet";
          // console.log('buyer1 ', err_message)

          errors.push({ err_message });
        }

        if (productExist > 0) {
          const err_message =
            "Row no # " +
            rowcount +
            " Product already exists with product name #" +
            data1[i].product_name;
          // console.log('buyer1 ', err_message)

          errors.push({ err_message });
        } else {
          await shipmentDAO.insertProduct({
            productName: data1[i].product_name,
            product_description: data1[i].product_description,
            product_categorytype_id: getProductCategoryTypeId,
            product_uom: data1[i].product_unit,
            product_classification: data1[i].product_classification,
            count_value: data1[i].product_count_value,
            blend_percentage: data1[i].blend_percentage,
            birla_fibre_name: data1[i].product_birla_fibre_name,
            userId: userId,
          });
        }
      } else {
        const err_message =
          "Row no # " +
          rowcount +
          " " +
          data1[i].product_type +
          " is not valid. Please choose a valid Product Type";
        // console.log('buyer1 ', err_message)

        errors.push({ err_message });
      }
    }
  }

  if (errors.length == 0) {
    await sequelize.query(`COMMIT`);
    return true;
  } else {
    await sequelize.query(`ROLLBACK`);
    //  console.log('Found errors')
    // console.log('Errors',errors)
    //throw new APIError(httpStatus.CONFLICT, errors);
    return { status: false, errors: errors };
  }
};

// New code for Shipment CSV

const calculateMinMaxQty = async (value) => {
  console.log('value', value)
  // Shivani Logic started
  const processLoss = await processLossDAO.getDefinedProcessLoss();
  let processLossWoven = {};
  processLoss.map((item) => {
    processLossWoven[item["process_name"]] = parseFloat(
      item["process_loss"]
    );
  });
  console.log("processLossWoven", processLossWoven);

  const products =
    await shipmentDAO.getProductAndLotsDataGroupByConsumedLotProductId(value.shipmentId);
  //console.log('productsCheck', products)
  let errors = []
  // errorCount = 0;
  products.map((product) => {
    product.mpg = value.mpg;
    product.fabric_gsm = value.gsm;
    product.fabric_width = value.fabric_width;
    product.shipped_qty_val = value.productQty;
    product.blendPercentageCsv = value.blendPercentage
    product.consumed_blend_percentage = value.consumedBlendPercentage
    const [minQty, maxQty] = validateProductStockLotCsv(
      product,
      processLossWoven
    );
    console.log('minQty', minQty)
    // if (
    //   product.total_consumed_qty < minQty ||
    //   product.total_consumed_qty > maxQty
    // ) {

    if (
      value.consumeProductQty < minQty ||
      value.consumeProductQty > maxQty
    ) {

      //error[product["shipment_product_id"]] = [minQty, maxQty];
      errors = [minQty, maxQty];


      // errors.push(error);
      // errorCount++;
    }
  });


  return errors;



}


const checkStockAddedCorrectly = async (value) => {
  console.log('newlogic', value)
  // get Product Count
  const productDetails = await shipmentDAO.getProductCount({ productId: value.productId });

  const countValue = productDetails[0].count_value

  //const productUnit = productDetails[0].product_uom

  let minBlend = value.blendPercentage - 2;
  let maxBlend = value.blendPercentage + 2;

  if (value.blendPercentage == 100) {
    minBlend = 100
    maxBlend = 100
  }

  if (value.companyTypeId == 3 || value.companyTypeId == 2) {
    var consumeProductCount = await shipmentDAO.getStockLotsByProductIdGFMFFM({
      companyKeyId: value.companyKeyId,
      productId: value.consumeProductId,
      companyId: value.companyId,
      minBlend: minBlend,
      maxBlend: maxBlend,
      countValue: value.countValue
    });

    var consumeBlendCount = await shipmentDAO.getStockLotsByProductIdBlendGFM({
      companyKeyId: value.companyKeyId,
      productId: value.consumeProductId,
      companyId: value.companyId,
      minBlend: minBlend,
      maxBlend: maxBlend,

    });

  } else {

    var consumeProductCount = await shipmentDAO.getStockLotsByProductId({
      companyKeyId: value.companyKeyId,
      productId: value.consumeProductId,
      companyId: value.companyId,
      minBlend: minBlend,
      maxBlend: maxBlend,
      countValue: value.countValue
    });

    var consumeBlendCount = await shipmentDAO.getStockLotsByProductIdBlend({
      companyKeyId: value.companyKeyId,
      productId: value.consumeProductId,
      companyId: value.companyId,
      minBlend: minBlend,
      maxBlend: maxBlend,

    });



  }

  //spinner and GM count product not applicable - discussed with PM/IK/ST

  if (value.companyTypeId == 5 || value.companyTypeId == 2) {
    consumeProductCount[0].count = 1
  }
  //console.log('consumeProductCount', consumeProductCount[0].count)

  return [consumeProductCount[0].count, consumeBlendCount[0].count]


}


// add to check invoice_number wheatee the selected process is permissable on ship products or not
const processSelectionProduct = async (value) => {
  let processType
  let result = 0

  if (value.process_selection == 'Garment maker' && value.productTypeId == 5) {
    processType = "GM"
    result = 1
  }
  if (value.process_selection == 'Finished fabric manufacturing' && value.productTypeId >= 4) {
    processType = "GM,FFM"
    result = 1
  }
  if (value.process_selection == 'Greige fabric manufacturing' && value.productTypeId >= 3) {
    processType = "GM,FFM,GFM"
    result = 1
  }
  if (value.process_selection == 'Spinning' && value.productTypeId >= 2) {
    processType = "GM,FFM,GFM,SPG"
    result = 1
  }

  return result

}

const processSelectionConsumeProduct = async (value) => {
  console.log('consumedProcess', value)
  let processType
  let result = 0
  if (value.process_selection == 'Garment maker' && value.consumeProductTypeId == 4) {
    processType = "GM"
    result = 1
  }
  if (value.process_selection == 'Finished fabric manufacturing' && value.consumeProductTypeId >= 3 && value.consumeProductTypeId < value.productTypeId) {
    processType = "GM,FFM"
    result = 1
    console.log('precessHere')
  }
  if (value.process_selection == 'Greige fabric manufacturing' && value.consumeProductTypeId >= 2 && value.consumeProductTypeId < value.productTypeId) {
    processType = "GM,FFM,GFM"
    result = 1
  }
  if (value.process_selection == 'Spinning' && value.productTypeId >= 1 && value.consumeProductTypeId < value.productTypeId) {
    processType = "GM,FFM,GFM,SPG"
    result = 1
  }

  return result

}

// SERVICE TO UPLOAD, NOT IN USE
// TODO: TO BE REMOVED LATER.
const uploadShipmentServices = async (value, companyId, companyTypeId, userId) => {
  console.log("uploadShipmentServices starts here...................", value)

  await sequelize.query(`BEGIN`);
  const errors = [];

  const checkExists = value.shipmentEntities.length;
  const data1 = value.shipmentEntities;

  if (checkExists < 1) {
    var err_message = "Please fill all required fields";
    err_message = { err_message };
    errors.push(err_message);
  }

  console.log("data1 contains", data1);

  if (checkExists > 0) {
    for (let i = 0; i < checkExists; i++) {
      const rowcount = i + 2;
      let mpg = data1[i]?.mpg;
      let glm = data1[i]?.glm;
      let gsm = data1[i]?.gsm;
      let fabric_width = data1[i]?.fabric_width;
      let epi = data1[i]?.epi;
      let ppi = data1[i]?.ppi;

      const buyerCompanyId = await shipmentDAO.getBuyerCompanyId({
        buyerName: data1[i].buyer_name,
      });
      console.log('buyerCompanyId', buyerCompanyId)

      if (companyTypeId == 1) {
        data1[i].blend_percentage = 100
      }

      // IF CPMPANY MENTIONED IN BUYER NAME IS NOT PRESENT ON THE PLATFORM
      if (buyerCompanyId < 1) {
        const err_message =
          "Row no # " +
          rowcount +
          " Company does not exists for invoice number # " +
          data1[i].invoice_number;
        // console.log('buyer1 ', err_message)

        errors.push({ err_message });
      }



      // console.log('intersectProducts',intersectProducts)

      /*  if (data1[i].product_unit == null || data1[i].product_unit == "") {
          const err_message =
            "Row no # " +
            rowcount +
            " Product unit is mandatory field.Not exists for invoice order # " +
            data1[i].invoice_number;
  
          errors.push({ err_message });
        } */

      const data6 = await sequelize.query(
        `select fn_is_selected_buyer_company_valid('${companyId}', '${buyerCompanyId}') as result`
      );

      const b_result = data6[0][0].result;

      console.log('buyerCheck', b_result)
      // IF CPMPANY MENTIONED IN BUYER NAME IS PRESENT ON THE PLATFORM BUT NOT A VALID BUYER FOR THE SELLER.
      if (b_result == 0) {
        const err_message =
          "Row no # " +
          rowcount +
          " Please note: " + data1[i].buyer_name + "  does not exists in Buyer list. Please check and retry.  # " +
          data1[i].invoice_number;


        errors.push({ err_message });
      }

      /* const data7 = await sequelize.query(
         `select validate_date('${data1[i].invoice_date}') as result`
       );
 
       const orderdate = data7[0][0].result;
 
       if (orderdate == 0) {
         const err_message =
           "Row no # " +
           rowcount +
           " Incorrect Date Format other than DD-MM-YYYY for purchase order " +
           data1[i].invoice_number;
 
         errors.push({ err_message });
       } */

      var linkedForestId = 0;

      if (companyTypeId == 10) {
        const linkedForestId = await shipmentDAO.getLinkForestId({
          linkedForest: data1[i].linked_forest,
        });

        if (linkedForestId == null || linkedForestId == 0) {
          const err_message =
            "Row no # " +
            rowcount +
            " Forest does not exists for invoice order # " +
            data1[i].invoice_number;

          errors.push({ err_message });
        }
      } else {
        const linkedForestId = 0;
      }

      const checkExist3 = await shipmentDAO.getShipmentCountIsAdded({
        invoiceNumber: data1[i].invoice_number,
        userId: userId,
      });

      if (checkExist3 > 0) {
        const err_message =
          "Row no # " +
          rowcount +
          " Invoice number already exists # " +
          data1[i].invoice_number;

        errors.push({ err_message });

        var isAdd = 1;
      }

      //tlll tested here

      const checkWithSameProduct =
        await value.checkSameProduct(
          data1[i].invoice_number, data1[i].buyer_name, data1[i].product
        );
      if (checkWithSameProduct.length > 1 && companyTypeId !== 1) {

        const checkWithBlend = await value.getProductWithBlend(data1[i].invoice_number, data1[i].buyer_name, data1[i].product, data1[i].blend_percentage);
        console.log('checkWithBlend', checkWithBlend)
        if (checkWithSameProduct.length != checkWithBlend.length) {
          const err_message =
            "Row no # " + rowcount + " Same Products and Same Invoice no. should be Same with blend consumed_blend_percentage  ";
          errors.push({ err_message });
        }

      }

      console.log('checkWithBlend checkWithSameProduct', checkWithSameProduct)


      var shipmentId = await getShipmentIdByInvoiceNumberCsvServices({
        invoiceNumber: data1[i].invoice_number,
        companyKeyId: companyId,
      });

      // console.log("shipmentId1", shipmentId);
      if (shipmentId == 0) {
        const isDuplicate = await shipmentDAO.checkDuplicateInvoiceShipment({
          invoice_number: data1[i].invoice_number,
          seller_company_key_id: companyId,
        });

        if (isDuplicate[0].count > 0) {
          const err_message =
            "Row no # " + rowcount + " Invoice Already Exists # ";
          errors.push({ err_message });
          //throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.invoiceExist);
        }

        shipmentId = await createShipmentCsv({
          invoice_number: data1[i].invoice_number,
          seller_company_key_id: companyId,
          invoice_date: data1[i].invoice_date,
          shipment_transport_mode: data1[i].transport_mode,
          shipment_description: data1[i].shipment_description,
          buyer_company_key_id: buyerCompanyId,
          linked_forest_key_id: linkedForestId,
          created_by: userId,
        });
      }
      console.log("shipANIL22", shipmentId);

      if (shipmentId > 0) {
        const productVal = await validateProductByProductname({
          companyKeyId: companyId,
          productName: data1[i].product,
        });
        console.log("productVal", productVal);
        const productId = productVal[0]
        const productUom = productVal[1]
        const productTypeId = productVal[2]
        const countValue = productVal[3]
        const productClassification = productVal[4]

        // TO CHECK WHETHER THE SHIPPED PRODUCT IS PERMISSIBLE PRODUCT AS PER SELECTED BUYER AND SELLER COMBINATION OR NOT
        let intersectProducts = []
        if (productId > 0) {
          intersectProducts = await shipmentDAO.getShipmentProductsForCsv({
            sellerCompanyKeyId: companyId, buyerCompanyKeyId: buyerCompanyId, productId: productId
          });
        }

        if (data1[i].buyer_order_number != "" && data1[i].buyer_order_number != null) {
          // console.log('wehere1',autoOrderNumber)
          const linkOrderId1 = await shipmentDAO.getLinkOrderId({
            buyerOrderNumber: data1[i].buyer_order_number,
            companyKeyId: companyId,
          });

          const checkLinkedProduct = await shipmentDAO.checkLinkedProduct({
            orderId: linkOrderId1,
            productId: productId,
          });

          if (checkLinkedProduct < 1) {
            const err_message =
              "Row no # " +
              rowcount +
              " Selected Shipped product(s) do not belonged to the linked PO. Pls check and retry ";
            errors.push({ err_message });
          }
        }

        if (productId > 0) {
          if (intersectProducts?.length == 0) {
            const err_message =
              "Row no # " +
              rowcount +
              " Product Name # " + data1[i].product_name + " is not permissible product to be shipped to buyer " + data1[i].buyer_name;
            errors.push({ err_message });
          }
          else {
            var shipmentProductId = await getShipmentProductIdCsvServices({
              shipmentId: shipmentId,
              productId: productId,
              productQty: data1[i].product_quantity,
            });
            value.shipmentId = shipmentId;
            value.productId = productId;
            // const shipmentProductId = 0

            // WHEN DOES BELOW ERROR OCCURS?
            if (shipmentProductId == 0) {
              const addShipmentProduct =
                await shipmentDAO.getShipmentProductIdByProduct(value);
              if (addShipmentProduct.length != 0) {
                const err_message =
                  "Row no # " + rowcount + " Product Already Exists # ";
                errors.push({ err_message });
                // throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.productExist);
              } else {
                //console.log("here07", shipmentProductId);

                shipmentProductId = await addShipmentProductCsv({
                  shipmentId: shipmentId,
                  shipmentProductLotNo: data1[i].product_lot_number,
                  seller_company_key_id: companyId,
                  blendPercentage: data1[i].blend_percentage,
                  productId: productId,
                  productDescription: data1[i].product_description,
                  productQty: data1[i].product_quantity,
                  // productQty: data1[i].product_quantity,
                  productUom: productUom,
                  userId: userId,
                });
                //  console.log("here1234", shipmentProductId);
              }
            }

            if (shipmentProductId > 0) {
              const checkExist4 = value.getByInvoiceNumber(
                data1[i].invoice_number
              );

              // console.log("testHere", checkExist4.length);

              if (checkExist4.length > 1) {
                if (
                  data1[i].buyer_order_number != "" && data1[i].buyer_order_number != null
                ) {
                  const checkExist5 =
                    await value.getByInvoiceNumberByBuyerOrderNumber(
                      data1[i].buyer_order_number
                    );

                  if (checkExist4.length != checkExist5.length) {
                    const err_message =
                      "Row no # " +
                      rowcount +
                      " Duplicate invoice number # " +
                      data1[i].invoice_number;
                    errors.push({ err_message });


                  }
                }
              }



              // const checkExist6 =
              //   await value.getByInvoiceNumberWithBuyerOrderNull(
              //     data1[i].invoice_number
              //   );

              // if (checkExist6.length > 1) {
              //   if (data1[i].buyer_order_number == "") {
              //     const checkExist7 = await value.getBuyerOrderNull(
              //       data1[i].buyer_order_number
              //     );

              //     if (checkExist6.length != checkExist7.length) {
              //       const err_message =
              //         "Row no # " +
              //         rowcount +
              //         " Only one PO can be linked against an invoice number. Please check and update # " +
              //         data1[i].invoice_number;
              //       errors.push({ err_message });

              //     }
              //   }
              // }

              var supplierCompanyId = 0;

              if (
                data1[i].supplier_name != null &&
                data1[i].supplier_name != ""
              ) {
                supplierCompanyId = await shipmentDAO.getSupplierCompanyId({
                  suppliername: data1[i].supplier_name,
                });

                if (companyTypeId != 1) {

                  if (supplierCompanyId == 0) {
                    var err_message =
                      "Row no # " +
                      rowcount +
                      " Supplier name does not exists for received invoice order # " +
                      data1[i].received_invoice_number;
                    errors.push({ err_message });
                    //const errorInsert = await errorInsertService(err_message, error_id, user_id);
                  }
                }

              }

              if (data1[i].received_invoice_number != "" && data1[i].received_invoice_number != null) {

                const receivedShipmentId =
                  await shipmentDAO.getReceivedShipmentId({
                    suppliercompanyid: supplierCompanyId,
                    receivedinvoicenumber: data1[i].received_invoice_number,
                  });

                if (receivedShipmentId > 0) {
                  const consumePro = await validateProductByProductname({
                    companyKeyId: supplierCompanyId,
                    productName: data1[i].consumed_product,
                  });

                  const consumeProductId = consumePro[0]
                  let consumeProductUnit = consumePro[1]
                  const consumeProductTypeId = consumePro[2]
                  const consumeProductCountValue = consumePro[3]
                  const consumeProductClassification = consumePro[4]

                  // }
                  // }
                  //console.log('companyTypeId',companyTypeId)

                  /*  HERE WE NEED TO ADD LOGIC */

                  //console.log('WeChecked', consumeProductTypeId)
                  //console.log('WeChecked1', data1[i].process_selection)

                  if (companyTypeId == 5) {
                    consumeProductUnit = 'Meters'
                    mpg = data1[i].mpg
                    glm = data1[i].glm

                    if ((data1[i].process_selection !== 'Garment maker') && (data1[i].process_selection !== 'Finished fabric manufacturing')) {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Process Selection should be Garment maker or  Finished fabric manufacturing for Company #Garment Manufacture";
                      errors.push({ err_message });
                    } else {
                      const processSelection = await processSelectionProduct({ process_selection: data1[i].process_selection, productTypeId: productTypeId })

                      if (processSelection == 0) {

                        const err_message =
                          "Row no # " +
                          rowcount +
                          "Please select correct process for Product";
                        errors.push({ err_message });

                      }
                    }

                  }

                  if (companyTypeId == 9) {

                    mpg = data1[i].mpg
                    glm = data1[i].glm
                    ppi = data1[i].ppi
                    epi = data1[i].epi
                    fabric_width = data1[i].fabric_width
                    gsm = data1[i].fabric_gsm



                    const processSelection = await processSelectionProduct({ process_selection: data1[i].process_selection, productTypeId: productTypeId })

                    if (processSelection == 0) {

                      const err_message =
                        "Row no # " +
                        rowcount +
                        "Please select correct process";
                      errors.push({ err_message });

                    }


                  }

                  if (companyTypeId == 4) {
                    ppi = data1[i].ppi
                    epi = data1[i].epi
                    fabric_width = data1[i].fabric_width
                    gsm = data1[i].fabric_gsm
                    consumeProductUnit = 'Meters'
                  }
                  if (companyTypeId == 3) {
                    ppi = data1[i].ppi
                    epi = data1[i].epi
                    fabric_width = data1[i].fabric_width
                    gsm = data1[i].fabric_gsm
                    consumeProductUnit = 'Kg'
                  }


                  if (consumeProductId > 0) {

                    if (companyTypeId == 5) {

                      if (data1[i].process_selection !== 'Garment maker' && data1[i].process_selection !== 'Finished fabric manufacturing') {
                        const err_message =
                          "Row no # " +
                          rowcount +
                          " Process Selection should be Garment maker or  Finished fabric manufacturing for Company #Garment Manufacture";
                        errors.push({ err_message });
                      } else {
                        const processSelection = await processSelectionConsumeProduct({ process_selection: data1[i].process_selection, consumeProductTypeId: consumeProductTypeId, productTypeId: productTypeId })

                        if (processSelection == 0) {

                          const err_message =
                            "Row no # " +
                            rowcount +
                            " Please select correct process for Consume Product";
                          errors.push({ err_message });

                        }
                      }

                    }

                    if (companyTypeId == 9) {


                      const processSelection = await processSelectionConsumeProduct({ process_selection: data1[i].process_selection, productTypeId: productTypeId })

                      if (processSelection == 0) {

                        const err_message =
                          "Row no # " +
                          rowcount +
                          "Please select correct process";
                        errors.push({ err_message });

                      }


                    }

                    // const countValue = await shipmentDAO.getProductCount({
                    //   receivedShipmentId: receivedShipmentId,
                    //   consumeProductId: consumeProductId,
                    //   companyKeyId: companyId,
                    // });

                    //FOr Treader and buying house




                    // Check stock product with blend and product count

                    if ((companyTypeId != 1) && (companyTypeId != 7) && (companyTypeId != 8)) {// TODO: TO ADD CONDITION BASIS PRODUCT_TYPE_ID INSTEAD OF companyTypeId TO HANDLE IP CASS AS WELL.

                      const checkStockProduct = await checkStockAddedCorrectly({
                        companyKeyId: companyId,//supplierCompanyId,
                        consumeProductId: consumeProductId,
                        productId: productId,
                        companyId: companyId,
                        blendPercentage: data1[i].blend_percentage,
                        countValue: countValue,
                        companyTypeId: companyTypeId
                      });

                      if (checkStockProduct[0] == 0) {
                        const err_message =
                          "Row no # " +
                          rowcount +
                          " Stock lot's count doesn't match with product's count. Please ensure that count value of stock is same as count value of product. # " + data1[i].consumed_product
                        errors.push({ err_message });
                      }

                      if (checkStockProduct[1] == 0) {

                        if (companyTypeId == 3) {  // TODO: TO ADD CONDITION BASIS PRODUCT_TYPE_ID INSTEAD OF companyTypeId TO HANDLE IP CASS AS WELL.
                          const err_message =
                            "Row no # " +
                            rowcount +
                            " Blend mismatch : Please ensure that blend % of attached stock lot must be either within (+ -) 2% of the product's blend % or exactly 100%"
                          errors.push({ err_message });
                        } else {

                          const err_message =
                            "Row no # " +
                            rowcount +
                            " Blend mismatch : Please ensure that blend % of attached stock lot must be  within (+ -) 2% of the product's blend %"
                          errors.push({ err_message });
                        }

                      }

                    }


                    // end logic here


                    const stockLotId = await shipmentDAO.getStockLotId({
                      receivedShipmentId: receivedShipmentId,
                      consumeProductId: consumeProductId,
                      companyKeyId: companyId,
                    });

                    // console.log('stockLotId', stockLotId.length)
                    // console.log('stockLotId1', stockLotId[0].length)

                    if (stockLotId.length < 1) {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " consume product # " +
                        data1[i].consumed_product + " not found in #" + data1[i].received_invoice_number;
                      errors.push({ err_message });
                    }



                    if (stockLotId.length > 0) {
                      //  console.log("hr2", data1[i].consumed_quantity);

                      const res5 = await sequelize.query(
                        `SELECT MAX(shipment_product_lot_id) as shipment_product_lot_id from shipment_product_lots`
                      );

                      const shipmentProductLotId =
                        res5[0][0].shipment_product_lot_id + 1;

                      const shipmentProductlotId =
                        await addShipmentProductLotsCsvServices({
                          shipmentProductLotId: shipmentProductLotId,
                          shipmentProductId: shipmentProductId,
                          companyKeyId: companyId,
                          stockLotId: stockLotId[0].stock_lot_id,
                          consumeProductQty: data1[i].consumed_quantity,
                          userId: userId,
                        });

                      if (companyTypeId == 7 || companyTypeId == 8) {

                        if (data1[i].blend_percentage != stockLotId[0].blend_percentage || data1[i].consumed_quantity != data1[i].product_quantity || data1[i].consumed_product != data1[i].product) {

                          const err_message =
                            "Row no # " +
                            rowcount +
                            " Consumed product name, Consumed Quantity and blend% must be the same as of Shipped product name, Shipped Quantity and Shipped blend % respectively";
                          errors.push({ err_message });

                        }


                      }




                      //if( companyTypeId != 7 || companyTypeId != 8){

                      const checkStockProduct = await calculateMinMaxQty({
                        companyKeyId: companyId,//supplierCompanyId,
                        shipmentId: shipmentId,
                        companyId: companyId,
                        mpg: mpg,
                        glm: glm,
                        ppi: ppi,
                        epi: epi,
                        fabric_width: fabric_width,
                        gsm: gsm,
                        blendPercentage: data1[i].blend_percentage,
                        consumeProductQty: data1[i].consumed_quantity,
                        productQty: data1[i].product_quantity,
                        consumedBlendPercentage: stockLotId[0].blend_percentage,
                      });

                      //console.log('MinMax', checkStockProduct.length)
                      // console.log('MinMax2', checkStockProduct)

                      if (checkStockProduct.length > 0) {
                        const err_message =
                          "Row no # " +
                          rowcount +
                          " Consumed Quantity must be between # " + checkStockProduct[0].toFixed(2) + " " + consumeProductUnit + " and # " + checkStockProduct[1].toFixed(2) + " " + consumeProductUnit;
                        errors.push({ err_message });
                      }
                      // }


                      if (shipmentProductlotId == -1) {
                        const err_message =
                          "Row no # " +
                          rowcount +
                          " Insufficient stock for consume product # " +
                          data1[i].consumed_product;
                        errors.push({ err_message });
                      }

                      await placeShipmentCsvServices({
                        shipmentId: shipmentId,
                        userId: userId,
                      });

                      //  CALL usp_add_shipment_product_lots_csv(shipment_product_id, companykey_id, stock_lotid, consumedquantity, user_id, is_add,shipment_productlot_id);

                      if (shipmentProductlotId == 0) {
                        const err_message =
                          "Row no # " +
                          rowcount +
                          " Found issue in addition of consume product # " +
                          data1[i].consumed_product;
                        errors.push({ err_message });
                        ////const errorInsert = await errorInsertService(err_message, error_id, user_id);
                      }
                    }
                  } else {
                    if (data1[i].consumed_product != "") {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Selected product(s) do not belonged to the Supplier Invoice Number. Pls check and retry product # " +
                        data1[i].consumed_product;
                      errors.push({ err_message });
                      //const errorInsert = await errorInsertService(err_message, error_id, user_id);
                    } else {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Consume product cannot be blank";
                      errors.push({ err_message });
                      //const errorInsert = await errorInsertService(err_message, error_id, user_id);
                    }
                  }
                } else {
                  const err_message =
                    "Row no # " +
                    rowcount +
                    " Supplier Invoice Number #" +
                    data1[i].received_invoice_number +
                    " does not belongs to Supplier Name # " +
                    data1[i].supplier_name;
                  errors.push({ err_message });
                  //const errorInsert = await errorInsertService(err_message, error_id, user_id);
                }
              }

              if (data1[i].buyer_order_number != "" && data1[i].buyer_order_number != null) {
                // console.log('wehere1',autoOrderNumber)
                const linkOrderId = await shipmentDAO.getLinkOrderId({
                  buyerOrderNumber: data1[i].buyer_order_number,
                  companyKeyId: companyId,
                });

                if (linkOrderId > 0) {
                  await linkShipment({
                    shipment_id: shipmentId,
                    shipmentId: shipmentId,
                    order_id: linkOrderId,
                    orderId: linkOrderId,
                    created_by: userId,
                    userId: userId,
                  });

                  // CALL `usp_link_shipment` (shipmentid ,linkedorder_id , user_id, b_result );
                } else {
                  const err_message =
                    "Row no # " +
                    rowcount +
                    " Buyer Order Number #" +
                    data1[i].buyer_order_number +
                    " does not exist";
                  errors.push({ err_message });
                }
              } else {

                if (buyerCompanyId > 0) {
                  const autoOrderNumber = await generateOrderCsv(
                    shipmentId,
                    data1[i].buyer_order_number,
                    userId
                  );

                  if (autoOrderNumber == 0) {
                    const err_message =
                      "Row no # " +
                      rowcount +
                      " Error occured in generating auto-order for shipment linking";
                    errors.push({ err_message });
                    //const errorInsert = await errorInsertService(err_message, error_id, user_id);
                  }
                }

                //console.log('wehere',autoOrderNumber)



              }
            } else {
              const err_message =
                "Row no # " + rowcount + " Product does not exists please select vaild product";
              errors.push({ err_message });
              //const errorInsert = await errorInsertService(err_message, error_id, user_id);
            }
          }
        } else {
          const err_message =
            "Row no # " + rowcount + " Product does not exists please select vaild product";
          errors.push({ err_message });
          //const errorInsert = await errorInsertService(err_message, error_id, user_id);
        }
      } else {
        const err_message =
          "Row no # " + rowcount + " Found issue in creating Shipment";
        errors.push({ err_message });
        //const errorInsert = await errorInsertService(err_message, error_id, user_id);
      }

      if (companyTypeId == 1) {
        await placeShipmentCsvServices({
          shipmentId: shipmentId,
          userId: userId,
        });
      }
    }

  }

  if (errors.length == 0) {
    await orderDAO.updateIsCsv();
    await sequelize.query(`COMMIT`);
    return true;
  } else {
    await sequelize.query(`ROLLBACK`);
    //  console.log('Found errors')
    // console.log('Errors',errors)
    //throw new APIError(httpStatus.CONFLICT, errors);
    return { status: false, errors: errors };
  }
};

const addShipmentProductCsv = async (value) => {
  await shipmentDAO.insertIntoShipmentProductShipmentCsv(value);

  const res = await sequelize.query(
    `SELECT MAX(shipment_product_id) as id from shipment_product`
  );

  const shipmentId = res[0][0].id;

  return shipmentId;
};

const createShipmentCsv = async (value, t) => {
  let shipment_id1 = "";
  // console.log("inside createShipmentCsv value", value)
  const checkExist = await shipmentDAO.checkExistCompanyRolesMapping(value);
  // console.log("checkExist checkExist v v", checkExist)
  if (checkExist[0].count == 0) {
    value.linked_forest_key_id = null;
  }
  if (value.linked_forest_key_id == 0) {
    value.linked_forest_key_id = null;
  }
  if (value.buyerCompanyBuId == 0) {
    value.buyerCompanyBuId = null;
  }
  if (value.sellerCompanyBuId == 0) {
    value.sellerCompanyBuId = null;
  }
  shipment_id1 = await shipmentDAO.getNextIdToInsertShipmentIdCsv(value, t);
  // console.log("shipment_id", shipment_id1)
  value.shipment_id = shipment_id1;
  console.log("shipment_id values appended", value);
  await shipmentDAO.insertIntoShipmentCsv(value, t);

  return shipment_id1;
};

const updateReturnShipmentStockServices = async (value) => {
  // Created this procedure for partial acceptance where some shipment-products items are going to return back to supplier
  // then we need to add back raw material to supplier raw-stock so that
  // they can consume this returned stock to make another new shipment....

  const isShipmentReceived = await shipmentDAO.checkIsShipmentReceived(value);

  const shipmentOrderId = await shipmentDAO.getShipmentOrderId(value);

  // if shipment is received then we need to add consume stock back to supplier raw stock...
  if (isShipmentReceived == 1) {
    // add back consume stock back to supplier raw stock...
    const isUpdated = await shipmentDAO.updateStockReturn(value);

    if (isUpdated == 1) {
      const isUpdatedOrder = await shipmentDAO.updateOrderStatusReturn({
        shipmentOrderId: shipmentOrderId,
        userId: value.userId,
      });

      return isUpdatedOrder;
    }
  } else {
    return 1;
  }
};

const updateShipmentProductLotServices = async (value) => {
  const stockLotId = value.stockLotId;
  const consumeProductQty = value.consumeProductQty;
  const stockLotProduct = await shipmentDAO.getStockLotProductId({
    stockLotId,
  });
  const fibreProductNames = stockLotProduct.fibre_product_names;
  const fibreProductQtyPerUnit = stockLotProduct.fibre_product_qty_per_unit;
  const birlaFibreNames = stockLotProduct.birla_fibre_names;
  const birlaFibreQtyPerUnit = stockLotProduct.birla_fibre_qty_per_unit;
  let fibreProductQuantities = '', birlaFibreQuantities = '';
  if (fibreProductQtyPerUnit && fibreProductQtyPerUnit.trim() !== '') {
    fibreProductQuantities = fibreProductQtyPerUnit
      .split(',')
      .map(value => (parseFloat(value.trim()) * consumeProductQty).toString())
      .join(', ');
  }
  if (birlaFibreQtyPerUnit && birlaFibreQtyPerUnit.trim() !== '') {
    birlaFibreQuantities = birlaFibreQtyPerUnit
      .split(',')
      .map(value => (parseFloat(value.trim()) * consumeProductQty).toString())
      .join(', ');
  }
  value.fibreProductNames = fibreProductNames;
  value.fibreProductQuantities = fibreProductQuantities;
  value.birlaFibreNames = birlaFibreNames;
  value.birlaFibreQuantities = birlaFibreQuantities;
  const isUpdated = await shipmentDAO.updateShipmentProductLot(value);

  return isUpdated;
};

const getShipmentCertificateServices = async (value) => {
  const checkExist = await shipmentDAO.getCountShipmentCertificateByShipmentId(
    value
  );

  if (checkExist > 0) {
    const certificateNumber = await shipmentDAO.getCertificateNumber(value);

    return certificateNumber;
  } else {
    var min = Math.ceil(99999);
    var max = Math.floor(899999);
    const certificateNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    var shipmentId = value.shipmentId;

    const isInsert = await shipmentDAO.insertCertificateNumber({
      shipmentId: shipmentId,
      certificateNumber: certificateNumber,
    });

    if (isInsert == 1) {
      return certificateNumber;
    }
  }
};

const extVendorUpdateServices = async (value) => {
  const updatedDate = await shipmentDAO.getShipmentCreateDate({
    shipmentId: value.shipment_id,
  });

  var date = new Date(updatedDate);
  var modifiedDate = new Date(date.getTime() - 60 * 1000); // interval -1 MINUTE

  value.modifiedDate = modifiedDate;
  const isUpdated = await shipmentDAO.extVendorUpdate(value);

  return isUpdated;
};

const extVendorProductUpdateServices = async (value) => {
  const isUpdated = await shipmentDAO.extVendorProductUpdate(value);
  console.log("IS UPDATEDD", isUpdated);
  return 1;
};

const getExportDocumentShipmentIdServices = async (value) => {
  const isUpdated = await shipmentDAO.getExportDocumentShipmentId(value);

  return isUpdated;
};

const getShipmentDocumentServices = async (value) => {
  const result = await shipmentDAO.getShipmentDocument(value);
  return result;
};

const updateReversalReceRejShipmentServices = async (value) => {
  const stockLotId = await shipmentDAO.getStockLotIdByShipmentId(value);

  if (stockLotId != "") {
    const isUpdated = await shipmentDAO.updateShipmentRece(value);

    if (isUpdated == 1) {
      const isUpdatedStock = await shipmentDAO.updateStockLot({
        stockLotId: stockLotId,
        shipmentId: value.shipmentId,
      });

      if (isUpdatedStock == 1) {
        const isUpdatedReturnShipment = await updateReturnShipmentStockServices(
          value
        );

        if (isUpdatedReturnShipment == 1) {
          const isUpdatedReturnShipment = await rejectShipmentServices(value);

          if (isUpdatedReturnShipment == 1) {
            return 1;
          }
        }
      }
    }
  }
};

const getShipmentEmailUsersServices = async (value) => {
  const result = await shipmentDAO.getShipmentEmailUsers(value);

  return result;
};

const updateShipmentProductReceQtyServices = async (value) => {
  const result = await shipmentDAO.updateShipmentProductReceQty(value);

  return result;
};

const validateShipmentLotExistenceServices = async (value) => {
  const checkExist = await shipmentDAO.countShipmentProductLots(value);

  const countProductsLots = await shipmentDAO.countProductsLots(value);

  const countShipmentProducts = await shipmentDAO.countShipmentProducts(value);

  console.log("KHANS", checkExist, countProductsLots, countShipmentProducts);

  if (checkExist > 0) {
    if (countProductsLots >= countShipmentProducts) {
      return 1;
    } else {
      return -1;
    }
  } else {
    return 0;
  }
};

// SERVICE TO GET AUDIT TRAIL CHAIN
const getShipmentIdByAssetsIdServices = async (value) => {
  // if (process.env.CORS_DOMAIN == 'https://green-grass-0b66f3e00.5.azurestaticapps.net') {
  //   const result = await shipmentDAO.getShipmentIdByAssetsId(value);
  //   if (result.length > 0) {
  //     // if (result.length > 0) {
  //     const shipmentId = result[0].shipment_id;

  //     const shipmentTraceData = await getShipmentTraceForAssetIdService({ shipmentId: shipmentId });

  //     const shipmentMap = new Map();
  //     shipmentTraceData.map((shipment) => {
  //       const {
  //         shipment_id,
  //         asset_id,
  //         invoice_number,
  //         invoice_date,
  //         shipment_transport_mode,
  //         seller_company_key_id,
  //         seller_company_name,
  //         seller_company_type_name,
  //         buyer_company_key_id,
  //         buyer_company_name,
  //         buyer_company_type_name,
  //         seller_company_bu_id,
  //         seller_company_bu_name,
  //         buyer_company_bu_id,
  //         buyer_company_bu_name,
  //         shipment_date,
  //         received_date,
  //         order_id,
  //         order_number,
  //         order_created_date,
  //         product_id,
  //         product_name,
  //         product_description,
  //         product_qty,
  //         product_qty_received,
  //         product_uom,
  //         blend_percentage,
  //         consume_product_name,
  //         consume_product_qty,
  //         consume_product_uom,
  //         fibre_product_names,
  //         fibre_product_qty_per_unit,
  //         birla_fibre_names,
  //         birla_fibre_qty_per_unit,
  //         modified_date,
  //         owner,
  //         seller_lat,
  //         seller_lng,
  //         buyer_lat,
  //         buyer_lng,
  //         certificate,
  //         seller_state,
  //         seller_city,
  //         seller_country,
  //         buyer_state,
  //         buyer_city,
  //         buyer_country,
  //       } = shipment;
  //       if (shipmentMap.has(shipment_id)) {
  //         const existingProductIndex = shipmentMap.get(shipment_id).products.findIndex(p => p.product_id === product_id);
  //         if (existingProductIndex !== -1) {
  //           // Product exists, insert the consumed product details into the stocks array
  //           shipmentMap.get(shipment_id).products[existingProductIndex].stocks.push({
  //             consume_product_name,
  //             consume_product_qty,
  //             consume_product_uom,
  //           });
  //         } else {
  //           // Product does not exist, insert the product with lot details
  //           shipmentMap.get(shipment_id).products.push({
  //             product_id,
  //             product_name,
  //             product_description,
  //             product_qty,
  //             product_qty_received,
  //             product_uom,
  //             blend_percentage,
  //             fibre_product_names,
  //             fibre_product_qty_per_unit,
  //             birla_fibre_names,
  //             birla_fibre_qty_per_unit,
  //             stocks: [{
  //               consume_product_name,
  //               consume_product_qty,
  //               consume_product_uom,
  //             }]
  //           });
  //         }
  //       } else {
  //         shipmentMap.set(shipment_id, {
  //           shipment_id,
  //           asset_id,
  //           invoice_number,
  //           invoice_date,
  //           shipment_transport_mode,
  //           seller_company_key_id,
  //           seller_company_name,
  //           seller_company_type_name,
  //           buyer_company_key_id,
  //           buyer_company_name,
  //           buyer_company_type_name,
  //           seller_company_bu_id,
  //           seller_company_bu_name,
  //           buyer_company_bu_id,
  //           buyer_company_bu_name,
  //           shipment_date,
  //           received_date,
  //           order_id,
  //           order_number,
  //           order_created_date,
  //           modified_date,
  //           owner,
  //           seller_lat,
  //           seller_lng,
  //           buyer_lat,
  //           buyer_lng,
  //           certificate,
  //           seller_state,
  //           seller_city,
  //           seller_country,
  //           buyer_state,
  //           buyer_city,
  //           buyer_country,
  //           products: [{
  //             product_id,
  //             product_name,
  //             product_description,
  //             product_qty,
  //             product_qty_received,
  //             product_uom,
  //             blend_percentage,
  //             fibre_product_names,
  //             fibre_product_qty_per_unit,
  //             birla_fibre_names,
  //             birla_fibre_qty_per_unit,
  //             stocks: [{
  //               consume_product_name,
  //               consume_product_qty,
  //               consume_product_uom,
  //             }]
  //           }]
  //         });
  //       }
  //     })
  //     const shipments = Array.from(shipmentMap.values())
  //     return ['shipmentTrace', shipments]
  //   }
  // } else {
  try {
    // CHECK IF THE DATA EXISTS IS BLOCKCHAIN
    //  const blockResult = await AuditTrailDAO.getAllAuditTrailDataFromBlockchain(value.assetsId)
    //  console.log("BLOCK RESULT ---> ", blockResult)

    const result = await shipmentDAO.getShipmentIdByAssetsId(value);

    // CHECK IF THE SHIPMENT IDs ARE SAME IN BOTH CASE 
    // OPTIONAL
    if (result.length > 0) {
      // if (result.length > 0) {
      const shipmentId = result[0].shipment_id;

      const shipmentTraceData = await getShipmentTraceForAssetIdService({ shipmentId: shipmentId });

      let forests = [], pulps = [], birlaFibreProductNames = [];
      const shipmentMap = new Map();
      shipmentTraceData.map((shipment) => {
        const {
          shipment_id,
          asset_id,
          invoice_number,
          invoice_date,
          shipment_transport_mode,
          seller_company_key_id,
          seller_company_name,
          seller_company_type_name,
          buyer_company_key_id,
          buyer_company_name,
          buyer_company_type_name,
          seller_company_bu_id,
          seller_company_bu_name,
          buyer_company_bu_id,
          buyer_company_bu_name,
          shipment_date,
          is_received,
          received_date,
          order_id,
          order_number,
          order_created_date,
          product_id,
          product_name,
          product_description,
          product_qty,
          product_qty_received,
          product_uom,
          blend_percentage,
          consume_product_name,
          consume_product_qty,
          consume_product_uom,
          fibre_product_names,
          fibre_product_qty_per_unit,
          birla_fibre_names,
          birla_fibre_qty_per_unit,
          modified_date,
          owner,
          seller_lat,
          seller_lng,
          buyer_lat,
          buyer_lng,
          certificate,
          seller_state,
          seller_city,
          seller_country,
          buyer_state,
          buyer_city,
          buyer_country,
        } = shipment;
        if (shipmentMap.has(shipment_id)) {
          const existingProductIndex = shipmentMap.get(shipment_id).products.findIndex(p => p.product_id === product_id);
          if (existingProductIndex !== -1) {
            // Product exists, insert the consumed product details into the stocks array
            shipmentMap.get(shipment_id).products[existingProductIndex].stocks.push({
              consume_product_name,
              consume_product_qty,
              consume_product_uom,
            });
          } else {
            // Product does not exist, insert the product with lot details
            shipmentMap.get(shipment_id).products.push({
              product_id,
              product_name,
              product_description,
              product_qty,
              product_qty_received,
              product_uom,
              blend_percentage,
              fibre_product_names,
              fibre_product_qty_per_unit,
              birla_fibre_names,
              birla_fibre_qty_per_unit,
              stocks: [{
                consume_product_name,
                consume_product_qty,
                consume_product_uom,
              }]
            });
            // Insert the Birla Cellulose unit details with Product name in birlaFibreProductNames
          if (seller_company_type_name === 'Birla Cellulose') {
            birlaFibreProductNames[birlaFibreProductNames.length - 1].product.push(product_name)
          }
        }
        } else {
          shipmentMap.set(shipment_id, {
            shipment_id,
            asset_id,
            invoice_number,
            invoice_date,
            shipment_transport_mode,
            seller_company_key_id,
            seller_company_name,
            seller_company_type_name,
            buyer_company_key_id,
            buyer_company_name,
            buyer_company_type_name,
            seller_company_bu_id,
            seller_company_bu_name,
            buyer_company_bu_id,
            buyer_company_bu_name,
            shipment_date,
            is_received,
            received_date,
            order_id,
            order_number,
            order_created_date,
            modified_date,
            owner,
            seller_lat,
            seller_lng,
            buyer_lat,
            buyer_lng,
            certificate,
            seller_state,
            seller_city,
            seller_country,
            buyer_state,
            buyer_city,
            buyer_country,
            products: [{
              product_id,
              product_name,
              product_description,
              product_qty,
              product_qty_received,
              product_uom,
              blend_percentage,
              fibre_product_names,
              fibre_product_qty_per_unit,
              birla_fibre_names,
              birla_fibre_qty_per_unit,
              stocks: [{
                consume_product_name,
                consume_product_qty,
                consume_product_uom,
              }]
            }]
          });
          if (seller_company_type_name === 'Birla Cellulose') {
            birlaFibreProductNames.push({
              buyer_city: seller_city,
              buyer_state: seller_state,
              buyer_country: seller_country,
              buyer_lat: seller_lat,
              buyer_lng: seller_lng,
              buyer_company_key_id: seller_company_key_id,
              buyer_company_type_name: seller_company_type_name,
              buyer_company_name: seller_company_name,
              shipment_date,
              product: [product_name]
            });
          }
        }
      })
      // console.log("birlaFibreProductNames", birlaFibreProductNames);
      // console.log("shipmentMap", shipmentMap)

const shipments = Array.from(shipmentMap.values());

await Promise.all(
  birlaFibreProductNames.map(async (item) => {
    const shipmentDate = item.shipment_date;
    const birlaFibreIds = await shipmentDAO.getBirlaFibreIdsByProductNames(item.product);
    if(birlaFibreIds?.length > 0){
    const pulpDetails = await shipmentDAO.getPulpsByBirlaFibreIds(birlaFibreIds, shipmentDate); // To get all the Pulps mapped against the Birla Fibre Names present in the products.
    // Loop to append the pulp unit data
    pulpDetails.forEach(pulp => {
      pulps.push({
        buyer_city: item.buyer_city,
        buyer_state: item.buyer_state,
        buyer_country: item.buyer_country,
        buyer_lat: item.buyer_lat,
        buyer_lng: item.buyer_lng,
        buyer_company_type_name: item.buyer_company_type_name,
        buyer_company_key_id: item.buyer_company_key_id,
        buyer_company_name: item.buyer_company_name,
        shipment_date: item.shipment_date,
        seller_city: pulp.city,
        seller_state: pulp.state,
        seller_country: pulp.country,
        seller_lat: pulp.latitude,
        seller_lng: pulp.longitude,
        seller_company_name: pulp.pulp_name,
        seller_company_key_id: pulp.pulp_id,
        seller_company_type_name: pulp.entity_type
      });
    });
  }
  })
);

if(pulps?.length > 0){
await Promise.all(
  pulps.map(async (pulp) => {
    const shipmentDate = pulp.shipment_date;
    const forestdetails = await shipmentDAO.getForestsByPulpId(pulp.seller_company_key_id, shipmentDate); // To get all the Forests mapped against the Pulp.
    // Loop to append the forest unit data
    forestdetails.forEach(forest => {
      forests.push({
        buyer_city: pulp.seller_city,
        buyer_state: pulp.seller_state,
        buyer_country: pulp.seller_country,
        buyer_lat: pulp.seller_lat,
        buyer_lng: pulp.seller_lng,
        buyer_company_type_name: pulp.seller_company_type_name,
        buyer_company_key_id: pulp.seller_company_key_id,
        buyer_company_name: pulp.seller_company_name,
        shipment_date: pulp.shipment_date,
        seller_city: forest.city,
        seller_state: forest.state,
        seller_country: forest.country,
        seller_lat: forest.latitude,
        seller_lng: forest.longitude,
        seller_company_name: forest.forest_name,
        seller_company_key_id: forest.forest_id,
        seller_company_type_name: "Forest"
      });
    });
  })
);
}

if(pulps?.length > 0){
  shipments.push(...pulps);
}
if(forests?.length > 0){
  shipments.push(...forests);
}

      return ['shipmentTrace', shipments]
    }
    else {
      const orders = await orderServices.getOrderTraceService({ orderId: value.orderId });
      return ['orderTrace', orders]
    }
  }
  // else {
  //   // throw new APIError(httpStatus.NOT_FOUND, "Shipment Id not Found ");
  //   const orders = await orderServices.getOrderTraceService({ orderId: value.orderId });
  //   return ['orderTrace', orders]
  // }
  catch (err) { 
    const orders = await orderServices.getOrderTraceService({ orderId: value.orderId });
    return ['orderTrace', orders]
  }
  // }
}


const getShipmentProductsByOrderIdServices = async (value) => {
  const createdDate = await shipmentDAO.getShipmentCreatedDate(value);

  const result = await shipmentDAO.getShipmentOrderProduct({
    orderId: value.orderId,
    createdDate: createdDate,
  });

  return [result];
};

const getShipmentProductByShipmentIdServices = async (value) => {
  const shipmentOrderId = await shipmentDAO.getShipmentOrderId(value);

  const checkExist = await shipmentDAO.getCountShipmentProduct({
    shipmentId: value.shipmentId,
    shipmentOrderId: shipmentOrderId,
  });

  if (shipmentOrderId != "" && checkExist > 0) {
    const checkExist2 = await shipmentDAO.getCountRecShipment({
      shipmentOrderId: shipmentOrderId,
    });
    // console.log('id', checkExist2)

    if (checkExist2 > 0) {
      const result = await shipmentDAO.getProductDetailsRecShipment({
        shipmentId: value.shipmentId,
        shipmentOrderId: shipmentOrderId,
      });

      return result;
    } else {
      const result = await shipmentDAO.getProductDetailsWithoutRecShipment({
        shipmentId: value.shipmentId,
        shipmentOrderId: shipmentOrderId,
      });

      return result;
    }
  } else {
    const result = await shipmentDAO.getProductDetailsWithShipmentId({
      shipmentId: value.shipmentId,
      shipmentOrderId: shipmentOrderId,
    });

    return result;
  }
};
const getBuyerCompanies = async (value) => {
  return await shipmentDAO.getBuyerCompanies(value);
};
const getCompanyBu = async (value) => {
  return await shipmentDAO.getCompanyBu(value);
};
const getBuyerOrders = async (result) => {
  if (result.searchText == "") {
    result.searchText = null;
  }
  if (result.fromDate == "") {
    result.fromDate = null;
  }
  if (result.toDate == "") {
    result.toDate = null;
  }
  const recordEndCount = result.pageNumber * result.pageSize;
  const recordStartCount = recordEndCount - result.pageSize;
  const orderId = await shipmentDAO.getOrderIdAndOrderNumberByCompanyKeyID(
    result
  );
  const orderIds = orderId.map((order) => {
    return order.order_id;
  });
  let res = await shipmentDAO.getBuyerOrders({
    orderIds: orderIds,
    companyKeyId: result.companyKeyId,
    buyerCompanyKeyId: result.buyerCompanyKeyId,
    searchText: result.searchText,
    fromDate: result.fromDate,
    toDate: result.toDate,
    pageSize: result.pageSize,
    pageNumber: result.pageNumber,
    recordStartCount,
  });
  //console.log("RES", res)
  const totalRecords = await shipmentDAO.getTotalBuyerOrderCount({
    orderIds: orderIds,
    companyKeyId: result.companyKeyId,
    buyerCompanyKeyId: result.buyerCompanyKeyId,
    searchText: result.searchText,
    fromDate: result.fromDate,
    toDate: result.toDate,
    pageSize: result.pageSize,
    pageNumber: result.pageNumber,
    recordStartCount,
  });
  return [res, totalRecords];
};

const viewExtShipmentProduct = async (value) => {
  return await shipmentDAO.viewExtShipmentProduct(value);
};

// TODO: TO CHECK THIS API
const viewTxnCertificate = async (value) => {
  let data;
  let receivedShipmentIds = "";
  let tempInvoices = await shipmentDAO.getShipmentDetailsInvoice(value);
  if (tempInvoices.length != 0) {
    tempInvoices.map(
      (i) =>
        (receivedShipmentIds = receivedShipmentIds + i.r_invoice_number + ",")
    );
  }
  receivedShipmentIds = receivedShipmentIds.slice(
    0,
    receivedShipmentIds.length - 1
  );
  let invoices = await shipmentDAO.getShipmentDetailsReceivedInvoice(value);
  if (invoices.length == 0) {
    throw new APIError(httpStatus.NOT_FOUND, "SHIPMENT INVOICE NOT FOUND");
  }
  invoices[0].r_invoice_number =
    receivedShipmentIds.length > 0 ? receivedShipmentIds : null;
  value.shipmentId = invoices[0].shipment_id;
  const OrderIdObj = await shipmentDAO.getShipmentOrderIDShip(value);
  if (OrderIdObj.length == 0) {
    value.orderId = null;
  } else {
    value.orderId = OrderIdObj[0].order_id;
  }
  const productData = await getShipmentProductsByOrderIdServices(value);
  console.log("final", productData[0]);
  return { shipment: invoices, products: productData[0] };
};

const deleteStockLotsByShipmentProductId = async (value) => {
  return await shipmentDAO.deleteFromShipmentProductLots(value);
}

const deleteShipmentAllProductsAndLots = async (value) => {
  await sequelize.transaction(async (t) => {
    await shipmentDAO.deleteShipmentProducts(value, t);
    await shipmentDAO.deleteShipmentLots(value, t);
  });
}
// Service to check for the duplicate Invoice Number for create and update Shipment
const checkDuplicateInvoiceNumber = async (values) => {
  var result = await shipmentDAO.checkInvoiceExists(values);
  var data = [];
  if (result[0].count > 0) {
    data = [{ exists: "Yes" }];
    return data;
  } else {
    data = [{ exists: "No" }];
    return data;
  }
};

const generateOrderCsv = async (shipmentId, orderNumber, userId, t) => {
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
    console.log("orderCompanyKeyId", orderCompanyKeyId)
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
    await shipmentDAO.generateOrderCsv(orderEntity, t);
  }
}

const uploadShipmentQADocument = async (value) => {
  const isDocumentExists = await shipmentDAO.checkDocumentExists(value);
  console.log(typeof (isDocumentExists), "isDocumentExists === 0", isDocumentExists === 0)
  if (isDocumentExists === '0') {
    await shipmentDAO.uploadShipmentQADocument(value);
    return 0;
  } else {
    return 1;
  }
}

const revertStockCancelShipments = async () => {
  const shipped = await shipmentDAO.getShippedShipments();
  if (shipped.length > 0) {
    await sequelize.transaction(async (t) => {
      for (let i = 0; i < shipped.length; i++) {

        const shipmentId = shipped[i].shipment_id;

        console.log('shippedId', shipmentId)

        const checkExist = await shipmentDAO.cancelShipment({
        cancelReason: 'Discrepancy in Blend percentage. Write to gt.support@adityabirla.com for assistance.',
          userId: 1,
          shipmentId: shipmentId,
        }, t);
        if (checkExist == 1) {
          // if shipment is shipped and cancelled then we need to add back stock to supplier raw stock
          // for making further shipment
          await shipmentDAO.revertConsumedProductQuantities(shipmentId, t)
        }
      }
    })
  }
}


const registerShipmentsForblockChain = async (value) => {
  console.log('FirstCheck1')
  var shipmentTraceData = await getShipmentTraceForAssetIdService({ shipmentId: value.shipmentId });

  console.log('FirstCheck2')

  if (shipmentTraceData.length < 1) {
    var shipmentTraceData = await shipmentDAO.registerShipmentWithNoassetId({ shipmentId: value.shipmentId });
  }

  console.log('shipmentTraceData', shipmentTraceData)

  const shipmentMap = new Map();
  shipmentTraceData.map((shipment) => {
    const {
      shipment_id,
      asset_id,
      invoice_number,
      invoice_date,
      shipment_transport_mode,
      seller_company_key_id,
      seller_company_name,
      seller_company_type_name,
      buyer_company_key_id,
      buyer_company_name,
      buyer_company_type_name,
      seller_company_bu_id,
      seller_company_bu_name,
      buyer_company_bu_id,
      buyer_company_bu_name,
      shipment_date,
      received_date,
      order_id,
      order_number,
      product_id,
      product_name,
      product_description,
      product_qty,
      product_uom,
      blend_percentage,
      fibre_product_names,
      fibre_product_qty_per_unit,
      birla_fibre_names,
      birla_fibre_qty_per_unit,
      modified_date,
      owner,
      seller_lat,
      seller_lng,
      buyer_lat,
      buyer_lng,
      certificate,
      seller_state,
      seller_city,
      seller_country,
      buyer_state,
      buyer_city,
      buyer_country,
    } = shipment;
    if (shipmentMap.has(shipment_id)) {
      shipmentMap.get(shipment_id).product.push({
        product_id,
        product_name,
        product_description,
        product_qty,
        product_uom,
        blend_percentage,
        fibre_product_names,
        fibre_product_qty_per_unit,
        birla_fibre_names,
        birla_fibre_qty_per_unit
      });
    } else {
      shipmentMap.set(shipment_id, {
        shipment_id,
        asset_id,
        invoice_number,
        invoice_date,
        shipment_transport_mode,
        seller_company_key_id,
        seller_company_name,
        seller_company_type_name,
        buyer_company_key_id,
        buyer_company_name,
        buyer_company_type_name,
        seller_company_bu_id,
        seller_company_bu_name,
        buyer_company_bu_id,
        buyer_company_bu_name,
        shipment_date,
        received_date,
        order_id,
        order_number,
        modified_date,
        owner,
        seller_lat,
        seller_lng,
        buyer_lat,
        buyer_lng,
        certificate,
        seller_state,
        seller_city,
        seller_country,
        buyer_state,
        buyer_city,
        buyer_country,
        product: [{
          product_id,
          product_name,
          product_description,
          product_qty,
          product_uom,
          blend_percentage,
          fibre_product_names,
          fibre_product_qty_per_unit,
          birla_fibre_names,
          birla_fibre_qty_per_unit
        }]
      });
    }
  })


  const shipments = Array.from(shipmentMap.values())
  // console.log('shipmentIdVal', shipments)
  const shipmentIdVal = shipments[0].shipment_id
  const assetIdVal = shipments[0].asset_id
  // console.log('assetIdVal23', assetIdVal)
  if (assetIdVal !== '' && assetIdVal != null) {

    const obj = { shipment_id: shipmentIdVal, asset_id: assetIdVal, shipment: shipments };

    const obj2 = JSON.stringify(obj);

    console.log('blockchaian object', obj2)

    //var blockchainPayload = '{"shipment_id" : '+ shipmentIdVal +', "asset_id": '+ assetIdVal +', "shipment" :'+ shipments+' }'
    //console.log('blockchainPayload',obj2 ) 
    const auditResult = await AuditTrailDAO.registerShipmentOnBlockchain(obj2)
    console.log('blockchainPayload', auditResult)
    // throw new APIError(httpStatus.SERVICE_UNAVAILABLE, `Blockchain Error: Please contact GreenTrack support at "gt.support@adityabirla.com"`);
    if (auditResult.status != 200) {
      //throw new APIError(httpStatus.SERVICE_UNAVAILABLE, `Blockchain Error: Please contact GreenTrack support at "gt.support@adityabirla.com"`);
    }



  }


}

// Service to Bulk Upload Shipment module
const registerBulkUploadShipmentsForblockChain = async (value) => {
  var shipmentTraceData = await getShipmentTraceForAssetIdService({ shipmentId: value.shipmentId });

  if (shipmentTraceData.length < 1) {
    var shipmentTraceData = await shipmentDAO.registerShipmentWithNoassetId({ shipmentId: value.shipmentId });
  }

  const shipmentMap = new Map();
  shipmentTraceData.map((shipment) => {
    const {
      shipment_id,
      asset_id,
      invoice_number,
      invoice_date,
      shipment_transport_mode,
      seller_company_key_id,
      seller_company_name,
      seller_company_type_name,
      buyer_company_key_id,
      buyer_company_name,
      buyer_company_type_name,
      seller_company_bu_id,
      seller_company_bu_name,
      buyer_company_bu_id,
      buyer_company_bu_name,
      shipment_date,
      received_date,
      order_id,
      order_number,
      product_id,
      product_name,
      product_description,
      product_qty,
      product_uom,
      blend_percentage,
      fibre_product_names,
      fibre_product_qty_per_unit,
      birla_fibre_names,
      birla_fibre_qty_per_unit,
      modified_date,
      owner,
      seller_lat,
      seller_lng,
      buyer_lat,
      buyer_lng,
      certificate,
      seller_state,
      seller_city,
      seller_country,
      buyer_state,
      buyer_city,
      buyer_country,
    } = shipment;
    if (shipmentMap.has(shipment_id)) {
      shipmentMap.get(shipment_id).product.push({
        product_id,
        product_name,
        product_description,
        product_qty,
        product_uom,
        blend_percentage,
        fibre_product_names,
        fibre_product_qty_per_unit,
        birla_fibre_names,
        birla_fibre_qty_per_unit
      });
    } else {
      shipmentMap.set(shipment_id, {
        shipment_id,
        asset_id,
        invoice_number,
        invoice_date,
        shipment_transport_mode,
        seller_company_key_id,
        seller_company_name,
        seller_company_type_name,
        buyer_company_key_id,
        buyer_company_name,
        buyer_company_type_name,
        seller_company_bu_id,
        seller_company_bu_name,
        buyer_company_bu_id,
        buyer_company_bu_name,
        shipment_date,
        received_date,
        order_id,
        order_number,
        modified_date,
        owner,
        seller_lat,
        seller_lng,
        buyer_lat,
        buyer_lng,
        certificate,
        seller_state,
        seller_city,
        seller_country,
        buyer_state,
        buyer_city,
        buyer_country,
        product: [{
          product_id,
          product_name,
          product_description,
          product_qty,
          product_uom,
          blend_percentage,
          fibre_product_names,
          fibre_product_qty_per_unit,
          birla_fibre_names,
          birla_fibre_qty_per_unit
        }]
      });
    }
  })


  const shipments = Array.from(shipmentMap.values())
  const shipmentIdVal = shipments[0].shipment_id
  const assetIdVal = shipments[0].asset_id
  if (assetIdVal !== '' && assetIdVal != null) {

    const obj = { shipment_id: shipmentIdVal, asset_id: assetIdVal, shipment: shipments };

    const obj2 = JSON.stringify(obj);

    const auditResult = await AuditTrailDAO.registerShipmentOnBlockchain(obj2)
    if (auditResult.status != 200) {
      return false;
    } else {
      return true;
    }

  }
  return true;

}

const generateAutoOrderCsv = async (shipment, orderId, orderNumber, userId, t) => {
  console.log("generateAutoOrderCsv shipment", shipment)
  const checkExists = await checkIfSomethingExists("order_shipments", "shipment_id", shipment?.shipment_id); // REDUNDANT AND HENCE CAN BE REMOVED.
  const shipmentId = shipment?.shipment_id;
  const text1 = "SYS-";
  let assetId = ""
  const text2 = Math.floor((Math.random()) * (90000 - 50000 + 1)) + 50000;
  if (!checkExists) {
    if (orderNumber == '')
      //concat('SYS-', FLOOR(rand() * 90000 + 10000));
      orderNumber = text1.concat(text2);
    const orderDescription = 'AUTO-GENERATED Order by system';
    const orderStatus = 'Placed';
    const id_1 = shipment?.buyer_company_key_id

    const companyTypeId = await getIdCsv("company_type_id", id_1, "company_type_map", "company_key_id", t);
    if (companyTypeId[0].company_type_id == 6) {
      assetId = v4();
    }
    console.log('orderNumber', orderNumber)
    const orderEntity = new OrderEntityMapper().map({ shipmentId, orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId: shipment?.buyer_company_key_id, supplierCompanyKeyId: shipment?.seller_company_key_id, assetId, userId });
    //const orderProductEntity = new OrderProductEntityMapper().map({ orderId, orderNumber, orderDescription, orderStatus, orderCompanyKeyId, supplierCompanyKeyId, userId});
    orderEntity.shipment_id = shipmentId
    orderEntity.user_id = userId
    await shipmentDAO.generateOrderCsv(orderEntity, t);
  }
}

const checkSubset = (consumedParam, shippedParam, separator = ',') => {
  const shippedParamSet = new Set(shippedParam.split(separator).map(item => item.trim()));
  const consumedParamArr = consumedParam.split(separator).map(item => item.trim());
  // console.log("shippedParamSet", shippedParamSet, "consumedParamArr", consumedParamArr)
  // console.log("shippedParamArr.every(item => consumedParamSet.has(item))", consumedParamArr.every(item => shippedParamSet.has(item)))
  return consumedParamArr.every(item => shippedParamSet.has(item));
}

// SERVICE TO UPLOAD SHIPMENTS VIA EXCEL
const shipmentBulkUpload = async (data, companyId, companyTypeId, userId, isDummy) => {
  // console.log("shipmentBulkUpload starts here...................")

  let err_message = {}, shipmentProduct = {}, shipmentProductMap = {}, linkedOrder = [], result = false; // shipmentProduct contains the data fetched from product master
  let errors = [], shipmentProductLots = [];
  let rowCount = 2, buyerCompanyId = 0, shipment_id = 0, shipment_product_id = 0;
  const shipments = data?.shipmentEntities;
  const checkExists = shipments.length;
  if (checkExists < 1) {
    err_message = "Please fill all required fields";
    err_message = { err_message };
    errors.push(err_message);
  }

  const mapInvoiceNumber = new Map();    // To check consistency when 'Invoice number' is the same
  const mapInvoiceNumberAndProductName = new Map();   // To check consistency when both 'Invoice Number' and 'Product Name' are the same
  const mapInvoiceProductAndConsumedBirlaFibres = new Map(); // Contains all the birla fibres in lots attched corresponding to shipment products.
  try {
    const processLoss = await processLossDAO.getDefinedProcessLoss();
    // MODIFIED THE LOGIC TO MAKE SURE THAT THE USER ENTERED PROCESS LOSS ALIGNS WITH THE PERMISSIBLE PROCESS LOSS CONFIGURED BY THE ADMIN.
    let minProcessLossWoven = {}, maxProcessLossWoven = {}, minProcessLossKnits = {}, maxProcessLossKnits = {};
    processLoss.map((item) => {
      minProcessLossWoven[item["process_name"]] = parseFloat(
        item["min_process_loss_woven"]
      );
      maxProcessLossWoven[item["process_name"]] = parseFloat(
        item["max_process_loss_woven"]
      );
      minProcessLossKnits[item["process_name"]] = parseFloat(
        item["min_process_loss_knits"]
      );
      maxProcessLossKnits[item["process_name"]] = parseFloat(
        item["max_process_loss_knits"]
      );
    });
    await sequelize.transaction(async (t) => {
      for (const shipment of shipments) {
        // console.log("shipment var contains", shipment)
        const { invoice_number, invoice_date, buyer_name, buyer_order_number, shipment_description, transport_mode, product, product_quantity, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, process_loss_garmenter, process_loss_ffm, process_loss_gfm, process_loss_spinner, supplier_name, received_invoice_number, consumed_product, consumed_quantity, created_by } = shipment;

        // 1. Check consistency for when 'invoice_number' is the same
        const keyInvoiceNumber = `${invoice_number}`;

        if (mapInvoiceNumber.has(keyInvoiceNumber)) {
          const { shipment_id: shipmentId, invoice_number: invoiceNumber, buyer_order_number: buyerOrderNumber, invoice_date: invoiceDate, buyer_name: buyerName, shipment_description: shipmentDescription, transport_mode: transportMode, is_linked: isLinked, created_by: createdBy } = mapInvoiceNumber.get(keyInvoiceNumber);

          // If 'invoice_number' is the same, check that 'invoice_date', 'buyer_name', 'shipment_description', and 'transport_mode' are consistent
          if (buyer_order_number !== buyerOrderNumber || invoice_date !== invoiceDate || buyer_name !== buyerName || shipment_description !== shipmentDescription || transport_mode !== transportMode) {
            const abc = mapInvoiceNumber.get(keyInvoiceNumber);
            err_message = `Row no # ${rowCount} Inconsistent values for Invoice Number: ${invoice_number}. Invoice Date, Buyer Name, Buyer Purchase Order Number, Shipment Description and Transport Mode must match for all entries with same Invoice Number`;
            err_message = { err_message };
            errors.push(err_message);
            // throw new Error(`Inconsistent value for key {Invoice Number: ${invoice_number}}. Shipment details must match for all entries with Invoice Number: ${invoice_number}`);
          }
        } else {
          // buyerCompanyId = await shipmentDAO.getBuyerCompanyId({
          //   buyerName: buyer_name
          // });

          // Restricitng real accounts to place the shipments to the dummy accounts
          buyerCompanyId = await shipmentDAO.getBuyerCompanyIdEliminateDummyAccounts({
            buyerName: buyer_name,
            isDummy: isDummy
          });

          // IF COMPANY MENTIONED IN BUYER NAME IS NOT PRESENT IN THE DATABASE
          if (buyerCompanyId < 1) {
            err_message = `Row no # ${rowCount} Company does not exists for invoice number # ${invoice_number}`;
            errors.push({ err_message });
            // console.log("buyerCompanyIdbuyerCompanyId buyerCompanyId", buyerCompanyId)
          } else { // EXECUTES WHEN COMPANY MENTIONED IN BUYER NAME IS PRESENT IN THE DATABASE BUT NOT A VALID BUYER FOR THE SELLER.
            const isPermissibleBuyer = await shipmentDAO.checkIsBuyerValid(companyId, buyerCompanyId);
            if (isPermissibleBuyer === 0) {
              err_message = `Row no # ${rowCount} ${buyer_name} does not exists in the Buyer list. Please check # ${invoice_number}`;
              errors.push({ err_message });
            } else {
              const checkInvoiceNumberExists = await shipmentDAO.getShipmentCountIsAdded({
                invoiceNumber: invoice_number,
                userId: userId,
              }, t);
              // console.log("checkInvoiceNumberExists please come re", checkInvoiceNumberExists)
              if (buyer_order_number != "" && buyer_order_number != null) {
                linkedOrder = await shipmentDAO.getLinkOrderId({
                  buyerOrderNumber: buyer_order_number,
                  companyKeyId: companyId,
                });
              }
              if (checkInvoiceNumberExists > 0 || ((linkedOrder?.order_id === undefined || linkedOrder?.order_id === null) && buyer_order_number != "" && buyer_order_number != null)) {
                if (checkInvoiceNumberExists > 0) {
                  err_message = `Row no # ${rowCount} Invoice Number already exists # ${invoice_number}. Please use another Invoice Number.`;
                  errors.push({ err_message });
                }
                if ((linkedOrder?.order_id === undefined || linkedOrder?.order_id === null) && buyer_order_number != "" && buyer_order_number != null) {
                  err_message = `Row no # ${rowCount} Buyer Purchase Order Number # ${buyer_order_number} is already marked as fulfilled. Please use another Buyer Purchase Order Number.`;
                  errors.push({ err_message });
                }
              } else {
                // if(errors.length === 0){
                // console.log("about to call create shipment csv")
                shipment_id = await createShipmentCsv({
                  invoice_number: invoice_number,
                  seller_company_key_id: companyId,
                  invoice_date: invoice_date,
                  shipment_transport_mode: transport_mode,
                  shipment_description: shipment_description,
                  buyer_company_key_id: buyerCompanyId,
                  linked_forest_key_id: 0, // TODO: TO UNDERSTAND AND ADD CODE FOR LINKED FOREST
                  is_csv: 1,
                  created_by: userId
                }, t);
                if (buyer_order_number != "" && buyer_order_number != null) {
                  shipmentDAO.linkManualPO({
                    shipment_id: shipment_id,
                    order_id: linkedOrder?.order_id,
                    created_by: userId,
                    asset_id: linkedOrder?.asset_id
                  }, t)
                }
                // console.log("Shipment IDDDDDDDD shipment_id", shipment_id)
                // }
              }
            }
          }
          // Store the first occurrence of the combination of 'invoice_date', 'buyer_name', 'buyer_order_number', 'shipment_description', 'transport_mode' for this 'invoice_number'
          mapInvoiceNumber.set(keyInvoiceNumber, { shipment_id, invoice_number, buyer_order_number, invoice_date, buyer_name, shipment_description, transport_mode, is_linked: buyer_order_number ? 0 : 1, buyer_company_key_id: buyerCompanyId, seller_company_key_id: companyId, created_by }); // TODO: To maintain rowNumber string same as we're maintaining in products, to handle multiple wrong product in one po
        }

        // 2. Check consistency for when both 'invoice_number' and 'product' are the same
        const keyInvoiceNumberAndProduct = `${invoice_number}-${product}`;
        const shipmentMap = mapInvoiceNumber.get(keyInvoiceNumber); // USED TO GET THE SHIPMENT ID FOR THE ALREADY CREATED SHIPMENT

        if (mapInvoiceNumberAndProductName.has(keyInvoiceNumberAndProduct)) {
          const { row_numbers: rowNumbers, shipment_id: shipmentId, shipment_product_id: shipmentProductId, invoice_number: invoiceNumber, product: product, product_quantity: productQuantity, product_description: productDescription, product_lot_number: productLotNumber, mpg: storedMpg, glm: storedGlm, fabric_gsm: fabricGsm, fabric_width: fabricWidth, epi: storedEpi, ppi: storedPpi, process_loss_garmenter: processLossGarmenter, process_loss_ffm: processLossFfm, process_loss_gfm: processLossGfm, process_loss_spinner: processLossSpinner, blend_percentage: blendPercentage, count_value: countValue, product_classification: productClassification, birla_fibre_name: birlaFibreName, product_type_id: productTypeId, total_consumed_quantity: totalConsumedQuantity, created_by: createdBy } = mapInvoiceNumberAndProductName.get(keyInvoiceNumberAndProduct);
          // const totalProductQty = product_quantity + productQuantity;
          // If 'invoice_number' and 'product' are the same, check that 'product, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, blend_percentage' are consistent
          if (product_quantity !== productQuantity || product_description !== productDescription || product_lot_number !== productLotNumber || mpg !== storedMpg || glm !== storedGlm || fabric_gsm !== fabricGsm || fabric_width !== fabricWidth || epi !== storedEpi || ppi !== storedPpi || blend_percentage !== blendPercentage || process_loss_garmenter !== processLossGarmenter || process_loss_ffm !== processLossFfm || process_loss_gfm !== processLossGfm || process_loss_spinner !== processLossSpinner) {
            err_message = `Row no # ${rowCount} Inconsistent values for Invoice Number: ${invoice_number} and Product Name: ${product}. Product Quantity, Product Description, Meters Per Garment (MPG), Grams Per Linear Meter (GLM), Grams Per Square Meter (GSM), Fabric Width (in inches), Ends Per Inch (EPI), Picks Per Inch (PPI),  Product Lot Number, Blend % of Birla Fibre, Process Loss (if applicable) must match for all entries with same Product and Invoice Number`;
            err_message = { err_message };
            errors.push(err_message);
          } else {
            const rowNumberStr = rowNumbers + ', ' + rowCount.toString();
            // console.log("rowNumberStr rowNumberStr", rowNumberStr)
            mapInvoiceNumberAndProductName.set(keyInvoiceNumberAndProduct, { row_numbers: rowNumberStr, shipment_id: shipmentId, shipment_product_id: shipmentProductId, invoice_number, product, product_quantity, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, process_loss_garmenter, process_loss_ffm, process_loss_gfm, process_loss_spinner, blend_percentage: blendPercentage, count_value: countValue, product_classification: productClassification, birla_fibre_name: birlaFibreName, product_type_id: productTypeId, total_consumed_quantity: totalConsumedQuantity + consumed_quantity, created_by });
          }
        } else {
          // if(shipmentMap?.invoice_number === invoice_number){
          shipmentProduct = await shipmentDAO.getProductIdByProductName({
            productName: product,
          });
          console.log(shipmentProduct?.length, "shipmentProduct", shipmentProduct, shipmentProduct?.product_id > 0)
          // TO CHECK WHETHER THE SHIPPED PRODUCT EXISTS OR NOT
          if (shipmentProduct?.product_id > 0) {
            // TO RESTRICT THE SHIPMENTS FOR FLATKNIT VIA BULK UPLOAD FOR TIME BEING.
            if(shipmentProduct?.product_classification === "Flatknit"){
              err_message = `Row no # ${rowCount} Shipment for Flatknit products is not supported via bulk upload. Please place the shipment via UI for Flatknit product ${product}`;
              errors.push({ err_message });
            }
            // TO RESTRICT THE SHIPMENTS FOR KNITS VIA BULK UPLOAD FOR TIME BEING.
            if(shipmentProduct?.product_classification === "Knit"){
              err_message = `Row no # ${rowCount} Shipment for Knit products is not supported via bulk upload. Please place the shipment via UI for Knit product ${product}`;
              errors.push({ err_message });
            }
            const permissibleProducts = await shipmentDAO.getShipmentProductsForCsv({
              sellerCompanyKeyId: companyId, buyerCompanyKeyId: buyerCompanyId, productId: shipmentProduct?.product_id
            });
            // TO CHECK WHETHER THE SHIPPED PRODUCT IS PERMISSIBLE PRODUCT AS PER SELECTED BUYER AND SELLER COMBINATION OR NOT
            if (permissibleProducts?.length == 0) {
              err_message = `Row no # ${rowCount} Product Name ${product} is not permitted to be shipped to Buyer Name ${buyer_name}`;
              errors.push({ err_message });
            } else {
              if (shipmentProduct?.product_type_id === 5 && Math.floor(product_quantity) !== product_quantity) {
                err_message = `Row no # ${rowCount} Product Quantity must be a natural number`;
                errors.push({ err_message });
              }
              // TODO: TO HANDLE LINK PO CASE AND GENERATE AUTO-ORDER.
              if (buyer_order_number != "" && buyer_order_number != null) {
                console.log("code for linked PO is running.......")

                // console.log("linkedOrder", linkedOrder)

                const checkLinkedProduct = await shipmentDAO.checkLinkedProduct({
                  orderId: linkedOrder?.order_id,
                  productId: shipmentProduct?.product_id,
                });

                if (checkLinkedProduct < 1) {
                  err_message = `Row no # ${rowCount} Product Name ${product} is not present in linked Buyer Purchase Order Number ${buyer_order_number}. Please check`;
                  errors.push({ err_message });
                }
              }
              shipment_product_id = await getNextIdToInsert("shipment_product_id", "shipment_product") + mapInvoiceNumberAndProductName.size;
              // console.log(mapInvoiceNumberAndProductName.get(keyInvoiceNumberAndProduct), "shipment_product_idshipment_product_id", shipment_product_id)
              if (shipment_id) {
                // TO GET THE SELECTED PROCESS BASED ON SHIPMENT AND CONSUMED PRODUCT.
                const availableProcess = ["BH", "TR", "SPG", "GFM", "FFM", "GM"];
                let selectedProcess = [];
                if (supplier_name != null && supplier_name != "") {
                  let shipmentProductTypeId = shipmentProduct?.product_type_id;
                  const supplierCompId = await shipmentDAO.getSupplierCompanyId({
                    suppliername: supplier_name
                  });
                  const consumedProductData = await shipmentDAO.getConsumedProductByProductName({
                    companyKeyId: supplierCompId,
                    productName: consumed_product,
                  });
                  let consumedproductTypeId = consumedProductData?.product_type_id
                  if (shipmentProductTypeId === consumedproductTypeId && shipmentProductTypeId === 5) {
                    selectedProcess = availableProcess[0];
                  } else if (shipmentProduct?.product_type_id === consumedproductTypeId) {
                    selectedProcess = availableProcess[1];
                  } else {
                    err_message = `Row no # ${rowCount} `;
                    let missingProcesses = [], is_error = false;
                    // console.log("min", minProcessLossWoven, "max", maxProcessLossWoven)
                    // console.log("minKnit", minProcessLossKnits, "max", maxProcessLossKnits)
                    while (shipmentProductTypeId > consumedproductTypeId) {
                      selectedProcess.push(availableProcess[shipmentProductTypeId]);
                      // TO VALIDATE PROCESS LOSS FIELDS AS APPLICABLE.
                      switch (availableProcess[shipmentProductTypeId]) {
                        case "GM":
                          if (process_loss_garmenter === '') {
                            missingProcesses.push("Process Loss Garment Maker(%)");
                          } else {
                            if (shipmentProduct?.product_classification === 'Woven') {
                              if (process_loss_garmenter < minProcessLossWoven['Designing'] || process_loss_garmenter > maxProcessLossWoven['Designing']) {
                                err_message = err_message + `Process Loss Garment Maker(%) must be between ${minProcessLossWoven['Designing']} and ${maxProcessLossWoven['Designing']}`;
                                is_error = true;
                              }
                            } else {
                              if (process_loss_garmenter < minProcessLossKnits['Designing'] || process_loss_garmenter > maxProcessLossKnits['Designing']) {
                                err_message = err_message + `Process Loss Garment Maker(%) must be between ${minProcessLossKnits['Designing']} and ${maxProcessLossKnits['Designing']}`
                                is_error = true;
                              }
                            }
                          }
                          break;
                        case "FFM":
                          if (process_loss_ffm === '') {
                            missingProcesses.push("Process Loss Finished Fabric Manufacturer(%)");
                          } else {
                            if (shipmentProduct?.product_classification === 'Woven') {
                              if (process_loss_ffm < minProcessLossWoven['Processing'] || process_loss_ffm > maxProcessLossWoven['Processing']) {
                                err_message = err_message + `, Process Loss Finished Fabric Manufacturer (%) must be between ${minProcessLossWoven['Processing']} and ${maxProcessLossWoven['Processing']}`;
                                is_error = true;
                              }
                            } else {
                              if (process_loss_ffm < minProcessLossKnits['Processing'] || process_loss_ffm > maxProcessLossKnits['Processing']) {
                                err_message = err_message + `, Process Loss Finished Fabric Manufacturer (%) must be between ${minProcessLossKnits['Processing']} and ${maxProcessLossKnits['Processing']}`
                                is_error = true;
                              }
                            }
                          }
                          break;
                        case "GFM":
                          if (process_loss_gfm === '') {
                            missingProcesses.push("Process Loss Greige Fabric Manufacturer (%)");
                          } else {
                            if (shipmentProduct?.product_classification === 'Woven') {
                              if (process_loss_gfm < minProcessLossWoven['Yarning'] || process_loss_gfm > maxProcessLossWoven['Yarning']) {
                                err_message = err_message + `, Process Loss Greige Fabric Manufacturer (%) must be between ${minProcessLossWoven['Yarning']} and ${maxProcessLossWoven['Yarning']}`
                                is_error = true;
                              }
                            } else {
                              if (process_loss_gfm < minProcessLossKnits['Yarning'] || process_loss_gfm > maxProcessLossKnits['Yarning']) {
                                err_message = err_message + `, Process Loss Greige Fabric Manufacturer (%) must be between ${minProcessLossKnits['Yarning']} and ${maxProcessLossKnits['Yarning']}`
                                is_error = true;
                              }
                            }
                          }
                          break;
                        case "SPG":
                          if (process_loss_spinner === '') {
                            missingProcesses.push("Process Loss Spinning (%)");
                          } else {
                            if (process_loss_spinner < minProcessLossWoven['Spinning'] || process_loss_spinner > maxProcessLossWoven['Spinning']) {
                              err_message = err_message + `, Process Loss Spinning (%) must be between ${minProcessLossWoven['Spinning']} and ${maxProcessLossWoven['Spinning']}`
                              is_error = true;
                            }
                          }
                          break;
                      }
                      shipmentProductTypeId--;
                    }
                    selectedProcess = selectedProcess.join(", ");
                    if (missingProcesses.length > 0 || is_error) {
                      err_message = missingProcesses.length > 0 ? err_message + missingProcesses.join(', ') + ' is required.' : err_message;
                      errors.push({ err_message });
                    }
                  }
                }
                await shipmentDAO.insertShipmentProductCsv({
                  shipment_product_id: shipment_product_id,
                  shipment_id: shipmentMap?.shipment_id,
                  product_lot_no: product_lot_number,
                  blend_percentage: shipmentProduct?.blend_percentage ? shipmentProduct?.blend_percentage : 100,
                  product_id: shipmentProduct?.product_id,
                  product_description: product_description,
                  product_qty: product_quantity,
                  product_qty_received: 0,
                  product_uom: shipmentProduct?.product_uom,
                  mpg: mpg || null,
                  glm: glm || null,
                  fabric_gsm: fabric_gsm || null,
                  fabric_width: fabric_width || null,
                  epi: epi || null,
                  ppi: ppi || null,
                  selected_process: selectedProcess?.length === 0 ? null : selectedProcess,
                  process_loss_garmenter: process_loss_garmenter || null,
                  process_loss_ffm: process_loss_ffm || null,
                  process_loss_gfm: process_loss_gfm || null,
                  process_loss_spinner: process_loss_spinner || null,
                  created_by: userId
                }, t);
              }
              console.log("shipment_product_id", shipment_product_id)
            }
          } else {
            err_message = `Row no # ${rowCount} Product Name ${product} does not exists. Please select valid Product Name`;
            errors.push({ err_message });
          }
          // }
          // Store the first occurrence of the combination of 'product, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, blend_percentage' for this {invoice_number, product}
          mapInvoiceNumberAndProductName.set(keyInvoiceNumberAndProduct, { row_numbers: rowCount.toString(), shipment_id, shipment_product_id, invoice_number, product, product_quantity, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, process_loss_garmenter, process_loss_ffm, process_loss_gfm, process_loss_spinner, blend_percentage: shipmentProduct?.blend_percentage, count_value: shipmentProduct?.count_value, product_classification: shipmentProduct?.product_classification, birla_fibre_name: shipmentProduct?.birla_fibre_name, product_type_id: shipmentProduct?.product_type_id, total_consumed_quantity: consumed_quantity, created_by });
        }

        shipmentProductMap = mapInvoiceNumberAndProductName.get(keyInvoiceNumberAndProduct); // contains all required data about current shipment product.
        // console.log("shipmentProductMap shipmentProductMap", shipmentProductMap)

        let supplierCompanyId = 0;
        if (supplier_name != null && supplier_name != "") {
          supplierCompanyId = await shipmentDAO.getSupplierCompanyId({
            suppliername: supplier_name
          });
          // console.log("supplierCompanyId", supplierCompanyId)
          // IF SUPPLIER COMPANY NAME IS NOT PRESENT IN THE DATABASE
          if (supplierCompanyId == 0) {
            var err_message =
              "Row no # " +
              rowCount +
              " Supplier Name does not exists for Supplier Invoice Number # " +
              received_invoice_number;
            errors.push({ err_message });
          }
        }

        if (received_invoice_number != "" && received_invoice_number != null) {

          const receivedShipmentId =
            await shipmentDAO.getReceivedShipmentId({
              suppliercompanyid: supplierCompanyId,
              receivedinvoicenumber: received_invoice_number,
            });
          // console.log("receivedShipmentId", receivedShipmentId)

          if (receivedShipmentId > 0) {
            const consumedProduct = await shipmentDAO.getConsumedProductByProductName({
              companyKeyId: supplierCompanyId,
              productName: consumed_product,
            }); // CONTAINS THE DATA FOR CURRENT STOCK FROM PRODUCT TABLE
            // console.log("consumedProduct", consumedProduct)
            if (consumedProduct?.length > 0 && consumedProduct?.product_id === 0) {
              const err_message =
                "Row no # " +
                rowCount +
                " Consumed Product Name # " +
                consumed_product + " does not exist. Please check and retry.";
              errors.push({ err_message });
            } else {
              // PERFORM STOCK VALIDATION IF AND ONLY IF THE CORRESPONDING PRODUCT IS INSERTED INTO THE DB SUCCESSFULLY.
              if (shipmentProductMap?.shipment_product_id !== 0) {
                if (mapInvoiceProductAndConsumedBirlaFibres.has(shipment_product_id)) {
                  const existing = mapInvoiceProductAndConsumedBirlaFibres.get(shipment_product_id);
                  // Append with comma separation
                  existing.row_count = `${existing.row_count}, ${rowCount}`;
                  existing.consumed_birla_fibre_name = `${existing.consumed_birla_fibre_name}, ${consumedProduct?.birla_fibre_name}`;
                  mapInvoiceProductAndConsumedBirlaFibres.set(shipment_product_id, existing);
                } else {
                  mapInvoiceProductAndConsumedBirlaFibres.set(shipment_product_id, {
                    shipment_product_id,
                    row_count: rowCount,
                    shipped_birla_fibre_name: shipmentProduct?.birla_fibre_name,
                    consumed_birla_fibre_name: consumedProduct?.birla_fibre_name
                  });
                }
                // TO CHECK WHETHER THE ATTACHED LOT IS PERMISSIBLE OR NOT
                if (consumedProduct?.product_type_id < shipmentProduct?.product_type_id || shipmentProduct?.product_type_id === 1 || companyTypeId === 7 || companyTypeId === 8) {
                  const stockLot = await shipmentDAO.getStockLotId({
                    receivedShipmentId: receivedShipmentId,
                    consumeProductId: consumedProduct?.product_id,
                    companyKeyId: companyId,
                  }); // CONTAINS THE DATA FOR CURRENT STOCK FROM STOCK_LOTS TABLE
                  // console.log(shipmentProductMap, " shipmentProductMap consumedProduct", consumedProduct, 'stockLot stockLot', stockLot)
                  if (stockLot.length < 1) {
                    const err_message =
                      "Row no # " +
                      rowCount +
                      " Consumed Product Name # " +
                      consumed_product + " not found in #" + received_invoice_number;
                    errors.push({ err_message });
                  } else {
                    let minBlendPercentage = shipmentProductMap?.blend_percentage === 100 ? 100 : shipmentProductMap?.blend_percentage - 2;
                    let maxBlendPercentage = shipmentProductMap?.blend_percentage === 100 ? 100 : shipmentProductMap?.blend_percentage + 2;
                    // If consumed product is Yarn, permitting all the stock lots with blend ranging from -2% of blend % of the selected product to 100%.
                    if (consumedProduct?.product_type_id === 2){
                      maxBlendPercentage = 100;
                    }
                    let shipmentProductLot = {};
                    let stockError = 0;

                    // console.log(consumedProduct, "OUTSIDEE", shipmentProductMap);
                    if (companyTypeId === 7 || companyTypeId === 8) {
                      if (product !== consumed_product) {
                        err_message = `Row no # ${rowCount} Product Name must be an exact match of the Consumed Product Name.`;
                        errors.push({ err_message });
                        stockError++;
                      }
                      if (product_quantity !== consumed_quantity) {
                        err_message = `Row no # ${rowCount} Product Quantity and Consumed Quantity must match.`;
                        errors.push({ err_message });
                        stockError++;
                      }
                      if (shipmentProduct?.blend_percentage !== stockLot[0]?.blend_percentage) {
                        err_message = `Row no # ${rowCount} Blend percentage of shipped and consumed product must match.`;
                        errors.push({ err_message });
                        stockError++;
                      }
                      if (shipmentProduct?.product_uom !== consumedProduct.product_uom) {
                        err_message = `Row no # ${rowCount} Unit of shipped and consumed product must match.`;
                        errors.push({ err_message });
                        stockError++;
                      }
                      if (shipmentProductMap?.product_classification === "Woven") {
                        if (shipmentProduct?.product_type_id === 5 && consumedProduct?.product_type_id === 4 && (mpg === '' || glm === '')) {
                          err_message = `Row no # ${rowCount} Meters Per Garment (MPG) and Grams Per Linear Meter (GLM) is required.`;
                          errors.push({ err_message });
                        } else if (shipmentProduct?.product_type_id === 5 && consumedProduct?.product_type_id >= 1 && consumedProduct?.product_type_id < 4 && (mpg === '' || glm === '' || fabric_gsm === '' || fabric_width === '' || epi === '' || ppi === '')) {
                          err_message = `Row no # ${rowCount} Meters Per Garment (MPG), Grams Per Linear Meter (GLM), Grams Per Square Meter (GSM), Fabric Width (in inches), Ends Per Inch (EPI) and Picks Per Inch (PPI) is required.`;
                          errors.push({ err_message });
                        } else if (shipmentProduct?.product_type_id >= 3 && consumedProduct?.product_type_id >= 1 && consumedProduct?.product_type_id < 4 && (fabric_gsm === '' || fabric_width === '' || epi === '' || ppi === '')) {
                          err_message = `Row no # ${rowCount} Grams Per Square Meter (GSM), Fabric Width (in inches), Ends Per Inch (EPI) and Picks Per Inch (PPI) are required.`;
                          errors.push({ err_message });
                        }
                      }
                    } else {
                      if (shipmentProduct?.product_type_id !== 1) {
                        if (consumedProduct?.product_type_id > 0 && consumedProduct?.product_type_id < 6 && consumedProduct?.product_type_id >= shipmentProductMap?.product_type_id) {
                          // console.log("INSIDE 1 IF");
                          err_message = `Row no # ${rowCount} Please select a permissible Consumed Product Name basis the shipped product type.`;
                          errors.push({ err_message });
                          stockError++;
                        } else if (shipmentProductMap?.product_classification !== consumedProduct?.product_classification && (consumedProduct?.product_classification === 4 || consumedProduct?.product_classification === 3)) { // IF BLOCK EXECUTES WHEN PRODUCT CLASSIFICATION DOESN'T MATCH.
                          // console.log(consumedProduct, "INSIDE 222 IF - ELSE", shipmentProductMap);
                          err_message = `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. Product classification of shipped product must match with the product classification of consumed product.`; // APPLICABLE ONLY IF CONSUMED PRODUCT IS EITHER FINISHED AND GREIGE.
                          errors.push({ err_message });
                          stockError++;
                        } else {
                          // IF THE CONSUMED PRODUCT FULFILLS EVERY FILTRATION CRITERIA, THEN NEED TO MAKE SURE MANDATORY FIELDS ARE FILLED IN.// IF THE CONSUMED PRODUCT FULFILLS EVERY FILTRATION CRITERIA, THEN NEED TO MAKE SURE MANDATORY FIELDS ARE FILLED IN.
                          if (shipmentProductMap?.product_classification === "Woven") {
                            if (shipmentProduct?.product_type_id === 5 && consumedProduct?.product_type_id === 4 && (mpg === '' || glm === '')) {
                              err_message = `Row no # ${rowCount} Meters Per Garment (MPG) and Grams Per Linear Meter (GLM) is required.`;
                              errors.push({ err_message });
                            } else if (shipmentProduct?.product_type_id === 5 && consumedProduct?.product_type_id >= 1 && consumedProduct?.product_type_id < 4 && (mpg === '' || glm === '' || fabric_gsm === '' || fabric_width === '' || epi === '' || ppi === '')) {
                              err_message = `Row no # ${rowCount} Meters Per Garment (MPG), Grams Per Linear Meter (GLM), Grams Per Square Meter (GSM), Fabric Width (in inches), Ends Per Inch (EPI) and Picks Per Inch (PPI) is required.`;
                              errors.push({ err_message });
                            } else if (shipmentProduct?.product_type_id >= 3 && consumedProduct?.product_type_id >= 1 && consumedProduct?.product_type_id < 4 && (fabric_gsm === '' || fabric_width === '' || epi === '' || ppi === '')) {
                              err_message = `Row no # ${rowCount} Grams Per Square Meter (GSM), Fabric Width (in inches), Ends Per Inch (EPI) and Picks Per Inch (PPI) are required.`;
                              errors.push({ err_message });
                            }
                          } else {
                            if (shipmentProductMap?.product_type_id === 5 && consumedProduct?.product_type_id >= 1 && (mpg === '' || glm === '' || fabric_gsm === '' || fabric_width === '')) {
                              err_message = `Row no # ${rowCount} Meters Per Garment (MPG), Grams Per Linear Meter (GLM), Grams Per Square Meter (GSM) and Fabric Width (in inches) are required.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                            else if (shipmentProductMap?.product_type_id >= 3 && consumedProduct?.product_type_id >= 1 && consumedProduct?.product_type_id < 4 && fabric_gsm === '') {
                              err_message = `Row no # ${rowCount} Grams Per Square Meter (GSM) is required.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                          }
                          if (shipmentProductMap?.product_type_id !== 5 && consumedProduct?.product_type_id === 3 || consumedProduct?.product_type_id === 2) {
                            // EXECUTES IF ATTACHED STOCK FULFILLS THE CRITERIA OF PRODUCT CLASSIFICATION
                            // COUNT VALUE OF CONSUMED PRODUCT MUST BE THE SUBSET OF COUNT VALUE OF SHIPPED PRODUCT, APPLICABLE ONLY IF THE CONSUMED PRODUCT IS GREIGE OR YARN.
                            // console.log("INSIDE 3 IF - ELSE");
                            const shippedProductCountValue = shipmentProductMap?.count_value;
                            if (shippedProductCountValue !== 'NA' && shippedProductCountValue !== '#N/A') {
                              // console.log("INSIDE 3 IF - ELSE IF");
                              // NEED TO CONFIRM ON THE CASES WHERE COUNT_VALUE IS NA FOR SHIPPED AND CONSUMED PRODUCT
                              const isSubset = checkSubset(consumedProduct?.count_value, shippedProductCountValue, ',')
                              if (!isSubset) {
                                // console.log("INSIDE 3 IF - ELSE IF KA IF");
                                err_message = `Row no # ${rowCount} Consumed Product does not fulfill the required specifications in terms of count value.`;
                                errors.push({ err_message });
                                stockError++;
                              }
                            }
                          }
                          if (shipmentProduct.product_type_id === 5 && consumedProduct.productTypeId === 4) {
                            const isEqual = checkEqualSet(consumedProduct?.birla_fibre_name, shipmentProduct?.birla_fibre_name, '&');
                            if (!isEqual) {
                              // BIRLA FIBRE NAME - Filtration based on birla Fibre name applicable when the shipped product is either Garment or Finished Fabric, and the consumed product is either Finished or Greige Fabric.
                              //  CRITERIA - Only those stock lots should be permissible that contains all the Birla Fibre names present in the shipped product.
                              err_message = `Row no # ${rowCount} Finished fabric consumed stock selected does not match the Birla Fibre content of Shipped Product.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                          } else if ((shipmentProduct.product_type_id === 5 || shipmentProduct.product_type_id === 4) && (consumedProduct.productTypeId === 3)) {
                            const isEqual = checkEqualSet(consumedProduct?.birla_fibre_name, shipmentProduct?.birla_fibre_name, '&');
                            if (!isEqual) {
                              // BIRLA FIBRE NAME - Filtration based on birla Fibre name applicable when the shipped product is either Garment or Finished Fabric, and the consumed product is either Finished or Greige Fabric.
                              //  CRITERIA - Only those stock lots should be permissible that contains all the Birla Fibre names present in the shipped product.
                              err_message = `Row no # ${rowCount} Greige fabric consumed stock selected does not match the Birla Fibre content of Shipped Product.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                          } else {
                            // TO VALIDATE WHETHER ALL BIRLA FIBRES IN CONSUMED PRODUCT IS PRESENT IN SHIPMENT PRODUCT OR NOT.
                            const isBirlaSubset = checkSubset(consumedProduct?.birla_fibre_name, shipmentProduct?.birla_fibre_name, '&')
                            if (!isBirlaSubset) {
                              err_message = `Row no # ${rowCount} Consumed Product does not match the Birla Fibre Name of Shipped Product.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                          }
                        }
                        if (shipmentProductLots?.length !== 0) {
                          // console.log("INSIDE 4 IF - ELSE shipmentProductLots?.length !== 0");
                          // IF USER HAS ALREADY ATTACHED A LOT TO A PRODUCT THEN WE HAVE TO MAKE SURE SUBSEQUENT LOTS MUST FULFILL THE CRITERIA i.e, IF ONE STOCK IS AT 100 THEN ALL SHOULD BE AT 100, OTHERWISE + OR -2 CRITERIA SHALL BE FOLLOWED. 
                          shipmentProductLot = shipmentProductLots.find((product) => product.shipment_product_id === shipmentProductMap?.shipment_product_id);
                          // console.log("shipmentProductLot ISS", shipmentProductLot)
                          // console.log(stockLot[0], "consumedProduct ISS", consumedProduct)
                          if(shipmentProductLot  !== undefined && consumedProduct?.product_type_id === 2){ // TO ALLOW USER TO ATTACH STOCK LOTS BETWEEN +/-2 BLEND% OF FIRST CONSUMED PRODUCT IN CASES WHERE CONSUMED PRODUCT IS YARN.
                            minBlendPercentage = shipmentProductMap?.blend_percentage === 100 ? 100 : ((shipmentProductMap?.blend_percentage - 2) === shipmentProductLot?.consumed_blend_percentage ? shipmentProductMap?.blend_percentage - 2 : shipmentProductLot?.consumed_blend_percentage - 2);
                            maxBlendPercentage = shipmentProductLot?.consumed_blend_percentage + 2;
                          }
                          if (shipmentProductLot !== undefined && shipmentProductLot?.consumed_product_type_id !== consumedProduct?.product_type_id) {
                            err_message = `Row no # ${rowCount} Please ensure that the consumed product type is same for all stock lots attached to a single product in a shipment.`;
                            errors.push({ err_message });
                            stockError++;
                          } else if (consumedProduct?.product_type_id !== 1) { // SINCE BLEND PERCENTAGE OF FIBER PRODUCT IS ALWAYS 100.
                            if (shipmentProductMap?.blend_percentage === 100 && stockLot[0]?.blend_percentage !== 100) {
                              err_message = `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. Please ensure that the consumed product is present at 100 blend % in inventory.`;
                              errors.push({ err_message });
                              stockError++;
                            } else if (shipmentProductLot !== undefined && (stockLot[0]?.blend_percentage > maxBlendPercentage || stockLot[0]?.blend_percentage < minBlendPercentage)) {
                              err_message = consumedProduct?.product_type_id !== 2 ? `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. Stock lots with only blend percentage between +/-2% of the shipped product will be allowed`
                              : `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. After selecting the first stock lot, additional stock lot with only blend percentage between +/-2% of the first stock lot will be allowed.`;
                              errors.push({ err_message });
                              stockError++;
                            }
                          }
                        }
                      }
                    }
                    if (shipmentProductLot === undefined && consumedProduct?.product_type_id === 2 && ((stockLot[0]?.blend_percentage > maxBlendPercentage && stockLot[0]?.blend_percentage !== 100) || stockLot[0]?.blend_percentage < minBlendPercentage)) {
                      // console.log("INSIDE 5 IF - ELSE stockLot[0] is", stockLot[0]);
                      // TO ALLOW USER TO ATTACH STOCK LOTS BETWEEN BLEND% OF SHIPPED PRODUCT -2 TO 100% FOR THE FIRST TIME IN CASES WHERE CONSUMED PRODUCT IS YARN.
                      err_message = `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. Stock lots with only blend percentage between -2% of the shipped product to 100% will be allowed.`;
                      errors.push({ err_message });
                      stockError++;
                    } else if ((consumedProduct?.product_type_id === 3 || consumedProduct?.product_type_id === 4) && (stockLot[0]?.blend_percentage > maxBlendPercentage || stockLot[0]?.blend_percentage < minBlendPercentage)) {
                      // TO ALLOW USER TO ATTACH STOCK WITH +,-2 BLEND% OF SHIPPED PRODUCT FOR THE FIRST TIME IN CASE OF FINISHED OR GARMENT PRODUCT
                      // console.log("INSIDE 6 IF - ELSE");
                      err_message = `Row no # ${rowCount} Consumed Product does not fulfill the required specifications. Stock lots with only blend percentage between +/-2% of the shipped product will be allowed`;
                      errors.push({ err_message });
                      stockError++;
                    } else {
                      // console.log("INSIDE LAST ELSE", shipmentProduct, consumedProduct);
                      // console.log("stockError in wde", stockError)
                      // console.log("errors in wde", errors)
                      if (stockError === 0) {
                        // CALCULATING TOTAL QUANTITY CONSUMED TILL NOW FOR THE STOCK CONSUMED IN CURRENT ROW.
                        const totalQty = shipmentProductLots.reduce((sum, stock) => {
                          // Check the condition within reduce itself
                          if (stock.consume_stock_lot_id === stockLot[0].stock_lot_id && stock.consume_product_id === stockLot[0].product_id) {
                            return sum + stock.consume_product_qty;
                          }
                          return sum;
                        }, 0);
                        // console.log("totalQty + consumed_quantity", totalQty + consumed_quantity, "taoay", totalQty)
                        if (totalQty + consumed_quantity > stockLot[0]?.available_qty) {
                          err_message = `Row no # ${rowCount} Insufficient stock lot - Consumed quantity is more than the quantity present in inventory.`;
                          errors.push({ err_message });
                        } else {
                          // console.log(" INSIDE THIS TO VALIDATE MIN AND MAX")
                          // CODE FOR FIBRE COMPUTATION BEGINS
                          let fibreProductNames = '', fibreProductQuantities = '', birlaFibreNames = '', birlaFibreQuantities = '';
                          if (consumedProduct?.product_type_id === 1) {
                            fibreProductNames = consumed_product;
                            fibreProductQuantities = consumed_quantity;
                          } else {
                            // console.log("TAKE REST AND DO NOTHING!")
                          }
                          const lot = shipmentProductLots.find((product) =>
                            product.shipment_product_id === shipmentProductMap?.shipment_product_id &&
                            product.consume_stock_lot_id === stockLot[0].stock_lot_id &&
                            product.consume_product_id === stockLot[0].product_id);
                          const lotIndex = shipmentProductLots.indexOf(lot);
                          if (lotIndex === -1) {
                            fibreProductNames = stockLot[0].fibre_product_names;
                            birlaFibreNames = stockLot[0].birla_fibre_names;
                            const fibreProductQtyPerUnit = stockLot[0].fibre_product_qty_per_unit;
                            if (fibreProductQtyPerUnit && fibreProductQtyPerUnit.trim() !== '') {
                              fibreProductQuantities = fibreProductQtyPerUnit
                                .split(',')
                                .map(value => (parseFloat(value.trim()) * consumed_quantity).toString())
                                .join(', ');
                            }
                            const birlaFibreQtyPerUnit = stockLot[0].birla_fibre_qty_per_unit;
                            if (birlaFibreQtyPerUnit && birlaFibreQtyPerUnit.trim() !== '') {
                              birlaFibreQuantities = birlaFibreQtyPerUnit
                                .split(',')
                                .map(value => (parseFloat(value.trim()) * consumed_quantity).toString())
                                .join(', ');
                            }
                            shipmentProductLots.push({
                              shipment_product_id: shipmentProductMap?.shipment_product_id,
                              company_key_id: companyId,
                              consume_stock_lot_id: stockLot[0].stock_lot_id,
                              consume_product_id: stockLot[0].product_id,
                              consumed_blend_percentage: stockLot[0]?.blend_percentage,
                              consumed_product_type_id: consumedProduct?.product_type_id,
                              shipped_product_type_id: shipmentProduct?.product_type_id,
                              consume_product_qty: consumed_quantity,
                              consumed_product_unit: consumedProduct?.product_uom,
                              fibre_product_names: fibreProductNames,
                              fibre_product_quantities: fibreProductQuantities,
                              birla_fibre_names: birlaFibreNames,
                              birla_fibre_quantities: birlaFibreQuantities,
                              created_by: userId,
                            })
                          } else {
                            fibreProductNames = stockLot[0].fibre_product_names;
                            birlaFibreNames = stockLot[0].birla_fibre_names;
                            const fibreProductQtyPerUnit = stockLot[0].fibre_product_qty_per_unit;
                            if (fibreProductQtyPerUnit && fibreProductQtyPerUnit.trim() !== '') {
                              fibreProductQuantities = fibreProductQtyPerUnit
                                .split(',')
                                .map(value => (parseFloat(value.trim()) * (lot.consume_product_qty + consumed_quantity)).toString())
                                .join(', ');
                            }
                            const birlaFibreQtyPerUnit = stockLot[0].birla_fibre_qty_per_unit;
                            if (birlaFibreQtyPerUnit && birlaFibreQtyPerUnit.trim() !== '') {
                              fibreProductQuantities = birlaFibreQtyPerUnit
                                .split(',')
                                .map(value => (parseFloat(value.trim()) * (lot.consume_product_qty + consumed_quantity)).toString())
                                .join(', ');
                            }
                            shipmentProductLots[lotIndex] = {
                              shipment_product_id: shipmentProductMap?.shipment_product_id,
                              company_key_id: companyId,
                              consume_stock_lot_id: stockLot[0].stock_lot_id,
                              consume_product_id: stockLot[0].product_id,
                              consumed_blend_percentage: stockLot[0]?.blend_percentage,
                              consumed_product_type_id: consumedProduct?.product_type_id,
                              shipped_product_type_id: shipmentProduct?.product_type_id,
                              consume_product_qty: lot.consume_product_qty + consumed_quantity,
                              consumed_product_unit: consumedProduct?.product_uom,
                              fibre_product_names: fibreProductNames,
                              fibre_product_quantities: fibreProductQuantities,
                              birla_fibre_names: birlaFibreNames,
                              birla_fibre_quantities: birlaFibreQuantities,
                              created_by: userId,
                            }
                          }
                          // CODE FOR FIBRE COMPUTATION ENDS
                        }
                      }
                    }
                    // console.log("shipmentProductLot", shipmentProductLot)
                    // console.log("shipmentProductLots containsssssss", shipmentProductLots)
                  }
                } else {
                  // IF CONSUMED PRODUCT IS NOT AS PER THE SHIPPED PRODUCT AS USER CAN'T CONSUME FINISHED PRODUCT TO SHIP YARN.
                  const err_message =
                    "Row no # " +
                    rowCount +
                    " You cannot consume # " +
                    consumed_product +
                    " to produce # " +
                    product + ". Please check";
                  errors.push({ err_message });
                }
              }
            }
          } else {
            // IF SUPPLIER COMPANY NAME IS NOT CORRECT FOR THE INVOICE NUMBER
            const err_message =
              "Row no # " +
              rowCount +
              " Supplier Invoice Number #" +
              received_invoice_number +
              " does not belongs to Supplier Name # " +
              supplier_name;
            errors.push({ err_message });
            //const errorInsert = await errorInsertService(err_message, error_id, user_id);
          }
        }

        // console.log("shipmentMap contains", shipmentMap)
        // console.log("shipmentProductMap contains", shipmentProductMap)
        // console.log("invoice_number, invoice_date, buyer_name, buyer_order_number, shipment_description, transport_mode, product, product_quantity, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, blend_percentage, supplier_name, received_invoice_number, consumed_product, consumed_quantity, created_by contains", invoice_number, invoice_date, buyer_name, buyer_order_number, shipment_description, transport_mode, product, product_quantity, product_description, product_lot_number, mpg, glm, fabric_gsm, fabric_width, epi, ppi, blend_percentage, supplier_name, received_invoice_number, consumed_product, consumed_quantity, created_by)
        rowCount++;
      }
      // VALIDATING WHETHER ATLEAST ONE STOCK CORRESPONDING TO EACH BIRLA FIBRE PRESENT IN SHIPMENT PRODUCT IS ATTACHED OR NOT.
      for (const [shipment_product_id, data] of mapInvoiceProductAndConsumedBirlaFibres.entries()) {
        const { row_count, shipped_birla_fibre_name, consumed_birla_fibre_name } = data;

        const isAllBirlafibrePresent = checkFibres(shipped_birla_fibre_name, consumed_birla_fibre_name);
        if (!isAllBirlafibrePresent) {
          err_message = `Row no # ${row_count} Please attach atleast one lot in Consumed Product for each birla fibre present in the shipment Product.`;
          errors.push({ err_message });
          // stockError++;
        }

      }

      // console.log(errors?.length === 0, errors?.length, "errors in upload", errors);
      // HERE WE HAVE TO VALIDATE FOR MIN AND MAX
      if (errors?.length === 0) {

        let shipment_formula_id = await getNextIdToInsert('shipment_formula_id', 'shipment_formula');
        let shipment_formula_data = [];
        if (companyTypeId !== 1) {
          for (const shipmentProductWithLot of mapInvoiceNumberAndProductName.values()) {
            const lotWithMaxBlendPercentage = shipmentProductLots
              .filter((product) => product.shipment_product_id === shipmentProductWithLot?.shipment_product_id)
              .reduce((maxBlendProduct, currentProduct) => {
                // Compare percentages to find the product with the maximum consumed_blend_percentage
                return currentProduct.consumed_blend_percentage > (maxBlendProduct?.consumed_blend_percentage || 0) ? currentProduct : maxBlendProduct;
              }, null); // Initial value is null

            // console.log(shipmentProductWithLot, "shipmentProductWithLot lotWithMaxBlendPercentage", lotWithMaxBlendPercentage)
            // console.log("shipmentProductMap", shipmentProductMap);
            if (lotWithMaxBlendPercentage !== null) {
              let minQty, maxQty, formulas;
              if (shipmentProductWithLot?.product_classification === 'Woven') {
                [minQty, maxQty, formulas] = validateProductStockLot(
                  {
                    shipped_qty: shipmentProductWithLot.product_quantity,
                    mpg: shipmentProductWithLot.mpg,
                    glm: shipmentProductWithLot.glm,
                    fabric_gsm: shipmentProductWithLot.fabric_gsm,
                    fabric_width: shipmentProductWithLot.fabric_width,
                    blend_percentage: shipmentProductWithLot.blend_percentage,
                    consumed_blend_percentage: lotWithMaxBlendPercentage?.consumed_blend_percentage,
                    shipped_product_type_id: lotWithMaxBlendPercentage?.shipped_product_type_id,
                    consumed_product_type_id: lotWithMaxBlendPercentage?.consumed_product_type_id,
                    process_loss_garmenter: shipmentProductWithLot?.process_loss_garmenter,
                    process_loss_ffm: shipmentProductWithLot?.process_loss_ffm,
                    process_loss_gfm: shipmentProductWithLot?.process_loss_gfm,
                    process_loss_spinner: shipmentProductWithLot?.process_loss_spinner
                  });
              } else {
                [minQty, maxQty, formulas] = validateProductStockLotForKnits(
                  {
                    shipped_qty: shipmentProductWithLot.product_quantity,
                    mpg: shipmentProductWithLot.mpg,
                    glm: shipmentProductWithLot.glm,
                    fabric_gsm: shipmentProductWithLot.fabric_gsm,
                    fabric_width: shipmentProductWithLot.fabric_width,
                    blend_percentage: shipmentProductWithLot.blend_percentage,
                    consumed_blend_percentage: lotWithMaxBlendPercentage.consumed_blend_percentage,
                    shipped_product_type_id: lotWithMaxBlendPercentage?.shipped_product_type_id,
                    consumed_product_type_id: lotWithMaxBlendPercentage?.consumed_product_type_id,
                    process_loss_garmenter: shipmentProductWithLot?.process_loss_garmenter,
                    process_loss_ffm: shipmentProductWithLot?.process_loss_ffm,
                    process_loss_gfm: shipmentProductWithLot?.process_loss_gfm,
                    process_loss_spinner: shipmentProductWithLot?.process_loss_spinner
                  }
                );
              }
              // console.log(shipmentProductWithLot, "shipmentProductWithLotlotWithMaxBlendPercentage", lotWithMaxBlendPercentage)
              // console.log(shipmentProductWithLot?.total_consumed_quantity, minQty, maxQty, "max min qty")
              // console.log(shipmentProductWithLot?.total_consumed_quantity > maxQty, shipmentProductWithLot?.total_consumed_quantity < minQty, " shipmentProductWithLot?.total_consumed_quantity < minQtymax min qty")
              // console.log(parseFloat(shipmentProductWithLot?.total_consumed_quantity) < parseFloat(minQty) || parseFloat(shipmentProductWithLot?.total_consumed_quantity) > parseFloat(maxQty), "codition")
              if (
                (parseFloat(shipmentProductWithLot?.total_consumed_quantity) < parseFloat(minQty) || parseFloat(shipmentProductWithLot?.total_consumed_quantity) > parseFloat(maxQty))
              ) {
                err_message = `Row no # ${shipmentProductWithLot?.row_numbers} Total Consumed Quantity must be between ${minQty} ${lotWithMaxBlendPercentage?.consumed_product_unit} and ${maxQty} ${lotWithMaxBlendPercentage?.consumed_product_unit}.`;
                errors.push({ err_message });
              } else {
                // TO UPDATE THE FORMULA USED IN shipment_formula TABLE.
                shipment_formula_data.push({
                  shipment_formula_id: shipment_formula_id++,
                  shipment_id: shipmentProductWithLot.shipment_id,
                  shipment_product_id: shipmentProductWithLot.shipment_product_id,
                  shipped_qty: shipmentProductWithLot.product_quantity,
                  min_consumed_qty: minQty,
                  max_consumed_qty: maxQty,
                  total_consumed_qty: shipmentProductWithLot.total_consumed_quantity,
                  blend_percentage: shipmentProductWithLot.blend_percentage,
                  consumed_blend_percentage: lotWithMaxBlendPercentage?.consumed_blend_percentage,
                  mpg: shipmentProductWithLot.mpg,
                  fabric_gsm: shipmentProductWithLot.fabric_gsm,
                  fabric_width: shipmentProductWithLot.fabric_width,
                  formula_garmenter: formulas['formula_garmenter'],
                  formula_ffm: formulas['formula_ffm'],
                  formula_gfm: formulas['formula_gfm'],
                  formula_spinner: formulas['formula_spinner'],
                  company_id: companyId,
                  company_type_short_name: companyTypeId,
                  created_by: userId,
                })
              }
            }
          }
        }
        if (errors?.length === 0) {
          const values = shipmentProductLots.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
          // Flatten the array of products binding
          const id = await getNextIdToInsert("shipment_product_lot_id", "shipment_product_lots");
          const replacements = shipmentProductLots.flatMap((product, index) => [id + index || null, product.shipment_product_id || null, product.consume_stock_lot_id || null, product.consume_product_id || null, product.consume_product_qty || null, product.fibre_product_names || null, product.fibre_product_quantities || null, product.birla_fibre_names || null, product.birla_fibre_quantities || null, product.created_by || null
          ]);
          // console.log("replacementsreplacements replacements", replacements)
          if (replacements?.length > 0) {
            await shipmentDAO.insertShipmentProductLotsBulk(values, replacements, t);

            // Generate the VALUES part of the query

            const value = shipmentProductLots.map((lot) => `(${lot.consume_stock_lot_id}, ${lot.consume_product_id}, ${lot.consume_product_qty})`).join(', ');
            // console.log("value value value value", value)

            await shipmentDAO.updateStockLots(value, t);
          }
          // console.log("shipment_formula_datashipment_formula_data", shipment_formula_data)

          if (shipment_formula_data.length > 0) {
            await shipmentDAO.insertIntoShipmentFormula(shipment_formula_data, t);
          }

          let orderId = await getNextIdToInsert("order_id", "orders");

          for (const shipment of mapInvoiceNumber.values()) {
            if (shipment?.is_linked === 1) {
              //TODO: To make primary key order_product_id and order_shipment_id as SERIAL in table order_product and order_shipments respectively for auto increment in postgresql.
              // Above change is Not required as we already have sequences for primary key. All we have to do is update the last_value for these sequences.
              const autoOrderNumber = await generateAutoOrderCsv(
                shipment,
                orderId++,
                shipment?.buyer_order_number,
                userId,
                t
              );

              if (autoOrderNumber == 0) {
                const err_message = "Error occured in generating auto-order for shipment linking";
                errors.push({ err_message });
              }
            }
          }
          result = true;
        } else {
          result = false;
          throw new Error("ERROR OCCURRED");
        }
        return { status: true, errors: errors };
      } else {
        throw new Error("An Error has been occurred!")
      }
      // }
    });
  } catch (error) {
    console.log(result, "Rolling back", error)
    return { status: false, errors: errors };
  }

};

const getShipmentIds = async () => {
  const response = await shipmentDAO.getShipmentIds();
  return response;
}

const updateIsCsvFlag = async (value) => {
  const response = await shipmentDAO.updateIsCsvFlag(value);
  return response;
}

const updateBulkUploadFlagRevert = async (value) => {
  const response = await shipmentDAO.updateBulkUploadFlagRevert(value);
  return response;
}

export default {
  revertStockCancelShipments,
  viewExtShipmentProduct,
  getNewShipmentCount,
  receiveMultipleShipment,
  receiveShipment,
  receiveShipmentById,
  getShipmentProducts,
  addExternalShipmentProduct,
  getExternalVendorShipmentFromShipmentId,
  getIncomingShipments,
  getOutgoingShipments,
  downloadIncomingShipments,
  downloadOutgoingShipments,
  deleteShipmentProductLots,
  createForestShipment,
  getNewShipmentCount,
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
  rejectShipmentDocumentServices,
  updateShipmentProductServices,
  updateShipmentServices,
  cancelShipmentServices,
  placeShipmentServices,
  addShipmentProductLotsServices,
  addShipmentProductLotsCsvServices,
  deleteExtVendorShipmentServices,
  deleteExtVendorShipmentProductServices,
  validateStockServices,
  getShipmentProductIdServices,
  getShipmentProductIdCsvServices,
  shipmentLotsServices,
  shipmentTraceByOrderIdServices,
  shipmentTraceByShipmentIdServices,
  getShipmentIdByInvoiceNumberServices,
  getShipmentIdByInvoiceNumberCsvServices,
  getShipmentTraceService,
  checkShipmentLotsServices,
  checkProductLotsDuplicateServices,
  rejectShipmentServices,
  uploadShipmentServices,
  updateShipmentDocumentServices,
  updateReturnShipmentStockServices,
  updateShipmentProductLotServices,
  getShipmentCertificateServices,
  extVendorUpdateServices,
  extVendorProductUpdateServices,
  getExportDocumentShipmentIdServices,
  getShipmentDocumentServices,
  updateReversalReceRejShipmentServices,
  getShipmentEmailUsersServices,
  updateShipmentProductReceQtyServices,
  validateShipmentLotExistenceServices,
  getShipmentIdByAssetsIdServices,
  getShipmentProductsByOrderIdServices,
  getShipmentGeoTraceService,
  getShipmentProductByShipmentIdServices,
  getBuyerCompanies,
  getExternalShipmentDetailsById,
  getCompanyBu,
  getBuyerOrders,
  generateShipmentAutoOrder,
  viewTxnCertificate,
  getShipmentTraceForAssetIdService,
  getBuyerCompanies,
  getCompanyBu,
  createShipmentCsv,
  uploadProductServices,
  placeShipmentCsvServices,
  deleteStockLotsByShipmentProductId,
  deleteShipmentAllProductsAndLots,
  checkDuplicateInvoiceNumber,
  calculateMinMaxQty,
  checkStockAddedCorrectly,
  generateOrderCsv,
  uploadShipmentQADocument,
  registerShipmentsForblockChain,
  shipmentBulkUpload,
  getInvoiceNumberByShipmentId,
  getShipmentIds,
  updateIsCsvFlag,
  updateBulkUploadFlagRevert,
  registerBulkUploadShipmentsForblockChain,
  getShipmentIdTraceService
};