import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from "../../utils/Messages.js";
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";
import shipmentServices from "./shipmentService.js";
import shipmentValidator from "./shipmentValidator.js";
import { SHIPMENTS } from "../../helpers/commonStrings.js";
import ShipmentEntityMapper from "../../utils/entityMapper/ShipmentEntityMapper.js";
import ShipmentProductEntityMapper from "../../utils/entityMapper/ShipmentProductEntityMapper.js";
import ExternalVendorShipmentEntityMapper from "../../utils/entityMapper/ExternalVendorShipmentEntityMapper.js";
import ExternalVendorShipmentProductEntityMapper from "../../utils/entityMapper/ExternalVendorShipmentProductEntityMapper.js";
import ShipmentProductDTOMapper from "../../utils/dtoMapper/ShipmentProductDTOMapper.js";
import ShipmentDocumentEntityMapper from "../../utils/entityMapper/ShipmentDocumentEntityMapper.js";
import ShipmentDTOMapper from "../../utils/dtoMapper/ShipmentDTOMapper.js";
import ShipmentProductLotDTOMapper from "../../utils/dtoMapper/ShipmentProductLotDTOMapper.js";
import ExternalVendorShipmentDTOMapper from "../../utils/dtoMapper/ExternalVendorShipmentDTOMapper.js";
import ShipmentDocumentDTOMapper from "../../utils/dtoMapper/ShipmentDocumentDTOMapper.js";
import { getNextIdToInsert, getStatus } from "../../helpers/commonFunctions.js";
import ExternalVendorShipmentProductDTOMapper from "../../utils/dtoMapper/ExternalVendorShipmentProductDTOMapper.js";
import { EMAIL_SUBJECTS } from "../../helpers/commonStrings.js";
import emailController from "../email/emailController.js";
import OrderDTOMapper from "../../utils/dtoMappers/orderDTOMapper.js";

var filePath = fileURLToPath(import.meta.url);

// 1) MESSAGES TO BE SENT FROM A COMMON FILE
// 2) REMOVE //console LOGS

/*const getNewShipmentCount = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getNewShipmentCount`, { filepath: filePath })
  const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
  const result = await shipmentServices.getNewShipmentCount(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getNewShipmentCount`, { filepath: filePath })
};
*/

const patchShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipmentProduct`, { filepath: filePath })
  const { userId } = req.user
  const { shipmentId, shipmentProductId } = req.params
  const { productId, shipmentProductLotNo, productDescription, productQty, productUom, blendPercentage, mpg, glm, fabricGsm, fabricWidth, epi, ppi, gpg, gauge, yarnCount, diameter, stitchLength, courseLength, selectedProcess, processLossGarmenter, processLossFfm, processLossGfm, processLossSpinner, processLossFlatknitting } = req.body
  const validationData = await shipmentValidator.updateShipmentProduct.validateAsync({ shipmentId, shipmentProductId, productId, shipmentProductLotNo, productDescription, productQty, productUom, blendPercentage, userId, mpg, glm, fabricGsm, fabricWidth, epi, ppi, gpg, gauge, yarnCount, diameter, stitchLength, courseLength, selectedProcess, processLossGarmenter, processLossFfm, processLossGfm, processLossSpinner, processLossFlatknitting });

  const entityData = new ShipmentProductEntityMapper().map(validationData);

  const result = await shipmentServices.updateShipmentProductServices(
    entityData
  );

  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentProduct`, {
    filepath: filePath,
  });
};

const updateShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipment`, {
    filepath: filePath,
  });

  const { userId } = req.user;
  const { shipmentId } = req.params;
  const sellerCompanyKeyId = req.user.companyId;

  console.log("sellerCompanyKeyId", sellerCompanyKeyId);
  const {
    invoiceNumber,
    invoiceDate,
    shipmentTransportMode,
    shipmentDescription,
    buyerCompanyKeyId,
    buyerCompanyBuId,
    sellerCompanyBuId,
    forestCompanyKeyId,
  } = req.body;

  const validationData = await shipmentValidator.updateShipment.validateAsync({
    shipmentId,
    invoiceNumber,
    invoiceDate,
    shipmentTransportMode,
    shipmentDescription,
    buyerCompanyKeyId,
    sellerCompanyKeyId,
    buyerCompanyBuId,
    sellerCompanyBuId,
    forestCompanyKeyId,
    userId,
  });

  const entityData = new ShipmentEntityMapper().map(validationData);

  const result = await shipmentServices.updateShipmentServices(entityData);

  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} updateShipment`, {
    filepath: filePath,
  });
};

// CONTROLLER TO ADD STOCK LOT IN A SHIPMENT PRODUCT
const addShipmentProductLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProductLots`, {
    filepath: filePath,
  });
  const { userId } = req.user;
  const { companyId: companyKeyId } = req.user;
  const { shipmentProductId, stockLotId, consumeProductQty } = req.body;
  const validationData =
    await shipmentValidator.addShipmentProductLots.validateAsync({
      shipmentProductId,
      stockLotId,
      consumeProductQty,
      companyKeyId,
      userId,
    });
  // const entityData = new ShipmentProductEntityMapper
  const result = await shipmentServices.addShipmentProductLotsServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} addShipmentProductLots`, {
    filepath: filePath,
  });
};

const deleteExtVendorShipment = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} deleteExtVendorShipment`,
    {
      filepath: filePath,
    }
  );
  const { userId } = req.user;
  const { shipmentId, extVendorShipmentId } = req.params;
  const validationData =
    await shipmentValidator.deleteExtVendorShipment.validateAsync({
      extVendorShipmentId,
      shipmentId,
      userId,
    });
  const result = await shipmentServices.deleteExtVendorShipmentServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteExtVendorShipment`, {
    filepath: filePath,
  });
};

const deleteExtVendorShipmentProduct = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} deleteExtVendorShipment`,
    {
      filepath: filePath,
    }
  );
  const { userId } = req.user;
  const { extVendorShipmentProductId } = req.params;
  const validationData =
    await shipmentValidator.deleteExtVendorShipmentProduct.validateAsync({
      extVendorShipmentProductId,
      userId,
    });
  const result = await shipmentServices.deleteExtVendorShipmentProductServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteExtVendorShipment`, {
    filepath: filePath,
  });
};

const getShipmentProductId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProductId`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentProductId.validateAsync(req.query);
  const result = await shipmentServices.getShipmentProductIdServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProductId`, {
    filepath: filePath,
  });
};

// CONTROLLER TO GET STOCK LOTS ATTACHED WITH A PRODUCT IN THE SHIPMENT (GET LOTS BY SHIPMENTPRODUCTID)
const shipmentLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} shipmentLots`, {
    filepath: filePath,
  });

  const result = await shipmentServices.shipmentLotsServices(req.params);

  //  const responseData = new ShipmentProductLotDTOMapper().map(result[0])
  let responseData;
  if (result) {
    responseData = result.map((result) =>
      new ShipmentProductLotDTOMapper().map(result)
    );
  } else {
    responseData = [];
  }

  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: responseData,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} shipmentLots`, {
    filepath: filePath,
  });
};

