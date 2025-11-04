import { checkIfSomethingExists, checkIfSomethingExists2, getNextIdToInsert } from '../../helpers/commonFunctions.js';
import { APIError } from "../../utils/api-error.js"
import BirlaFibreDTOMapper from '../../utils/dtoMapper/BirlaFibreDTOMapper.js';
import ProductDTOMapper from '../../utils/dtoMapper/ProductDTOMapper.js';
import ProductEntityMapper from '../../utils/entityMapper/ProductEntityMapper.js';
import productDAO from './productDAO.js'
import httpStatus from 'http-status'

// TODO :
// CHANGE THE GET API FOR PRODUCTS TO INCLUDE CLASSIFICATION, BIRLA FIBRE AND COUNT VALUE
// CHANGE THE GET API FOR PRODUCTS DOWNLOAD TO INCLUDE CLASSIFICATION, BIRLA FIBRE AND COUNT VALUE
// CHANGE THE DTO AND DTO MAPPER TO ADD THE NEW FIELDS
// CHANGE THE UPDATE API
// CHANGE THE CREATE API
// CREATE API TO GET BIRLA FIBRE TYPE


// SERVICE TO GET PRODUCT DETAIL BY productId
const getProductByID = async (results) => {
    const products = await productDAO.getProductByID(results.productId)
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCT LISTING
const getAllProducts = async (result) => {
    console.log("remmmmmmmmm",result)
    if (result.pageSize != 0) {
        const recordEndCount = result.pageNumber * result.pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - result.pageSize; // GETTING START COUNT FROM START COUNT
        const data = await productDAO.getAllProducts(result.searchText, result.pageSize, recordStartCount,result.birlaList,result.productClass)
        const products = data.map((p) => new ProductDTOMapper().map(p))
        const totalRecords = await productDAO.getTotalProductCount(result.searchText,result.birlaList,result.productClass)
        return [products, totalRecords.length]
    } else {
        console.log("HERE IN ELSE OF DOWNLOAD WITH PARTH")
        const data = await productDAO.getAllProducts1(result.searchText,result.birlaList,result.productClass)
        const products = data.map((p) => new ProductDTOMapper().map(p))
        return [products, products.length]

    }
}

// SERVICE TO GET PRODUCTS BY COMPANY FKP
const getProductsByCompanyID = async (result) => {
    console.log("resultresultresult",result)
    const products = await productDAO.getProductsByCompanyID(result) // PASSING A COMPANY ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCTS BY COMPANY FKP
const getProductsForOrderCatalogue = async (result) => {
    console.log("resultresultresult111",result)
    const products = await productDAO.getProductsForOrderCatalogue(result) // PASSING A COMPANY ID
    return products.map((product) => new ProductDTOMapper().map(product))
}
// SERVICE TO GET PRODUCT BY ROLE ID
const getProductsByCompanyRoleId = async (result) => {
    const products = await productDAO.getProductsByCompanyRoleId(result.companyId, result.companyRoleId) // PASSING A COMPANY ROLE ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

// SERVICE TO GET PRODUCT BY PRODUCT TYPE ID
const getProductsByProductTypeId = async (result) => {
    const products = await productDAO.getProductsByProductTypeId(result.productTypeId) // PASSING A PRODUCT TYPE ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

const updateProduct = async (_product) => {
    // CHECKING IF PRODUCT WITH THE SAME NAME EXISTS OR NOT
    const isProductExists = await productDAO.isProductNameDuplicate(_product.productName, _product.productId) // TO CHECK IF PRODUCT EXISTS 
    if (isProductExists) {
        // THROWING ERROR IF PRODUCT EXISTS
        throw new APIError(httpStatus.CONFLICT, "Product already exists")
    } else {
        const product = new ProductEntityMapper().map(_product)
        await productDAO.updateProduct(product);
    }
    return;
}

const addProduct = async (result) => {
    // CHECKING IF PRODUCT WITH THE SAME NAME EXISTS OR NOT
    // const productExists = await checkIfSomethingExists("product", "product_name", result.productName) // TO CHECK IF PRODUCT EXISTS 
    const productExists = await checkIfSomethingExists2("product", "product_name", result.productName) // TO CHECK IF PRODUCT EXISTS 

    if (productExists) { throw new APIError(httpStatus.CONFLICT, "Product already exists") } // THROW AN ERROR IF PRODUCT NAME IS ALREADY PRESENT

    // GETTING ID TO INSERT
    const id = await getNextIdToInsert('product_id', 'product') // GENERATE NEXT PRODUCT ID

    result.productId = id
    const product = new ProductEntityMapper().map(result)
    await productDAO.addProduct(product)
    return id
}

const deleteProduct = async (result) => {
    return await productDAO.deleteProduct(result)
}

const getProductType = async () => {
    const products = await productDAO.getProductType()
    return products.map((product) => new ProductDTOMapper().map(product))
}
// function specifically to get producttype for fiber - producttype dropdown
const getProductTypeForFiberDropdown = async (value) => {
    const products = await productDAO.getProductTypeForFiberDropdown(value)
    return products.map((product) => new ProductDTOMapper().map(product))
}


const getProductUom = async (result) => {
    let data
    // const productTypeId = await productDAO.getProductTypeId(result)   
    // result.productTypeId = productTypeId[0].product_type_id;
    if (result.productTypeId == null || result.productTypeId == '') {
        data = await productDAO.getProductAllUom()
    }
    else {
        data = await productDAO.getProductUom(result)
    }
    return data
}

const checkOrderProductExists = async (result) => {

    var isExist = await productDAO.checkOrderProductExists(result)

    var data = []
    if (isExist[0].count > 0) {
        data = [{ "exists": "Yes" }]
        return data;
    } else {
        data = [{ "exists": "No" }]
        return data;
    }
}

// Service to check for the duplicate product name for create and update Product from the admin section
const checkDuplicateProduct = async (values) => {
    var result = await productDAO.checkProductExists(values)
    var data = []
    if (result[0].count > 0) {
        data = [{ "exists": "Yes" }]
        return data;
    } else {
        data = [{ "exists": "No" }]
        return data;
    }
};

// SERVICE TO GET BIRLA FIBRE TYPE
const getBirlaFibreType = async (values) => {
    const result = await productDAO.getBirlaFibreType(values)
    return result.map((data) => new BirlaFibreDTOMapper().map(data))
}

// SERVICE TO GET PRODUCTS FOR PRODUCT CATALOGUE
const getShipmentCatalogueProducts = async (result) => {
    const products = await productDAO.getShipmentCatalogueProducts(result) // PASSING A COMPANY ID
    return products.map((product) => new ProductDTOMapper().map(product))
}

export default {
    getAllProducts,
    getProductByID,
    getProductsByProductTypeId,
    getProductsByCompanyID,
    getProductsByCompanyRoleId,
    updateProduct,
    addProduct,
    deleteProduct,
    getProductType,
    getProductTypeForFiberDropdown,
    getProductUom,
    checkOrderProductExists,
    checkDuplicateProduct,
    getBirlaFibreType,
    getShipmentCatalogueProducts,
    getProductsForOrderCatalogue
}