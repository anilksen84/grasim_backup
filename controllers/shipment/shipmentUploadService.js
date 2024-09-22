import { getNextIdToInsert, getStatus } from "../../helpers/commonFunctions.js";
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
  validateProductStockLots,
} from "./MassBalancingFunction.js";
import processLossDAO from "../processLoss/processLossDAO.js";





const generateShipmentAutoOrder = async (results) => {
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
  await sequelize.transaction(async (t) => {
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
  });
};


const placeShipmentCsvServices = async (value) => {
  const userId = value.userId;
  const shipmentId = value.shipmentId;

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

    await shipmentDAO.updateShipmentStatus({ userId, shipmentId });
  }
};

const addShipmentProductLotsCsvServices = async (value) => {
  const shipmentProductId = value.shipmentProductId;
  const companyKeyId = value.companyId;
  const stockLotId = value.stockLotId;
  const consumeProductQty = value.consumeProductQty;
  const userId = value.userId;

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

      const totalQty =
        Number(totalConsumeProductQty) + Number(consumeProductQty);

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
  const stockLotProductId = await shipmentDAO.getStockLotProductId({
    stockLotId,
  });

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

    return shipmentProductLotId;
  }
};



const getShipmentProductIdCsvServices = async (value) => {
  const checkExist = await shipmentDAO.getShipmentProductCsvId(value);

  return checkExist;
};


const getShipmentIdByInvoiceNumberCsvServices = async (value) => {
  console.log("value", value);
  const shipmentId = await shipmentDAO.getShipmentIdByInvoiceNumberCsv(value);
  console.log("shipmentIdTest", shipmentId);
  return shipmentId;
};



const validateProductByProductname = async (value) => {
  console.log("jump", value);
  const vCompanyType = await shipmentDAO.getVCompanyType(value);

  const productTypeId = await shipmentDAO.getProductTypeId(value);

  const vProductTypeId = await shipmentDAO.getVproductTypeId({
    companyKeyId: value.companyKeyId,
    productTypeId: productTypeId,
  });
  console.log("vProductTypeId", vProductTypeId);
  if (vProductTypeId > 0) {
    if (vCompanyType != "BR") {
      value.companyKeyId = null;
    }

    const checkExist = await shipmentDAO.getProductCountByProductName({
      vProductTypeId: vProductTypeId,
      companyKeyId: value.companyKeyId,
      productName: value.productName,
    });
console.log('productCheck',checkExist)
    if (checkExist > 0) {
      const productDetails = await shipmentDAO.getProductIdByProductName({
        vProductTypeId: vProductTypeId,
        companyKeyId: value.companyKeyId,
        productName: value.productName,
      });

      return [productDetails.product_id, productDetails.product_uom, productDetails.product_type_id];
    } else {
      return [0, 0, 0];
    }
  } else {
    return [0, 0, 0];
  }
};

// New code for Shipment CSV