const shipmentTraceByOrderId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceByOrderId`, {
    filepath: filePath,
  });
  const result = await shipmentServices.shipmentTraceByOrderIdServices(
    req.params
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} shipmentTraceByOrderId`, {
    filepath: filePath,
  });
};

const getShipmentIdByInvoiceNumber = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} getShipmentIdByInvoiceNumber`,
    {
      filepath: filePath,
    }
  );
  const { companyId: companyKeyId } = req.user;
  // const companyKeyId = comapnyId
  const { invoiceNumber } = req.params;
  const validationData =
    await shipmentValidator.getShipmentIdByInvoiceNumber.validateAsync({
      invoiceNumber,
      companyKeyId,
    });

  const result = await shipmentServices.getShipmentIdByInvoiceNumberServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} getShipmentIdByInvoiceNumber`,
    {
      filepath: filePath,
    }
  );
};

const checkProductLotsDuplicate = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} checkProductLotsDuplicate`,
    {
      filepath: filePath,
    }
  );
  const validationData =
    await shipmentValidator.checkProductLotsDuplicate.validateAsync(req.body);
  const result = await shipmentServices.checkProductLotsDuplicateServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} checkProductLotsDuplicate`,
    {
      filepath: filePath,
    }
  );
};

const uploadShipmentCsv = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} uploadShipmentCsv`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.uploadShipmentCsv.validateAsync(req.body);
  const result = await shipmentServices.uploadShipmentServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} uploadShipmentCsv`, {
    filepath: filePath,
  });
};

const patchShipmentDocument = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipmentDocument`, {
    filepath: filePath,
  });
  console.log("request dot body", req.body)
  const { userId } = req.user;
  const { reason, documentId, action } = req.body;
  const validationData =
    await shipmentValidator.rejectShipmentDocument.validateAsync({
      reason,
      documentId,
      action,
      userId,
    });
  if (req.body.action == "rejectDocument") {
    const entityData = new ShipmentDocumentEntityMapper().map(validationData);
    //console.log(entityData)
    const result = await shipmentServices.rejectShipmentDocumentServices(
      entityData
    );

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: result,
    });
  } else {
    const result = await shipmentServices.updateShipmentDocumentServices(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentDocument`, {
    filepath: filePath,
  });
};

const updateReturnShipmentStock = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentDocument`, {
    filepath: filePath,
  });
  const { userId } = req.user;
  const { shipmentId } = req.body;
  const validationData =
    await shipmentValidator.updateReturnShipmentStock.validateAsync({
      shipmentId,
      userId,
    });
  const result = await shipmentServices.updateReturnShipmentStockServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} updateReturnShipmentStock`,
    {
      filepath: filePath,
    }
  );
};

const patchShipmentProductLot = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} updateShipmentProductLot`,
    {
      filepath: filePath,
    }
  );

  const { userId } = req.user;
  const { stockLotId, shipmentProductLotId, consumeProductQty } = req.body;

  const validationData =
    await shipmentValidator.updateShipmentProductLot.validateAsync({
      stockLotId,
      shipmentProductLotId,
      consumeProductQty,
      userId,
    });
  const result = await shipmentServices.updateShipmentProductLotServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} updateShipmentProductLot`,
    {
      filepath: filePath,
    }
  );
};

