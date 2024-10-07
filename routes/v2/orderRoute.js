import express from 'express';
import orderController from "../../controllers/order/orderController.js"
import authHandler from '../../middlewares/authHandler.js';

const orders = express.Router();
orders.use(authHandler.checkTokenValidation)
orders.get("/check-duplicate-po", orderController.checkDuplicatePurchaseOrder)  // to check for the duplicate purchase order number

orders.put("/:orderId", orderController.updateOrder) // API endpoint to update the order 
orders.put("/:orderId/products/:orderProductId", orderController.updateOrderProduct) // API endpoint to update the product details in order 
orders.patch("/:orderId", orderController.patchOrder) // API endpoint to unlink the order
orders.delete("/:orderId", orderController.deleteOrder) // API endpoint to delete the order orders/orderid
orders.delete("/:orderId/products/:productId", orderController.deleteOrderProduct) // API endpoint to delete the product in an order
orders.get('/uom', orderController.getUom) // to get UOM
orders.post('/:orderId/products', orderController.addOrderProduct) // to get UOM
orders.post('/', orderController.createOrder)
//orders.get('/is_order_no_duplicate', orderController.checkOrderNoDuplicate)
orders.post('/upload_order', orderController.uploadOrder) 
// Route to check for the duplicate Purchase Order for create and update Order
orders.get("/:orderId/order-product", orderController.getOrderProduct) // to get the order product details
orders.get('/linking-orders', orderController.getLinkingOrders)// need to change this request to GET and change the body.
orders.get('/', orderController.getOrders) // to get incoming and outgoing order for the user it is still WIP
orders.get("/supplier-companies", orderController.getSupplierCompanies)
orders.get("/supplier-companiesid", orderController.getSupplierCompaniesByCompanyId)  // to get incoming and outgoing order for the user it is still WIP
orders.get("/supplier-type", orderController.getSupplierType) // to get incoming and outgoing order for the user it is still WIP
orders.get("/:orderId", orderController.viewOrder)
orders.get("/orderTrace/:orderId", orderController.orderTrace) // this route is called to get a particular order by order_id
orders.delete("/deleteProductOrder/:orderId", orderController.deleteProductOrder)
export default orders;