const calculateMinMaxQty = async (value) => {

  // Shivani Logic started
  const processLoss = await processLossDAO.getDefinedProcessLoss();
  let processLossDict = {};
  processLoss.map((item) => {
    processLossDict[item["process_name"]] = parseFloat(
      item["process_loss"]
    );
  });
  //console.log("processLossDict", processLossDict);

  const products =
    await shipmentDAO.getProductAndLotsDataGroupByConsumedLotProductId(value.shipmentId);
  console.log('productsCheck', products)
  let errors = []
  // errorCount = 0;
  products.map((product) => {
    product.mpg = value.mpg;
    product.fabric_gsm = value.gsm;
    product.fabric_width = value.fabric_width;
    const [minQty, maxQty] = validateProductStockLot(
      product,
      processLossDict
    );
    // console.log('minQty', minQty)consumeProductQty
    // if (
    //   product.total_consumed_qty < minQty ||
    //   product.total_consumed_qty > maxQty
    // ) {

      if (
        value.consumeProductQty < minQty ||
        value.consumeProductQty > maxQty
      ) {

      //error[product["shipment_product_id"]] = [minQty, maxQty];
     // errors = [minQty, maxQty];
      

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

  const productCount = productDetails[0].product_count

  //const productUnit = productDetails[0].product_uom

  const minBlend = value.blendPercentage - 2;
  const maxBlend = value.blendPercentage + 2;


  const consumeProductCount = await shipmentDAO.getStockLotsByProductId({
    companyKeyId: value.companyKeyId,
    productId: value.consumeProductId,
    companyId: value.companyId,
    minBlend: minBlend,
    maxBlend: maxBlend,
    productCount: productCount
  });

  if (consumeProductCount < 1) {
    return 0
  }

  return 1
}

const processSelectionProduct = async (value) => {
  let processType
  let result = 0
  if (value.process_selection == 'Garment manufacturing' && value.productTypeId == 5) {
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
  if (value.process_selection == 'Garment manufacturing' && value.consumeProductTypeId == 4) {
    processType = "GM"
    result = 1
  }
  if (value.process_selection == 'Finished fabric manufacturing' && value.consumeProductTypeId >= 3 && value.consumedProductTypeId < value.productTypeId) {
    processType = "GM,FFM"
    result = 1
  }
  if (value.process_selection == 'Greige fabric manufacturing' && value.consumeProductTypeId >= 2 && value.consumedProductTypeId < value.productTypeId) {
    processType = "GM,FFM,GFM"
    result = 1
  }
  if (value.process_selection == 'Spinning' && value.productTypeId >= 1 && value.consumeProductTypeId < value.productTypeId) {
    processType = "GM,FFM,GFM,SPG"
    result = 1
  }

  return result

}

const uploadShipmentServices = async (value, companyId, userId) => {
  console.log('start', value);

  //const checkExists = data1.length;
  await sequelize.query(`BEGIN`);
  const errors = [];

  const checkExists = value.shipmentEntities.length;
  const data1 = value.shipmentEntities;

  if (checkExists < 1) {
    var err_message = "Please fill all required fields";
    err_message = { err_message };
    errors.push(err_message);
  }

  console.log("length", data1);

  if (checkExists > 0) {
    for (let i = 0; i < checkExists; i++) {
      const rowcount = i + 2;
      const order_status = 0;
      let mpg = null
      let glm = null
      let gsm = null
      let fabric_width = null
      let epi = null
      let ppi = null

      const companyTypeVal = await shipmentDAO.getCompanyType({
        companyKeyId: companyId,
      });

      const companyType = companyTypeVal.company_type_id

      let companyTypeName = companyTypeVal.company_type_name

      const buyerCompanyId = await shipmentDAO.getBuyerCompanyId({
        buyerName: data1[i].buyer_name,
      });
      //console.log('buyerCompanyId',buyerCompanyId)

      //const data4 = await sequelize.query(`select count(*) as checkexist13  from  vw_companies WHERE company_name='${supplier_companyname}'`);

      if (buyerCompanyId < 1) {


        const err_message =
          "Row no # " +
          rowcount +
          " Company does not exists for invoice order # " +
          data1[i].invoice_number;
        // console.log('buyer1 ', err_message)

        errors.push({ err_message });
      }

      
      const data6 = await sequelize.query(
        `select fn_is_selected_buyer_company_valid('${companyId}', '${buyerCompanyId}') as result`
      );

      const b_result = data6[0][0].result;

      if (b_result == 0) {

        let buyerAllowed = ''
        if(companyType == 5){
           buyerAllowed = "Brand, Buying House"
        }
        if(companyType == 4){
           buyerAllowed = "Garment Manufacturer"
        }

        if(companyType == 3){
           buyerAllowed = "Finish Fabric Manufacturer"
        }
        if(companyType == 2){
          buyerAllowed = "Greige Fabric Manufacturer"
       }


      const err_message =
        "Row no # " +
        rowcount +
        " Please note: As a "+ companyTypeName + " you can only ship to "+ buyerAllowed +" entities. Please check and retry.  # " +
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

      if (companyType == 10) {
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

      const buyerCompanybuId = 0
      //await shipmentDAO.getBuyerCompanyBuId({
      //   companyId: companyId,
      // });

      // console.log("buyerCompanybuId", buyerCompanybuId);

      const sellerCompanybuId = 0
      // await shipmentDAO.getSellerCompanyBuId({
      //   sellerUnit: data1[i].seller_unit,
      //  });

      //console.log("sellerCompanybuId", sellerCompanybuId);

      var shipmentId = await getShipmentIdByInvoiceNumberCsvServices({
        invoiceNumber: data1[i].invoice_number,
        companyKeyId: companyId,
      });

      console.log("shipmentId1", shipmentId);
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
          seller_company_bu_id: sellerCompanybuId,
          buyer_company_bu_id: buyerCompanybuId,
          linked_forest_key_id: linkedForestId,
          created_by: userId,
        });
      }

      if (shipmentId > 0) {
        const productVal = await validateProductByProductname({
          companyKeyId: companyId,
          productName: data1[i].product,
        });

        const productId = productVal[0]
        const productUom = productVal[1]
        const productTypeId = productVal[2]

        console.log("shipANIL", productId);
        console.log("shipANIL1", productUom);

        if (data1[i].buyer_order_number != "") {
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
              " The shipped product does not match with the order product ";
            errors.push({ err_message });
          }
        }

        if (productId > 0) {
          if (data1[i].blend_percentage == "") {
            data1[i].blend_percentage = 100;
          }

          var shipmentProductId = await getShipmentProductIdCsvServices({
            shipmentId: shipmentId,
            productId: productId,
            productQty: data1[i].product_quantity,
          });
          value.shipmentId = shipmentId;
          value.productId = productId;
          // const shipmentProductId = 0

          if (shipmentProductId == 0) {
            const addShipmentProduct =
              await shipmentDAO.getShipmentProductIdByProduct(value);
            if (addShipmentProduct.length != 0) {
              const err_message =
                "Row no # " + rowcount + " Product Already Exists # ";
              errors.push({ err_message });
              // throw new APIError(httpStatus.CONFLICT, shipmentMessage.error.productExist);
            } else {
              console.log("here07", shipmentProductId);

              shipmentProductId = await addShipmentProductCsv({
                shipmentId: shipmentId,
                productLotNumber: data1[i].product_lot_number,
                seller_company_key_id: companyId,
                blendPercentage: data1[i].blend_percentage,
                productId: productId,
                productDescription: data1[i].product_description,
                productQty: data1[i].product_quantity,
                // productQty: data1[i].product_quantity,
                productUom: productUom,
                userId: userId,
              });
              console.log("here1234", shipmentProductId);
            }
          }

          if (shipmentProductId > 0) {
            const checkExist4 = value.getByInvoiceNumber(
              data1[i].invoice_number
            );

            console.log("testHere", checkExist4.length);

            if (checkExist4.length > 1) {
              if (
                  data1[i].buyer_order_number != ""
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

            const checkExist6 =
              await value.getByInvoiceNumberWithBuyerOrderNull(
                data1[i].invoice_number
              );

            if (checkExist6.length > 1) {
              if (data1[i].buyer_order_number == "") {
                const checkExist7 = await value.getBuyerOrderNull(
                  data1[i].buyer_order_number
                );

                if (checkExist6.length != checkExist7.length) {
                  const err_message =
                    "Row no # " +
                    rowcount +
                    " Only one PO can be linked against an invoice number. Please check and update # " +
                    data1[i].invoice_number;
                  errors.push({ err_message });
                  // const errorInsert = await errorInsertService(err_message, error_id, user_id);
                }
              }
            }

            var supplierComapnyId = 0;

            if (
              data1[i].supplier_name != null ||
              data1[i].supplier_name != ""
            ) {
              supplierComapnyId = await shipmentDAO.getSupplierCompanyId({
                suppliername: data1[i].supplier_name,
              });

              if (supplierComapnyId == 0) {
                var err_message =
                  "Row no # " +
                  rowcount +
                  " Supplier name does not exists for received invoice order # " +
                  data1[i].received_invoice_number;
                errors.push({ err_message });
                //const errorInsert = await errorInsertService(err_message, error_id, user_id);
              }
            }

            if (
                data1[i].received_invoice_number != ""
            ) {

              const receivedShipmentId =
                await shipmentDAO.getReceivedShipmentId({
                  suppliercompanyid: supplierComapnyId,
                  receivedinvoicenumber: data1[i].received_invoice_number,
                });

              if (receivedShipmentId > 0) {
                const consumePro = await validateProductByProductname({
                  companyKeyId: supplierComapnyId,
                  productName: data1[i].consumed_product,
                });

                const consumeProductId = consumePro[0]
                const consumeProductTypeId = consumePro[2]
                let consumeProductUnit = consumePro[1]

                /*  HERE WE NEED TO ADD LOGIC */

                console.log('WeChecked', consumeProductTypeId)
                console.log('WeChecked1', data1[i].process_selection)

                if (companyType == 5) {
                  consumeProductUnit = 'Meters'
                  mpg = data1[i].mtr_per_garment
                  glm = data1[i].grams_per_linear_mtr

                  if ((data1[i].process_selection !== 'Garment manufacturing') && (data1[i].process_selection !== 'Finished fabric manufacturing')) {
                    const err_message =
                      "Row no # " +
                      rowcount +
                      " Process Selection should be Garment manufacturing or  Finished fabric manufacturing for Company #Garment Manufacture";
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

                if (companyType == 9) {

                  mpg = data1[i].mtr_per_garment
                  glm = data1[i].grams_per_linear_mtr
                  ppi = data1[i].picks_per_inch
                  epi = data1[i].ends_per_inch
                  fabric_width = data1[i].fabric_width
                  gsm = data1[i].gram_per_sqr_mtr



                  const processSelection = await processSelectionProduct({ process_selection: data1[i].process_selection, productTypeId: productTypeId })

                  if (processSelection == 0) {

                    const err_message =
                      "Row no # " +
                      rowcount +
                      "Please select correct process";
                    errors.push({ err_message });

                  }


                }

                if (companyType == 4) {
                  ppi = data1[i].picks_per_inch
                  epi = data1[i].ends_per_inch
                  fabric_width = data1[i].fabric_width
                  gsm = data1[i].gram_per_sqr_mtr
                  consumeProductUnit = 'Meters'
                }
                if (companyType == 3) {
                  ppi = data1[i].picks_per_inch
                  epi = data1[i].ends_per_inch
                  fabric_width = data1[i].fabric_width
                  gsm = data1[i].gram_per_sqr_mtr
                  consumeProductUnit = 'Kg'
                }


                if (consumeProductId > 0) {

                  if (companyType == 5) {

                    if (data1[i].process_selection !== 'Garment manufacturing' && data1[i].process_selection !== 'Finished fabric manufacturing') {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Process Selection should be Garment manufacturing or  Finished fabric manufacturing for Company #Garment Manufacture";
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

                  if (companyType == 9) {


                    const processSelection = await processSelectionConsumeProduct({ process_selection: data1[i].process_selection, productTypeId: productTypeId })

                    if (processSelection == 0) {

                      const err_message =
                        "Row no # " +
                        rowcount +
                        "Please select correct process";
                      errors.push({ err_message });

                    }


                  }


                  // Check stock product with blend and product count

                  const checkStockProduct = await checkStockAddedCorrectly({
                    companyKeyId: companyId,//supplierComapnyId,
                    consumeProductId: consumeProductId,
                    productId: productId,
                    companyId: companyId,
                    blendPercentage: data1[i].blend_percentage
                  });

                  if (checkStockProduct == 0) {
                    const err_message =
                      "Row no # " +
                      rowcount +
                      " Stock not found with Consumed Product Name # " + shipData[i].consumed_product;
                    errors.push({ err_message });
                  }


                  // end logic here


                  const stockLotId = await shipmentDAO.getStockLotId({
                    receivedShipmentId: receivedShipmentId,
                    consumeProductId: consumeProductId,
                    companyKeyId: companyId,
                  });

                  if (stockLotId > 0) {
                    console.log("hr2", data1[i].consumed_quantity);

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
                        stockLotId: stockLotId,
                        consumeProductQty: data1[i].consumed_quantity,
                        userId: userId,
                      });

                    console.log('WeChecked', consumeProductTypeId)
                    console.log('WeChecked111', data1[i].process_selection)
                    //Shivani Logic



                    const checkStockProduct = await calculateMinMaxQty({
                      companyKeyId: companyId,//supplierComapnyId,
                      shipmentId: shipmentId,
                      companyId: companyId,
                      mpg: mpg,
                      glm: glm,
                      ppi: ppi,
                      epi: epi,
                      fabric_width: fabric_width,
                      gsm: gsm,
                      blendPercentage: data1[i].blend_percentage,
                      consumeProductQty: data1[i].consumed_quantity
                    });

                    console.log('MinMax', checkStockProduct.length)

                    if (checkStockProduct.length > 0) {


                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Consumed Quantity must be between # " + checkStockProduct[0].toFixed(3) + " " + consumeProductUnit + " and # " + checkStockProduct[1].toFixed(3) + " " + consumeProductUnit;
                      errors.push({ err_message });
                    }


                    if (shipmentProductlotId == -1) {
                      const err_message =
                        "Row no # " +
                        rowcount +
                        " Stock Product Consume Qty is same or less to Product Qty for consume product # " +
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
                      " Found issue in validation of consume product # " +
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

            if (data1[i].buyer_order_number != "") {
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
              const autoOrderNumber = await orderServices.generateOrder(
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
          } else {
            const err_message =
              "Row no # " + rowcount + " Found issue in product addition";
            errors.push({ err_message });
            //const errorInsert = await errorInsertService(err_message, error_id, user_id);
          }
        } else {
          const err_message =
            "Row no # " + rowcount + " Found issue in product Validation";
          errors.push({ err_message });
          //const errorInsert = await errorInsertService(err_message, error_id, user_id);
        }
      } else {
        const err_message =
          "Row no # " + rowcount + " Found issue in creating Shipment";
        errors.push({ err_message });
        //const errorInsert = await errorInsertService(err_message, error_id, user_id);
      }

      if (errors.length > 0) {
        await shipmentDAO.deleteShipmentProductsCsv({ shipmentId: shipmentId });
        await shipmentDAO.deleteShipmentCsv({ shipmentId: shipmentId });

        //await shipmentDAO.deleteShipmentProductsLotCsv({shipmentProductLotId: shipmentProductLotId});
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
  await shipmentDAO.insertIntoShipmentProductShipment(value);

  const res = await sequelize.query(
    `SELECT MAX(shipment_product_id) as id from shipment_product`
  );

  const shipmentId = res[0][0].id;

  return shipmentId;
};

const createShipmentCsv = async (value) => {
  let shipment_id1 = "";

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
  await shipmentDAO.insertIntoShipmentCsv(value);

  return shipment_id1;
};


export default {
  
  addShipmentProductLotsServices,
  addShipmentProductLotsCsvServices,
  getShipmentProductIdCsvServices,
  getShipmentIdByInvoiceNumberCsvServices,
  uploadShipmentServices,
  generateShipmentAutoOrder,
  createShipmentCsv,
  placeShipmentCsvServices,
  calculateMinMaxQty,
  checkStockAddedCorrectly
};
