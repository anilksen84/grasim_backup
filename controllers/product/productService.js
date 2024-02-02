import { checkIfSomethingExists, getNextIdToInsert } from '../../helpers/commonFunctions.js';
import { APIError } from "../../utils/api-error.js"
import ProductDTOMapper from '../../utils/dtoMapper/ProductDTOMapper.js';
import productDAO from './productDAO.js'
import httpStatus from 'http-status'

// SERVICE TO GET PRODUCT DETAIL BY productId
const getProductByID = async (results) => {
    const products = await productDAO.getProductByID(results.productId)
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCT LISTING
const getAllProducts = async (result) => {
    const recordEndCount = result.pageNumber * result.pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - result.pageSize; // GETTING START COUNT FROM START COUNT
    const data = await productDAO.getAllProducts(result.searchText, result.pageSize, recordStartCount)
    const products = data.map((p) => new ProductDTOMapper().map(p))
    const totalRecords = await productDAO.getTotalProductCount(result.searchText)
    return [products, totalRecords.length]
}

// SERVICE TO GET PRODUCTS BY COMPANY FKP
const getProductsByCompanyID = async (result) => {
    const products = await productDAO.getProductsByCompanyID(result.companyId) // PASSING A COMPANY ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCT BY ROLE ID
const getProductsByCompanyRoleId = async (result) => {
    const products = await productDAO.getProductsByCompanyRoleId(result.companyId, result.companyTypeId) // PASSING A COMPANY ROLE ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCT BY PRODUCT TYPE ID
const getProductsByProductTypeId = async (result) => {
    const products = await productDAO.getProductsByProductTypeId(result.productTypeId) // PASSING A PRODUCT TYPE ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

const updateProduct = async (product) => {
    // CHECKING IF PRODUCT WITH THE SAME NAME EXISTS OR NOT
    const isProductExists = await productDAO.isProductNameDuplicate(product.productName, product.productId) // TO CHECK IF PRODUCT EXISTS 
    if (isProductExists) {
        // THROWING ERROR IF PRODUCT EXISTS
        throw new APIError(httpStatus.CONFLICT, "Product already exists")
    } else {
        await productDAO.updateProduct(product);
    }
    return;
}

const addProduct = async (result) => {
    // CHECKING IF PRODUCT WITH THE SAME NAME EXISTS OR NOT
    const productExists = await checkIfSomethingExists("product", "product_name", result.productName) // TO CHECK IF PRODUCT EXISTS 

    if (productExists) { throw new APIError(httpStatus.CONFLICT, "Product already exists") } // THROW AN ERROR IF PRODUCT NAME IS ALREADY PRESENT

    // GETTING ID TO INSERT
    const id = await getNextIdToInsert('product_id', 'product') // GENERATE NEXT PRODUCT ID

    result.id = id
    await productDAO.addProduct(result) // USER ID FROM LOGGED IN USER

    return id
}

const deleteProduct = async (result) => {
    return await productDAO.deleteProduct(result)
}


export default {
    getAllProducts,
    getProductByID,
    getProductsByProductTypeId,
    getProductsByCompanyID,
    getProductsByCompanyRoleId,
    updateProduct,
    addProduct,
    deleteProduct
}