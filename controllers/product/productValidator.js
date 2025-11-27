import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

// VALIDATOR FOR getProductDetail CONTROLLER
const productIdValidator = Joi.object().keys({
    productId: Joi.number().required()
}).options({ abortEarly: false })

const deleteProductByIdValidator = Joi.object().keys({
    productId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false })

const updateProductValidator = Joi.object().keys({
    productId: Joi.number().required(),
    productTypeId: Joi.number().required(),
    productName: Joi.string().required().trim(),
    productDescription: Joi.string().allow('').trim(),
    productUom: Joi.string().required(),
    countValue: Joi.string().required().trim(),
    birlaFibreName: Joi.string().required(),
    productClassification: Joi.string().required().trim(),
    blendPercentage: Joi.number().required(),
    userId: Joi.number().required(),
}).options({ abortEarly: false })

const getAllProductsValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim(),
    birlaList: Joi.string().allow(""),
    productClass: Joi.string().allow(""),
})

const getProductsByCompanyRoleIdValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyRoleId: Joi.number().required()
}).options({ abortEarly: false })

const productTypeId = Joi.object().keys({
    productTypeId: Joi.number().required()
})

const addProductValidator = Joi.object().keys({
    productTypeId: Joi.number().required(),
    productName: Joi.string().required().trim(),
    productDescription: Joi.string().required().allow('').default('').trim(),
    productUom: Joi.string().required(),
    userId: Joi.number().required(),
    countValue: Joi.string().required().trim(),
    birlaFibreName: Joi.string().required(),
    productClassification: Joi.string().required().trim(),
    productUom: Joi.string().required(),
    blendPercentage: Joi.number().required(),
}).options({ abortEarly: false })

const checkProduct = Joi.object().keys({
    productId: Joi.number().required(),
    orderId: Joi.number().required()
}).options({ abortEarly: false })

// To check for the duplicate product name while creating or editing Products from the admin section
const checkDuplicateProduct = Joi.object().keys({
    productName: Joi.string().required(),
});

const getProductsByCompanyID = Joi.object().keys({
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required()
}).options({ abortEarly: false })

const getProductsForOrderCatalogue = Joi.object().keys({
    buyerCompanyKeyId: Joi.number().required()
}).options({ abortEarly: false })

export default {
    getAllProductsValidator,
    getProductsByCompanyRoleIdValidator,
    updateProductValidator,
    addProductValidator,
    productIdValidator,
    deleteProductByIdValidator,
    productTypeId,
    checkProduct,
    checkDuplicateProduct,
    getProductsByCompanyID,
    getProductsForOrderCatalogue
}