const getShipmentById = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentById`, {
    filepath: filePath,
  });

  const validationData = await shipmentValidator.shipmentById.validateAsync({
    shipmentId: req.params.shipmentId,
    type: req.query.type,
  });
  if (req.query.type == SHIPMENTS.CERTIFICATE) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} getCertificateShipmentById`,
      { filepath: filePath }
    );
    const result = await shipmentServices.getShipmentCertificateServices(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  if (req.query.type == SHIPMENTS.DOCUMENT) {
    logger.info(`${LoggerMessages.infoMessages.entered} getShipmentDocument`, {
      filepath: filePath,
    });

    const results = await shipmentServices.getShipmentDocumentServices(
      validationData
    );
    const responseData = results.map((result) =>
      new ShipmentDocumentDTOMapper().map(result)
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: responseData,
    });
  }

  if (req.query.type == SHIPMENTS.EMAIL) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} getShipmentEmailUsers`,
      {
        filepath: filePath,
      }
    );

    const result = await shipmentServices.getShipmentEmailUsersServices(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if (req.query.type == SHIPMENTS.SHIPMENT_TRACE) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`,
      {
        filepath: filePath,
      }
    );
    const result = await shipmentServices.getShipmentTraceService(req.params);
    const responseData = result.map((result) =>
      new ShipmentDTOMapper().map(result)
    );

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: responseData,
    });
  }

  if (req.query.type == SHIPMENTS.SHIPMENTID_TRACE) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`,
      {
        filepath: filePath,
      }
    );
    const result = await shipmentServices.getShipmentIdTraceService(req.params);
    // const responseData = result.map((result) =>
    //   new ShipmentDTOMapper().map(result)
    // );

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if (req.query.type == SHIPMENTS.CERTIFICATE_TRACE) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`,
      {
        filepath: filePath,
      }
    );
    const [result, fiberDetails] =
      await shipmentServices.getShipmentTraceService(req.params);
    //console.log('fiberDetails',fiberDetails)
    //const responseData = new ShipmentDTOMapper().map(result)
    const responseData = result.map((result) =>
      new ShipmentDTOMapper().map(result)
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: responseData,
      fiberDetails: fiberDetails,
    });
  }

  if (req.query.type == SHIPMENTS.GEO_TRACE) {
    logger.info(`${LoggerMessages.infoMessages.entered} geoTraceByShipmentId`, {
      filepath: filePath,
    });
    const result = await shipmentServices.getShipmentGeoTraceService(
      req.params
    );
    const responseData = result.map((result) =>
      new ShipmentDTOMapper().map(result)
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: responseData,
    });
  }

  if (req.query.type == SHIPMENTS.CHECK_SHIPMENT_LOTS) {
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentLots`, {
      filepath: filePath,
    });

    const result = await shipmentServices.checkShipmentLotsServices(req.params);

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  if (req.query.type == SHIPMENTS.CHECK_LOT_EXISTS) {
    // TO CHECK WHETHER THE LOT IS ADDED OR NOT
    logger.info(
      `${LoggerMessages.infoMessages.entered} VALIDATE_SHIPMENT_LOTS`,
      {
        filepath: filePath,
      }
    );

    const validationData =
      await shipmentValidator.shipmentIdValidator.validateAsync(req.params);
    const result = await shipmentServices.validateShipmentLotExistenceServices(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  if (req.query.type == SHIPMENTS.GET_PRODUCTS) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} getShipmentProductByShipmentId`,
      {
        filepath: filePath,
      }
    );

    const result =
      await shipmentServices.getShipmentProductByShipmentIdServices(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if (req.query.type == SHIPMENTS.VALIDATE_STOCK) {
    // To validate the lot before placing the shipment
    logger.info(`${LoggerMessages.infoMessages.entered} validateStock`, {
      filepath: filePath,
    });
    const result = await shipmentServices.validateStockServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  if (req.query.type == SHIPMENTS.PRODUCT_LOTS) {
    console.log("inside SHIPMENTS.PRODUCT_LOTS");
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.getShipmentProductLotsByShipmentId(
      validationData
    );
    let response;
    if (result) {
      response = result.map((item) =>
        new ShipmentProductLotDTOMapper().map(item)
      );
    } else {
      response = [];
    }
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_PRODUCTS,
      data: response,
    });
  }
  if (req.query.type == SHIPMENTS.EXTERNAL_SHIPMENT) {
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.getExternalShipmentDetails(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.EXTERNAL_SHIPMENT_DETAILS,
      data: result,
    });
  }
  if (req.query.type == SHIPMENTS.EXTERNAL_SHIPMENT_ID) {
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.getExternalShipmentDetailsById(
      validationData
    );
    const responseData = result.map((result) =>
      new ExternalVendorShipmentDTOMapper().map(result)
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.EXTERNAL_SHIPMENT_DETAILS,
      data: responseData,
    });
  }
  if (req.query.type == SHIPMENTS.DOWNLOAD_CERTIFICATE) {
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const data = await shipmentServices.viewTxnCertificate(validationData);
    // const responseData = new ShipmentDTOMapper().map(data.shipment[0], data.products)

    const responseData = new ShipmentDTOMapper().map(
      data.shipment[0],
      data.products
    );
    //const responseData = data.map(result=>new ShipmentDTOMapper().map(data))
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_CERTIFICATE_DETAILS,
      data: responseData,
    });
  }
  if (req.query.type == SHIPMENTS.VIEW) {
    //console.log("KHANS1234")
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const data = await shipmentServices.viewShipment(validationData);
   // console.log('check123',data.products)
    const responseData = new ShipmentDTOMapper().map(
      data.shipment[0],
      data.products
    );
    //console.log("data.shipment[0]",data.shipment[0],"data.products",data.products)
    console.log("responseData", responseData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_VIEW,
      data: responseData,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentCertificate`, {
    filepath: filePath,
  });
};

const extVendorProductUpdate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} extVendorProductUpdate`, {
    filepath: filePath,
  });
  const { userId } = req.user;
  const {
    extVendorShipmentId,
    productId,
    productQty,
    productUom,
    productDescription,
    blendPercentage,
    extVendorShipmentProductId,
  } = req.body;
  const validationData =
    await shipmentValidator.extVendorProductUpdate.validateAsync({
      extVendorShipmentId,
      productId,
      productQty,
      productUom,
      productDescription,
      blendPercentage,
      userId,
      extVendorShipmentProductId,
    });

  const entityData = new ExternalVendorShipmentProductEntityMapper().map(
    validationData
  );

  const result = await shipmentServices.extVendorProductUpdateServices(
    entityData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} extVendorProductUpdate`, {
    filepath: filePath,
  });
};

const extVendorUpdate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} extVendorUpdate`, {
    filepath: filePath,
  });
  const { userId } = req.user;
  const {
    extVendorShipmentId,
    shipmentId,
    invoiceNumber,
    invoiceDate,
    orderNumber,
    shipmentTransportMode,
    shipmentDescription,
    sellerCompanyKeyId,
    sellerCompanyTypeName,
    shipmentDate,
  } = req.body;
  const validationData = await shipmentValidator.extVendorUpdate.validateAsync({
    extVendorShipmentId,
    shipmentId,
    invoiceNumber,
    invoiceDate,
    orderNumber,
    shipmentTransportMode,
    shipmentDescription,
    sellerCompanyKeyId,
    sellerCompanyTypeName,
    shipmentDate,
    userId,
  });

  const entityData = new ExternalVendorShipmentEntityMapper().map(
    validationData
  );

  const result = await shipmentServices.extVendorUpdateServices(entityData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} extVendorUpdate`, {
    filepath: filePath,
  });
};

const getExportDocumentShipmentId = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} getExportDocumentShipmentId`,
    {
      filepath: filePath,
    }
  );
  const validationData =
    await shipmentValidator.getExportDocumentShipmentId.validateAsync(
      req.params
    );
  const result = await shipmentServices.getExportDocumentShipmentIdServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} getExportDocumentShipmentId`,
    {
      filepath: filePath,
    }
  );
};

const updateReversalReceRejShipment = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} updateReversalReceRejShipment`,
    {
      filepath: filePath,
    }
  );
  const validationData =
    await shipmentValidator.updateReversalReceRejShipment.validateAsync(
      req.body
    );
  const result = await shipmentServices.updateReversalReceRejShipmentServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} updateReversalReceRejShipment`,
    {
      filepath: filePath,
    }
  );
};

const updateShipmentProductReceQty = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} updateShipmentProductReceQty`,
    {
      filepath: filePath,
    }
  );
  //this code to merge
  const { userId } = req.user;
  const { shipmentProductId, productQtReceived, productDescription } = req.body;
  const validationData =
    await shipmentValidator.updateShipmentProductReceQty.validateAsync({
      shipmentProductId,
      productQtReceived,
      productDescription,
      userId,
    });

  const entityData = new ShipmentProductEntityMapper().map(validationData);
  //console.log("entityData", entityData);

  const result = await shipmentServices.updateShipmentProductReceQtyServices(
    entityData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} updateShipmentProductReceQty`,
    {
      filepath: filePath,
    }
  );
};

const validateShipmentLotExistence = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} validateShipmentLotExistence`,
    {
      filepath: filePath,
    }
  );
  const validationData =
    await shipmentValidator.shipmentIdValidator.validateAsync(req.params);
  const result = await shipmentServices.validateShipmentLotExistenceServices(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} validateShipmentLotExistence`,
    {
      filepath: filePath,
    }
  );
};

const getShipmentIdByAssetsId = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} getShipmentIdByAssetsId`,
    {
      filepath: filePath,
    }
  );
  const toValidate = {...req.params, orderId: req.query.orderId};
  const validationData =
    await shipmentValidator.getShipmentIdByAssetsId.validateAsync(toValidate);
  const resultFromService = await shipmentServices.getShipmentIdByAssetsIdServices(
    validationData
  );

  let responseData;
  let moduleFlag;
  
  if(resultFromService[0] === 'shipmentTrace'){
    moduleFlag = 'shipments';
    responseData = resultFromService[1].map((shipment) =>
      new ShipmentDTOMapper().map(shipment, shipment.products)
    );
  } else{
    moduleFlag = 'orders'
    responseData = resultFromService[1].map((order) =>
      new OrderDTOMapper().map(order))
  }

  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: [moduleFlag, responseData],
    result: true,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentIdByAssetsId`, {
    filepath: filePath,
  });
};

const getShipmentProductsByOrderId = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} getShipmentProductsByOrderId`,
    {
      filepath: filePath,
    }
  );
  const dataVal = {
    shipmentId: req.params.shipmentId,
    orderId: req.query.orderId,
  };
  const validationData =
    await shipmentValidator.ShipmentProductsByOrderId.validateAsync(dataVal);
  const result = await shipmentServices.getShipmentProductsByOrderIdServices(
    validationData
  );
  const responseData = new ShipmentProductDTOMapper().map(result[0]);
  const viewResult = await shipmentServices.viewShipment(validationData);
  const responseData1 = new ShipmentDTOMapper().map(viewResult.shipment[0]);
  const response = [responseData1, responseData];
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: response,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} getShipmentProductsByOrderId`,
    {
      filepath: filePath,
    }
  );
};

const viewShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewShipment`, {
    filepath: filePath,
  });
  if (req.query.type == SHIPMENTS.PRODUCT_LOTS) {
    // TODO in query
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.getShipmentProductLotsByShipmentId(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_PRODUCTS,
      data: result,
    });
  } else if (req.query.type == SHIPMENTS.EXTERNAL_SHIPMENT) {
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.getExternalShipmentDetails(
      validationData
    );
    // const responseData = new ExternalVendorShipmentDTOMapper().map(result)

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.EXTERNAL_SHIPMENT_DETAILS,
      data: result,
    });
  } else {
    const validationData = await shipmentValidator.viewShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const data = await shipmentServices.viewShipment(validationData);
    
    const responseData = new ShipmentDTOMapper().map(
      data.shipment[0],
      data.products
    );
    //console.log("data.shipment[0]",data.shipment[0],"data.products",data.products)
    //console.log("responseData",responseData)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_VIEW,
      data: responseData,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} viewShipment`, {
    filepath: filePath,
  });
};
`b2`;

const getShipments = async (req, res) => {
  const action = req.query;
  const { companyId, userId } = req.user;
  logger.info(`${LoggerMessages.infoMessages.entered} getShipments`, {
    filepath: filePath,
  });
  if (action.type == SHIPMENTS.COUNT) {
    const validationData =
      await shipmentValidator.getNewShipmentCount.validateAsync(req.query);
    const result = await shipmentServices.getNewShipmentCount(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.NEW_SHIPMENT_COUNT,
      data: result,
    });
  } else if (action.action == SHIPMENTS.DOWNLOAD) {
    const result =
      await shipmentValidator.downloadShipmentsValidator.validateAsync({
        companyId,
        searchText: action.searchText,
        shipmentStatus: action.shipmentStatus,
        birlaProduct: action.birlaProduct,
        blendPercent: action.blendPercent,
        fromDate: action.fromDate,
        toDate: action.toDate,
      });
    let data;
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(
        `${LoggerMessages.infoMessages.entered} downloadIncomingShipments`,
        { filepath: filePath }
      );
      data = await shipmentServices.downloadIncomingShipments(result);
      logger.info(
        `${LoggerMessages.infoMessages.exited} downloadIncomingShipments`,
        { filepath: filePath }
      );
    }
    if (action.type == SHIPMENTS.OUTGOING) {
      logger.info(
        `${LoggerMessages.infoMessages.entered} downloadOutgoingShipments`,
        { filepath: filePath }
      );
      data = await shipmentServices.downloadOutgoingShipments(result);
      logger.info(
        `${LoggerMessages.infoMessages.exited} downloadOutgoingShipments`,
        { filepath: filePath }
      );
    }

    res.status(httpStatus.OK).send({
      success: true,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: data,
    });
  } else {
    const result = await shipmentValidator.getShipmentsValidator.validateAsync({
      companyId,
      searchText: action.searchText,
      fromDate: action.fromDate,
      toDate: action.toDate,
      pageSize: action.pageSize,
      pageNumber: action.pageNumber,
      shipmentStatus: action.shipmentStatus,
      birlaProduct: action.birlaProduct,
      blendPercent: action.blendPercent,
    });
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(
        `${LoggerMessages.infoMessages.entered} getIncomingShipments`,
        { filepath: filePath }
      );
      const [data, totalRecords] = await shipmentServices.getIncomingShipments(
        result
      );
      res.status(httpStatus.OK).send({
        success: true,
        msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
        data: data,
        totalRecords: totalRecords,
      });
      logger.info(
        `${LoggerMessages.infoMessages.exited} getIncomingShipments`,
        { filepath: filePath }
      );
    }
    if (action.type == SHIPMENTS.OUTGOING) {
      logger.info(
        `${LoggerMessages.infoMessages.entered} getOutgoingShipments`,
        { filepath: filePath }
      );
      const [data, totalRecords] = await shipmentServices.getOutgoingShipments(
        result
      );
      res.status(httpStatus.OK).send({
        success: true,
        msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
        data: data,
        totalRecords: totalRecords,
      });
      logger.info(
        `${LoggerMessages.infoMessages.exited} getOutgoingShipments`,
        { filepath: filePath }
      );
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getShipments`, {
    filepath: filePath,
  });
};

