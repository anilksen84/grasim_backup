import productValidator from "./productValidator.js";
import productService from './productService.js';
import httpStatus from 'http-status'
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url"; import { PRODUCTS } from "../../helpers/commonStrings.js";
;
const filePath = fileURLToPath(import.meta.url);

// CONTROLLER TO GET PRODUCT DETAIL BY PRODUCT ID
const getProductByID = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getProductByID`, { filepath: filePath })
    const result = await productValidator.productIdValidator.validateAsync(req.params)
    const product = await productService.getProductByID(result);
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: product,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getProductByID`, { filepath: filePath })
}

// CONTROLLER TO GET PRODUCTS
const getProducts = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getProducts`, { filepath: filePath })
    const { type } = req.query
    console.log("KHANS", req.query)
    var result
    // console.log(type)
    // API CALLED WHEN COMPANY_ROLE_ID & COMPANY_ID PASSED AS A QUERY PARAMETER
    if (PRODUCTS.COMPANY_ROLE == type) {
        logger.info(`${LoggerMessages.infoMessages.entered} getProductsByRoleIdValidator`, { filepath: filePath })
        // TODO : COMPANY ID TO BE FETCHED FROM LOGIN DETAILS
        const result = await productValidator.getProductsByCompanyRoleIdValidator.validateAsync({ companyId: req.user.companyId, companyRoleId: req.user.companyTypeId })
        const products = await productService.getProductsByCompanyRoleId(result);
        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                    data: products
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getProductsByRoleIdValidator`, { filepath: filePath })
    }
    // API CALLED TO GET PRODUCTS FOR A COMPANY ID
    // TODO TO CHANGE THE ROUTE ACCORDING TO THE ROLE

    else if (PRODUCTS.COMPANY == type) {
        logger.info(`${LoggerMessages.infoMessages.entered} getProductsByCompanyID`, { filepath: filePath })
        const result = await productValidator.getProductsByCompanyID.validateAsync({ buyerCompanyKeyId: req.user.companyId, sellerCompanyKeyId: req.query.sellerCompanyKeyId })
        // TODO : GET COMPANY ID FROM LOGIN DETAILS
        const products = await productService.getProductsByCompanyID(result)
        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                    data: products
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getProductsByCompanyID`, { filepath: filePath })
    }
    else if (PRODUCTS.SHIPMENT_CATALOGUE == type) {
        logger.info(`${LoggerMessages.infoMessages.entered} getShipmentCatalogueProducts`, { filepath: filePath })
        const products = await productService.getShipmentCatalogueProducts(req.user.companyId)
        res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: products
            }
        );
        logger.info(`${LoggerMessages.infoMessages.exited} getShipmentCatalogueProducts`, { filepath: filePath })
    }
    else if (PRODUCTS.ORDERCATAELOGUE == type) {
        logger.info(`${LoggerMessages.infoMessages.entered} getProductsForOrderCatalogue`, { filepath: filePath })
        const result = await productValidator.getProductsForOrderCatalogue.validateAsync({ buyerCompanyKeyId: req.user.companyId })
        // TODO : GET COMPANY ID FROM LOGIN DETAILS
        const products = await productService.getProductsForOrderCatalogue(result)
        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                    data: products
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getProductsForOrderCatalogue`, { filepath: filePath })
    }
    else {
        // API TO GET ALL PRODUCTS
        // console.log("PRODUCTS in CONTROLLER")
        logger.info(`${LoggerMessages.infoMessages.entered} getAllProducts`, { filepath: filePath })
        result = await productValidator.getAllProductsValidator.validateAsync(req.query)
        const [product, totalRecords] = await productService.getAllProducts(result);
        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                    data: product,
                    totalRecords: totalRecords
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getAllProducts`, { filepath: filePath })

    }
    logger.info(`${LoggerMessages.infoMessages.exited} getProducts`, { filepath: filePath })
}

const getProductsByProductTypeId = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getProductsByProductTypeId`, { filepath: filePath })
    const result = await productValidator.productTypeId.validateAsync({ productTypeId: req.params.productTypeId })
    const products = await productService.getProductsByProductTypeId(result);
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
                data: products
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getProductsByProductTypeId`, { filepath: filePath })
}

// CONTROLLER TO UPDATE PRODUCT
const updateProduct = async (req, res) => {
    // const { userId } = req.user
    logger.info(`${LoggerMessages.infoMessages.entered} updateProduct`, { filepath: filePath })
    const result = await productValidator.updateProductValidator.validateAsync({
        productId: req.params.productId,
        productTypeId: req.body.productTypeId,
        productName: req.body.productName,
        productDescription: req.body.productDescription,
        productUom: req.body.productUom,
        productClassification: req.body.productClassification,
        countValue: req.body.countValue,
        birlaFibreName: req.body.birlaFibreName,
        blendPercentage: req.body.blendPercentage,
        userId: req.user.userId
    })
    await productService.updateProduct(result)
    res.send({
        success: true,
        msg: PRODUCTS.UPDATED_SUCCESS_MESSAGE,
        data: PRODUCTS.UPDATED_SUCCESS_CODE
    })
    logger.info("Product updated with id : " + result.productId)
    logger.info(`${LoggerMessages.infoMessages.exited} updateProduct`, { filepath: filePath })
}

// CONTROLLER TO ADD A NEW PRODUCT
const addProduct = async (req, res) => {
    // const { userId } = req.user
    logger.info(`${LoggerMessages.infoMessages.entered} addProduct`, { filepath: filePath })
    const result = await productValidator.addProductValidator.validateAsync({
        productTypeId: req.body.productTypeId,
        productName: req.body.productName,
        productDescription: req.body.productDescription,
        productUom: req.body.productUom,
        productClassification: req.body.productClassification,
        birlaFibreName: req.body.birlaFibreName,
        countValue: req.body.countValue,
        blendPercentage: req.body.blendPercentage,
        userId: req.user.userId
    })
    const productId = await productService.addProduct(result);
    res.send(
        {
            success: true,
            msg: PRODUCTS.CREATED_SUCCESS_MESSAGE,
            data: {
                productId: productId
            },
        }
    )
    logger.info("Product added with id : " + result.productId)
    logger.info(`${LoggerMessages.infoMessages.exited} addProduct`, { filepath: filePath })
}

// TO DELETE A PRODUCT
const deleteProduct = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteProduct`, { filepath: filePath })
    // TODO : TO GET USER ID FROM LOGIN DETAILS
    const result = await productValidator.deleteProductByIdValidator.validateAsync({ productId: req.params.productId, userId: req.user.userId })
    await productService.deleteProduct(result)
    res.send(
        {
            success: true,
            msg: PRODUCTS.DELETED_SUCCESS_MSG,
            data: result.productId,
        }
    )
    logger.info("Product deleted with id : " + result.id)
    logger.info(`${LoggerMessages.infoMessages.exited} deleteProduct`, { filepath: filePath })
}

