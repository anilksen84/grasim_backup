import express from 'express';
import productController from '../../controllers/product/productController.js';


const product = express.Router()

// TO GET PRODUCT BY ID
product.get("/:productId", productController.getProductByID)

// TO GET PRODUCTS
product.get("/", productController.getProducts)

// TO GET PRODUCTS BY PRODUCT ID
product.get("/type/:productTypeId", productController.getProductsByProductTypeId)

// TO UPDATE PRODUCT
product.put("/:productId", productController.updateProduct)

// TO ADD PRODUCT
product.post("/", productController.addProduct)

// TO DELETE PRODUCT
product.delete("/:productId", productController.deleteProduct)



export default product;