const deleteShipmentProductLots = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} deleteShipmentProductLots`,
    { filepath: filePath }
  );
  const { companyId, userId } = req.user;
  const result =
    await shipmentValidator.deleteShipmentProductLotsValidator.validateAsync({
      shipmentId: req.params.shipmentId,
      shipmentProductLotId: req.params.shipmentProductLotId,
      userId,
    });
  await shipmentServices.deleteShipmentProductLots(result);
  res.status(httpStatus.OK).send({
    success: true,
    msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
    data: {
      id: result.productLotId,
    },
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} deleteShipmentProductLots`,
    { filepath: filePath }
  );
};

const createShipment = async (req, res) => {
  const action = req.body;
  // const { userId } = req.user
  const sellerCompanyKeyId = req.user.companyId;
  console.log("createShipment", sellerCompanyKeyId);
  const { companyId, userId } = req.user;
  if (action.type == SHIPMENTS.FOREST) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} generateForestShipment`,
      { filepath: filePath }
    );
    const result =
      await shipmentValidator.generateForestShipmentValidator.validateAsync({
        shipmentId: req.body.shipmentId,
        forestId: req.body.forestId,
        companyId,
        userId,
      });
    await shipmentServices.createForestShipment(result);
    res.status(httpStatus.OK).send({
      success: true,
      msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
      data: 1,
    });
    logger.info(
      `${LoggerMessages.infoMessages.exited} generateForestShipment`,
      { filepath: filePath }
    );
  } else {
    logger.info(`${LoggerMessages.infoMessages.entered} createShipment`, {
      filePath: filePath,
    });
    // const shipmentProductId = req.params.productId;
    const {
      invoiceNumber,
      invoiceDate,
      shipmentTransportMode,
      shipmentDescription,
      buyerCompanyKeyId,
      buyerCompanyBuId,
      sellerCompanyBuId,
      forestCompanyKeyId,
    } = req.body;
    const validationData = await shipmentValidator.createShipment.validateAsync(
      {
        invoiceNumber,
        invoiceDate,
        shipmentTransportMode,
        shipmentDescription,
        buyerCompanyKeyId,
        sellerCompanyKeyId,
        buyerCompanyBuId,
        sellerCompanyBuId,
        forestCompanyKeyId,
        userId,
      }
    );
    const entityData = new ShipmentEntityMapper().map(validationData);
    //console.log("entityData",entityData)
    const result = await shipmentServices.createShipment(entityData);
    // console.log("RESULTS",result)
    //  result.shipmentId=result.shipment_id
    const shipmentId = result.shipment_id;
    result.shipmentId = shipmentId;
    result.orderId = req.body.orderId;
    result.userId = req.user.userId;
    if (req.body.isLinked == 1) {
      await shipmentServices.linkShipment(result);
    }
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_CREATED,
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} createShipment`, {
      filePath: filePath,
    });
  }
};

