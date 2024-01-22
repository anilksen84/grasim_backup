import express from 'express';
import productController from '../../controllers/product/productController.js';


const productRoute = express.Router()

// TO GET PRODUCT BY ID
productRoute.get("/:productId", productController.getProductByID)

// TO GET PRODUCTS
productRoute.get("/", productController.getProducts)

// TO GET PRODUCTS BY PRODUCT ID
productRoute.get("/type/:productTypeId", productController.getProductsByProductTypeId)

// TO UPDATE PRODUCT
productRoute.put("/:productId", productController.updateProduct)

// TO ADD PRODUCT
productRoute.post("/", productController.addProduct)

// TO DELETE PRODUCT
productRoute.delete("/:productId", productController.deleteProduct)



export default productRoute;