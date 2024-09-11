import express from 'express';
import productController from '../../controllers/product/productController.js';
import authHandler from '../../middlewares/authHandler.js'

const product = express.Router()
product.use(authHandler.checkTokenValidation)


// TO GET THE PRODUCT TYPE
product.get("/type", productController.getProductType)

// TO GET BIRLA FIBRE TYPE
product.get("/birla-fibre", productController.getBirlaFibreType)

// Route to check for the duplicate Product name for create and update Product from the Admin Section
product.get("/check-duplicate-product", productController.checkDuplicateProduct)  // to check for the duplicate product name


// TO GET THE PRODUCT UOM
product.get("/product-type", productController.getProductUom)

product.get("/checkProduct", productController.checkProduct)

product.get("/:productId", productController.getProductByID)

// TO GET PRODUCT BY ID


// TO GET PRODUCTS
product.get("/", productController.getProducts)

// TO GET PRODUCTS BY PRODUCT ID
product.get("/type/:productTypeId", productController.getProductsByProductTypeId)

// TO UPDATE PRODUCT
// ADMIN ROUTE
product.put("/:productId", authHandler.checkAdmin, productController.updateProduct)

// TO ADD PRODUCT
// ADMIN ROUTE
product.post("/", authHandler.checkAdmin, productController.addProduct)

// TO DELETE PRODUCT
// ADMIN ROUTE

product.delete("/:productId", authHandler.checkAdmin, productController.deleteProduct)

// TO GET PRODUCT BY ID
// product.get("/:productId", productController.getProductByID)

// TO GET PRODUCTS
product.get("/", productController.getProducts)

// TO GET PRODUCTS BY PRODUCT ID
// ADMIN ROUTE
product.get("/type/:productTypeId", productController.getProductsByProductTypeId)

// TO UPDATE PRODUCT
// ADMIN ROUTE
product.put("/:productId", authHandler.checkAdmin, productController.updateProduct)

// TO ADD PRODUCT
// ADMIN ROUTE
product.post("/", authHandler.checkAdmin, productController.addProduct)

// TO DELETE PRODUCT
// ADMIN ROUTE
product.delete("/:productId", authHandler.checkAdmin, productController.deleteProduct)

//product.post("/upload", productController.productUpload)


export default product;