const getShipmentProducts = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProducts`, { filepath: filePath })
  const validationData = shipmentValidator.getNewShipmentCount.validateAsync(req.query)
  const data = await shipmentServices.getShipmentProducts({sellerCompanyKeyId: req.user.companyId, buyerCompanyKeyId: req.query.buyerCompanyKeyId})
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: data
    })
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProducts`, { filepath: filePath })
}

const getExternalVendorShipment = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} getExternalVendorShipment`,
    { filepath: filePath }
  );
  const result = await shipmentValidator.shipmentIdValidator.validateAsync({
    shipmentId: req.query.shipmentId,
  });
  const data = await shipmentServices.getExternalVendorShipmentFromShipmentId(
    result
  );
  //console.log("DATA", data)
  const responseData = data.map((shipment) =>
    new ExternalVendorShipmentDTOMapper().map(shipment)
  );
  res.status(httpStatus.OK).send({
    success: true,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: responseData,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} getExternalVendorShipment`,
    { filepath: filePath }
  );
};

const addExternalShipmentProduct = async (req, res) => {
  const { companyId, userId } = req.user;
  const result =
    await shipmentValidator.addExternalShipmentProductValidator.validateAsync({
      extVendorShipmentId: req.body.extVendorShipmentId,
      shipmentId: req.body.shipmentId,
      blendPercentage: req.body.blendPercentage,
      productId: req.body.productId,
      productDescription: req.body.productDescription,
      productQty: req.body.productQty,
      productUom: req.body.productUom,
      userId: userId,
    });
  const externalShipmentProduct =
    new ExternalVendorShipmentProductEntityMapper().map(result);
  logger.info(
    `${LoggerMessages.infoMessages.entered} addExternalShipmentProduct`,
    { filepath: filePath }
  );
  const extShipmentProductId =
    await shipmentServices.addExternalShipmentProduct(externalShipmentProduct);
  res.status(httpStatus.OK).send({
    success: true,
    msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
    data: {
      extShipmentProductId,
    },
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} addExternalShipmentProduct`,
    { filepath: filePath }
  );
};

const patchShipment = async (req, res) => {
  const actionQuery = req.query
  const action = req.body.action
  const { companyId, companyTypeId, userId } = req.user
  const { reason, shipmentId, isLinked } = req.body
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipment`, { filepath: filePath })

  if (req.body.action == SHIPMENTS.CANCEL_SHIPMENT) {
    const validationData = await shipmentValidator.cancelShipment.validateAsync(
      { userId, reason, shipmentId, action }
    );
    logger.info(`${LoggerMessages.infoMessages.entered} cancelShipment`, {
      filepath: filePath,
    });

    await shipmentServices.cancelShipmentServices(validationData);
    const invoiceNumber = await shipmentServices.getInvoiceNumberByShipmentId(validationData);

    var emails = await shipmentServices.getShipmentEmailUsersServices({shipmentId});
    if(emails.length == 0) {
      emails = [{email:'greentrack@adityabirla.com'}]
    }
    //console.log(await shipmentServices.getShipmentEmailUsersServices({shipmentId}),"Mail fetch")
    //const emailLists = emails.map((email) => email.email);
    const emailLists = Array.isArray(emails) ? emails.map((email) => email.email) : [];
    console.log("emailList",emailLists)
    console.log("INVOICENUMBER",invoiceNumber)

    let emailData = {

      orderShipment: true, // ADDING KEY
      shipmentType : "Received",
      usrData: req.user,
      companyKeyId: req.user.companyId,
      action: "cancelled",
      subject: EMAIL_SUBJECTS.SHIPMENT_CANCELLED,
      //subject: `Shipment placed: invoice number - ${invoiceNumber || "N/A"}`,
      shipmentId: shipmentId,
      invoiceNumber: invoiceNumber,
      userType: "Buyers",
      cancelReason : reason,
      email: emailLists
    };

   // console.log("emailData",emailData)
    emailController.sendEmail(emailData)
    //console.log("emails",emails)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: invoiceNumber,
    });

  }
  else if (req.body.action == SHIPMENTS.REJECT_SHIPMENT) {
    const validationData = await shipmentValidator.cancelShipment.validateAsync({ userId, reason, shipmentId, action });
    logger.info(`${LoggerMessages.infoMessages.entered} rejectShipment`, { filepath: filePath })
    await shipmentServices.rejectShipmentServices(validationData)
    const invoiceNumber = await shipmentServices.getInvoiceNumberByShipmentId(validationData)

    
    var emails = await shipmentServices.getShipmentEmailUsersServices({shipmentId});
    if(emails.length == 0) {
      emails = [{email:'greentrack@adityabirla.com'}]
    }
    console.log(await shipmentServices.getShipmentEmailUsersServices({shipmentId}),"Mail fetch")
    //const emailLists = emails.map((email) => email.email);
    const emailLists = Array.isArray(emails) ? emails.map((email) => email.email) : [];
    console.log("emailList",emailLists)
    console.log("INVOICENUMBER",invoiceNumber)

    let emailData = {

      orderShipment: true, // ADDING KEY
      shipmentType : "Dispatched",
      usrData: req.user,
      companyKeyId: req.user.companyId,
      action: "rejected",
      subject: EMAIL_SUBJECTS.SHIPMENT_REJECTED,
      //subject: `Shipment placed: invoice number - ${invoiceNumber || "N/A"}`,
      shipmentId: shipmentId,
      invoiceNumber: invoiceNumber,
      userType: "suppliers",
      rejectedReason : reason,
      email: emailLists
    };

    console.log("emailData",emailData)
    emailController.sendEmail(emailData)
    console.log("emails",emails)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: invoiceNumber,
    });

  }

  //else if (req.body.action == SHIPMENTS.PLACE_SHIPMENT) {
     //const validationData = await shipmentValidator.cancelShipment.validateAsync({ userId, reason, shipmentId, action });
    // console.log("action",await shipmentValidator.cancelShipment.validateAsync({ userId, reason, shipmentId, action }));
     //const validationData = await shipmentValidator.placeShipment.validateAsync({ userId, companyId, companyTypeId, isLinked, shipmentId, action });
    // logger.info(`${LoggerMessages.infoMessages.entered} placeShipment`, { filepath: filePath })
    // //const result = await shipmentServices.placeShipmentServices(validationData)
     //const invoiceNumber = await shipmentServices.placeShipmentServices(validationData);
    // console.log(await shipmentServices.placeShipmentServices(validationData),"service")
    //const emails = await shipmentServices.getShipmentEmailUsersServices({shipmentId});
    // console.log(await shipmentServices.getShipmentEmailUsersServices({shipmentId}),"Mail fetch")
    // //const emailLists = emails.map((email) => email.email);
    // const emailLists = Array.isArray(emails) ? emails.map((email) => email.email) : [];
    // console.log("emailList",emailLists)
    // console.log("INVOICENUMBER",invoiceNumber)
    // let emailData = {

    //   orderShipment: true, // ADDING KEY
    //   usrData: req.user,
    //   companyKeyId: req.user.companyId,
    //   action: "shipped",
    //   subject: EMAIL_SUBJECTS.SHIPMENT_PLACED,
    //   //subject: `Shipment placed: invoice number - ${invoiceNumber || "N/A"}`,
    //   shipmentId: shipmentId,
    //   invoiceNumber: invoiceNumber,
    //   userType: "Buyers",
    //   email: emailLists
    // };
    
    // console.log("emailData",emailData)
    // emailController.sendEmail(emailData)
    // console.log("emails",emails)

  //  const result = await shipmentServices.placeShipmentServices(validationData)
  //   if(result) {
  //   const registerShipment = await shipmentServices.registerShipmentsForblockChain(validationData)
  //   }
  //  console.log("result", result)
    // res.status(httpStatus.OK).send({
    //   error: 0,
    //   msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
    //   data: invoiceNumber,
    // });
  //}

  else if (req.body.action == SHIPMENTS.PLACE_SHIPMENT) {
    const validationData = await shipmentValidator.placeShipment.validateAsync({ userId, companyId, companyTypeId, isLinked, shipmentId, action });
    logger.info(`${LoggerMessages.infoMessages.entered} placeShipment`, { filepath: filePath })
    const result = await shipmentServices.placeShipmentServices(validationData)
  
  console.log(result,"resultt")
  if(result) {

      const registerShipment = await shipmentServices.registerShipmentsForblockChain(validationData)
      const invoiceNumber = await shipmentServices.getInvoiceNumberByShipmentId(validationData);
      console.log(invoiceNumber,"Invoice Numberr")
      var emails = await shipmentServices.getShipmentEmailUsersServices({shipmentId});
      if(emails.length == 0) {
        emails = [{email:'greentrack@adityabirla.com'}]
      }
      //const emailLists = emails.map((email) => email.email);
      const emailLists = Array.isArray(emails) ? emails.map((email) => email.email) : [];
      console.log("emailList",emailLists)
      console.log("INVOICENUMBER",invoiceNumber)
      let emailData = {
  
        orderShipment: true, // ADDING KEY
        usrData: req.user,
        companyKeyId: req.user.companyId,
        action: "shipped",
        subject: EMAIL_SUBJECTS.SHIPMENT_PLACED,
        //subject: `Shipment placed: invoice number - ${invoiceNumber || "N/A"}`,
        shipmentId: shipmentId,
        invoiceNumber: invoiceNumber,
        userType: "Buyers",
        email: emailLists
      };
      
      console.log("emailData",emailData)
      emailController.sendEmail(emailData)
      console.log("emails",emails)
  }
  // if(result) {
    //       await shipmentServices.registerShipmentsForblockChain(validationData)
    // }
  //  console.log("result", result)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SENT_SUCCESS_MESSAGE,
      data: result,
    });
  }


 

  else if (req.body.action == SHIPMENTS.REVERSAL) {
    const validationData = await shipmentValidator.cancelShipment.validateAsync({ userId, reason, shipmentId, action });
    logger.info(`${LoggerMessages.infoMessages.entered} reversalShipment`, { filepath: filePath })

    const result = await shipmentServices.updateReversalReceRejShipmentServices(
      validationData
    );
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if (actionQuery.type == SHIPMENTS.BULK && req.body.receive == true) {
    logger.info(
      `${LoggerMessages.infoMessages.entered} receiveMultipleShipment`,
      { filepath: filePath }
    );
    const result =
      await shipmentValidator.receiveMultipleShipmentValidator.validateAsync({
        shipmentIds: req.body.shipmentIds,
        userId,
      });
    const data = await shipmentServices.receiveMultipleShipment(result);
    res.send({
      success: true,
      msg: SHIPMENTS.RECEIVED_SUCCESS_MESSAGE,
      data: data,
    });
    logger.info(
      `${LoggerMessages.infoMessages.exited} receiveMultipleShipment`,
      { filepath: filePath }
    );
  }
  // else if (req.body.action == SHIPMENTS.LINK) {
  //   const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync({action,shipmentId: req.params.shipmentId,orderId: req.params.orderId,userId});
  //   const result = await shipmentServices.linkShipment(validationData);
  //   res.status(httpStatus.OK).send({
  //     error: 0,
  //     msg: SHIPMENTS.SHIPMENT_LINK,
  //     data: result,
  //   });
  // }
  // else if (req.body.action == SHIPMENTS.UNLINK) {
  //   //console.log("HERE",req.body)
  //   const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync({action,shipmentId: req.params.shipmentId,orderId: req.params.orderId,userId});
  //   const result = await shipmentServices.unlinkShipment(validationData);
  //   res.status(httpStatus.OK).send({
  //     error: 0,
  //     msg: SHIPMENTS.SHIPMENT_UNLINK,
  //     data: result[0],
  //   });
  // }
  // else {
  //   const validationData = await shipmentValidator.patchShipment.validateAsync(req.body);
  //   const result = await shipmentServices.patchShipment(validationData);
  //   res.status(httpStatus.OK).send({
  //     error: 0,
  //     msg: SHIPMENTS.PATCH_SHIPMENT,
  //     data: result,
  //   });
  // }

  logger.info(`${LoggerMessages.infoMessages.exited} patchShipment`, {
    filepath: filePath,
  });
};