const getProductType = async (req, res) => {
    // console.log('we checked',req.user)
    logger.info(`${LoggerMessages.infoMessages.entered} getProductType`, { filepath: filePath })
    let result
    // this condition is to get producttypes for fiber-productType dropdown and for all other vcp's
    if (req.user.companyTypeId === 1)
        {
            // This service will be called when the company type id is 1 i.e. Birla Cellulose.
            // Also we are disabling the Platform Admin to create product of type - Carpet/ Rugs, even when this product is available for raising the TRF by the VCP.
            result = await productService.getProductTypeForFiberDropdown(req.user)
        }else{
            result = await productService.getProductType()
        }
    res.send(
        {
            success: true,
            msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
            data: result,
        }
    )
    // logger.info("Product deleted with id : " + result.id)
    logger.info(`${LoggerMessages.infoMessages.exited} getProductType`, { filepath: filePath })
}
const getProductUom = async (req, res) => {
    const { productTypeId } = req.query
    //console.log("productTypeName",productTypeName)
    logger.info(`${LoggerMessages.infoMessages.entered} getProductUom`, { filepath: filePath })
    const result = await productService.getProductUom({ productTypeId })
    res.send(
        {
            success: true,
            msg: PRODUCTS.FETCHED_SUCCESS_MESSAGE,
            data: result,
        }
    )
    logger.info("Product deleted with id : " + result.id)
    logger.info(`${LoggerMessages.infoMessages.exited} getProductUom`, { filepath: filePath })
}

const checkProduct = async (req, res) => {

    //console.log("productTypeName",productTypeName)
    logger.info(`${LoggerMessages.infoMessages.entered} checkProduct`, { filepath: filePath })
    const validationData = await productValidator.checkProduct.validateAsync(req.query)
    const result = await productService.checkOrderProductExists(validationData)
    res.status(httpStatus.OK).send({
        error: 0,
        data: result,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} checkProduct`, { filepath: filePath })
}

// Controller to check for the duplicate Product name for create and update Product from the Admin Section
const checkDuplicateProduct = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} checkDuplicateProduct`, { filepath: filePath })
    const validationData = await productValidator.checkDuplicateProduct.validateAsync(req.query);
    const result = await productService.checkDuplicateProduct(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} checkDuplicateProduct`, { filepath: filePath })
};

const getBirlaFibreType = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBirlaFibreType`, { filepath: filePath })
    const result = await productService.getBirlaFibreType();
    res.status(httpStatus.OK).send({
        error: 0,
        data: result
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBirlaFibreType`, { filepath: filePath })
}

export default {
    getProducts,
    getProductByID,
    updateProduct,
    addProduct,
    deleteProduct,
    getProductsByProductTypeId,
    getProductType,
    getProductUom,
    checkProduct,
    checkDuplicateProduct,
    getBirlaFibreType
}