const patchShipmentById = async (req, res) => {
  const action = req.body;
  const receive = req.body;
  const { companyId, userId } = req.user;
  console.log("linkShipment", req.params);
  console.log("linkShipment", SHIPMENTS.TRUE);
  if (req.body.action == SHIPMENTS.LINK) {
    logger.info(`${LoggerMessages.infoMessages.entered} linkShipment`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.linkUnlinkShipment.validateAsync({
        action,
        shipment_id: req.params.shipmentId,
        orderId: req.body.orderId,
        userId,
      });
    const result = await shipmentServices.linkShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_LINK,
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} linkShipment`, {
      filepath: filePath,
    });
  } else if (req.body.action == SHIPMENTS.UNLINK) {
    logger.info(`${LoggerMessages.infoMessages.entered} unLinkShipment`, {
      filepath: filePath,
    });
    console.log("HERE", req.body);
    const validationData =
      await shipmentValidator.linkUnlinkShipment.validateAsync({
        action,
        shipment_id: req.params.shipmentId,
        orderId: req.body.orderId,
        userId,
      });
    console.log("here");
    const result = await shipmentServices.unlinkShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_UNLINK,
      data: result[0],
    });
    logger.info(`${LoggerMessages.infoMessages.exited} unLinkShipment`, {
      filepath: filePath,
    });
  } else if (req.body.receive === SHIPMENTS.TRUE) {
    console.log("HERE", receive);
    logger.info(`${LoggerMessages.infoMessages.entered} receiveShipment`, {
      filepath: filePath,
    });
    const result =
      await shipmentValidator.receiveShipmentValidator.validateAsync({
        receive: req.body.receive,
        shipmentId: req.params.shipmentId,
        shipmentProducts: req.body.shipmentProducts,
        userId,
      });
    const data = await shipmentServices.receiveShipmentById(result);
    res.status(httpStatus.OK).send({
      success: true,
      msg: SHIPMENTS.RECEIVED_SUCCESS_MESSAGE,
      data: data,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} receiveShipment`, {
      filepath: filePath,
    });
  } else {
    logger.info(`${LoggerMessages.infoMessages.entered} readShipment`, {
      filepath: filePath,
    });
    const validationData = await shipmentValidator.patchShipment.validateAsync({
      shipmentId: req.params.shipmentId,
    });
    const result = await shipmentServices.patchShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.PATCH_SHIPMENT,
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} readShipment`, {
      filepath: filePath,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentById`, {
    filepath: filePath,
  });
};

const deleteShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipment`, {
    filepath: filePath,
  });
  const shipmentId = req.params.shipmentId;
  const { userId } = req.user;
  const validationData = await shipmentValidator.deleteShipment.validateAsync({
    shipmentId,
    userId,
  });
  const result = await shipmentServices.deleteShipment(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_DELETED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipment`, {
    filepath: filePath,
  });
};
const addShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProduct`, { filepath: filePath })
  const shipmentId = req.params.shipmentId
  const { userId } = req.user
  const { shipmentProductLotNo, productId, productDescription, productQty, productUom, blendPercentage, mpg, glm, fabricGsm, fabricWidth, epi, ppi, gpg, gauge, yarnCount, diameter, stitchLength, courseLength, selectedProcess, processLossGarmenter, processLossFfm, processLossGfm, processLossSpinner, processLossFlatknitting } = req.body
  const validationData = await shipmentValidator.addShipmentProduct.validateAsync({ shipmentId, shipmentProductLotNo, productId, productDescription, productQty, productUom, blendPercentage, userId, mpg, glm, fabricGsm, fabricWidth, epi, ppi, gpg, gauge, yarnCount, diameter, stitchLength, courseLength, selectedProcess, processLossGarmenter, processLossFfm, processLossGfm, processLossSpinner, processLossFlatknitting });
  const result = await shipmentServices.addShipmentProduct(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.ADDED_SHIPMENT_PRODUCT,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} addShipmentProduct`, {
    filepath: filePath,
  });
};

const deleteShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentProduct`, {
    filepath: filePath,
  });
  const shipmentId = req.params.shipmentId;
  const shipmentProductId = req.params.productId;
  const { userId } = req.user;
  const validationData =
    await shipmentValidator.deleteShipmentProduct.validateAsync({
      shipmentId,
      shipmentProductId,
      userId,
    });
  // validationData.userId = req.user.userId;
  const result = await shipmentServices.deleteShipmentProduct(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_PRODUCT_DELETED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentProduct`, {
    filepath: filePath,
  });
};

const createExtShipment = async (req, res) => {
  const { userId } = req.user;
  const companyKeyId = req.user.companyId;
  console.log(companyKeyId);
  logger.info(`${LoggerMessages.infoMessages.entered} createExtShipment`, {
    filePath: filePath,
  });
  const {
    shipmentId,
    invoiceNumber,
    invoiceDate,
    orderNumber,
    shipmentTransportMode,
    shipmentDescription,
    sellerCompanyKeyId,
    sellerCompanyTypeName,
    shipmentDate,
    buyerCompanyKeyId,
  } = req.body;
  const validationData =
    await shipmentValidator.createExtShipment.validateAsync({
      shipmentId,
      invoiceNumber,
      invoiceDate,
      orderNumber,
      shipmentTransportMode,
      shipmentDescription,
      companyKeyId,
      sellerCompanyKeyId,
      sellerCompanyTypeName,
      shipmentDate,
      userId,
      buyerCompanyKeyId,
    });

  const entityData = new ExternalVendorShipmentEntityMapper().map(
    validationData
  );
  console.log("here2");
  const extVendorShipmentId = await shipmentServices.createExtShipment(
    entityData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.EXTERNAL_SHIPMENT_CREATED,
    data: {
      extVendorShipmentId,
    },
  });
  logger.info(`${LoggerMessages.infoMessages.exited} createExtShipment`, {
    filePath: filePath,
  });
};

const viewExtShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, {
    filePath: filePath,
  });
  const shipmentProductId = req.params.productId;
  const validationData = await shipmentValidator.viewExtShipment.validateAsync({
    shipmentProductId,
  });
  const result = await shipmentServices.viewExtShipment(validationData);
  const responseData = result.map((shipment) =>
    new ExternalVendorShipmentProductDTOMapper().map(shipment)
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_VIEW,
    data: responseData,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, {
    filePath: filePath,
  });
};

const viewExtShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipmentProduct`, {
    filePath: filePath,
  });
  const shipmentProductId = req.params.productId;
  const validationData = await shipmentValidator.viewExtShipment.validateAsync({
    shipmentProductId,
  });
  const result = await shipmentServices.viewExtShipmentProduct(validationData);
  const responseData = result.map((shipment) =>
    new ExternalVendorShipmentProductDTOMapper().map(shipment)
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_VIEW,
    data: responseData,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipmentProduct`, {
    filePath: filePath,
  });
};

// const viewTxnCertificate = async (req,res) =>{
//   logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, {filePath:filePath})
//   const shipmentId = req.params.id;
//   //console.log("shipmentId",shipmentId)
//   const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId});
//   const result = await shipmentServices.viewTxnCertificate(validationData)
//   res.status(httpStatus.OK).send({
//       error:0,
//       msg:"successfully the details for external shipment",
//       data:result,
//   });
//   logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, {filePath:filePath})
// }
const getUom = async (req, res) => {
  const id = req.params.id;
  const unitMapType = req.query.type;
  const companyKeyId = req.user.companyId;
  logger.info(`${LoggerMessages.infoMessages.entered} getUom`, {
    filepath: filePath,
  });
  const result = await shipmentServices.getUom({
    id,
    unitMapType,
    companyKeyId,
  });
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: SHIPMENTS.UOM_LIST, data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getUom`, {
    filepath: filePath,
  });
};
const getBuyerCompanies = async (req, res) => {
  const companyKeyId = req.user.companyId;
  const companyTypeId = req.user.companyTypeId;
  const isDummy = req.user.isDummy; // Adding isDummy key for excluding dummy users for real users login only - Changes made on: 02.05.25
  logger.info(`${LoggerMessages.infoMessages.entered} getBuyerCompanies`, {
    filepath: filePath,
  });
  const result = await shipmentServices.getBuyerCompanies({ companyKeyId, companyTypeId, isDummy }); // Adding isDummy key for excluding dummy users for real users login only - Changes made on: 02.05.25
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: SHIPMENTS.GET_BUYER, data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getBuyerCompanies`, {
    filepath: filePath,
  });
};
const getCompanyBu = async (req, res) => {
  const companyKeyId = req.user.companyId;
  logger.info(`${LoggerMessages.infoMessages.entered} getCompanyBu`, {
    filepath: filePath,
  });
  const result = await shipmentServices.getCompanyBu({ companyKeyId });
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: SHIPMENTS.GET_COMPANY_BU, data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getCompanyBu`, {
    filepath: filePath,
  });
};
const getBuyerOrders = async (req, res) => {
  const action = req.query;
  const companyKeyId = req.user.companyId;
  logger.info(`${LoggerMessages.infoMessages.entered} getBuyerOrders`, {
    filepath: filePath,
  });
  const validationData = await shipmentValidator.getBuyerOrders.validateAsync({
    companyKeyId,
    buyerCompanyKeyId: action.buyerCompanyKeyId,
    searchText: action.searchText,
    fromDate: action.fromDate,
    toDate: action.toDate,
    pageSize: action.pageSize,
    pageNumber: action.pageNumber,
  });
  const [result, totalRecords] = await shipmentServices.getBuyerOrders(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.GET_COMPANY_BU,
    data: result,
    totalRecords: totalRecords,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getBuyerOrders`, {
    filepath: filePath,
  });
};

const deleteStockLotsByShipmentProductId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentProductLots`, { filepath: filePath })
  const { companyId, userId } = req.user
  const result = await shipmentValidator.deleteStockLotsByShipmentProductId.validateAsync({ shipmentProductId: req.params.shipmentProductId, userId })
  await shipmentServices.deleteStockLotsByShipmentProductId(result)
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
      data: result
    })
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentProductLots`, { filepath: filePath })
}

const deleteShipmentAllProductsAndLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentAllProductsAndLots`, { filepath: filePath })
  const shipmentId = req.params.shipmentId;
  const { userId } = req.user
  const validationData = await shipmentValidator.deleteShipment.validateAsync({ shipmentId, userId });
  // validationData.userId = req.user.userId;
  const result = await shipmentServices.deleteShipmentAllProductsAndLots(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_PRODUCTS_AND_LOTS_DELETED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentAllProductsAndLots`, { filepath: filePath })
};

// Controller to check for the duplicate Invoice Number for create and update Shipment
const checkDuplicateInvoiceNumber = async (req, res) => {
  logger.info(
    `${LoggerMessages.infoMessages.entered} checkDuplicateInvoiceNumber`,
    { filepath: filePath }
  );
  req.query.sellerCompanyId = req.user.companyId;
  const validationData =
    await shipmentValidator.checkDuplicateInvoiceNumber.validateAsync(
      req.query
    );
  const result = await shipmentServices.checkDuplicateInvoiceNumber(
    validationData
  );
  res.status(httpStatus.OK).send({
    error: 0,
    data: result,
  });
  logger.info(
    `${LoggerMessages.infoMessages.exited} checkDuplicateInvoiceNumber`,
    { filepath: filePath }
  );
};

const uploadShipmentQADocument = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} uploadShipmentQADocument`, {
    filepath: filePath,
  });
  const { shipmentId, documentName, documentFileName } = req.body;
  const { userId } = req.user;
  const validationData =
    await shipmentValidator.uploadShipmentQADocument.validateAsync({ shipmentId, documentName, documentFileName, userId });
  const result = await shipmentServices.uploadShipmentQADocument(validationData);
  res.status(httpStatus.OK).send({
    error: result,
    msg: result ? 'Document already exists' : SHIPMENTS.DOCUMENT_UPLOAD_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} uploadShipmentQADocument`, {
    filepath: filePath,
  });
};

const cancelShippedShipments = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} cancelShippedShipments`, { filepath: filePath })

    await shipmentServices.revertStockCancelShipments();

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
      data: 1,
    });
  logger.info(`${LoggerMessages.infoMessages.exited} cancelShippedShipments`, {
    filepath: filePath,
  });
};

export default {
  getShipments, viewShipment, patchShipment, deleteShipment, addShipmentProduct, deleteShipmentProduct, createExtShipment,
  viewExtShipment, createShipment, patchShipmentById, getExternalVendorShipment, addExternalShipmentProduct, deleteShipmentProductLots, createShipment, getShipmentProducts
  , shipmentTraceByOrderId, getShipmentIdByInvoiceNumber, checkProductLotsDuplicate, uploadShipmentCsv,
  updateReturnShipmentStock, patchShipmentProductLot, extVendorProductUpdate, extVendorUpdate, getExportDocumentShipmentId,
  updateReversalReceRejShipment, updateShipmentProductReceQty, validateShipmentLotExistence, getShipmentIdByAssetsId,
  getShipmentProductsByOrderId, getShipmentById, cancelShippedShipments, patchShipmentProduct, updateShipment, addShipmentProductLots
  , deleteExtVendorShipment, deleteExtVendorShipmentProduct, getShipmentProductId, shipmentLots, getUom, patchShipmentDocument, getBuyerCompanies, getCompanyBu//getNewShipmentCount shipmentLots
  , getBuyerOrders, viewExtShipmentProduct, deleteStockLotsByShipmentProductId, deleteShipmentAllProductsAndLots, checkDuplicateInvoiceNumber, uploadShipmentQADocument
};
//deleteExtVendorShipment,deleteExtVendorShipmentProduct,getShipmentProductId,shipmentLots
