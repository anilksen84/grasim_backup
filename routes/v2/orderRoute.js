import express from 'express';
import orderController from "../../controllers/order/orderController.js"

const orders = express.Router();

orders.get('/:id', orderController.viewOrder) // this route is called to get a particular order by order_id
orders.get('/get_new_record_count', orderController.getNewRecordOrder) // to get any new orders if users has any
orders.put("/:orderId", orderController.updateOrder) // API endpoint to update the order 
orders.put("/:orderId/products/:productId", orderController.updateOrderProduct) // API endpoint to update the product details in order 
orders.patch("/:orderId", orderController.patchOrder) // API endpoint to unlink the order
orders.delete("/:orderId", orderController.deleteOrder) // API endpoint to delete the order orders/orderid
orders.delete("/:orderId/products/:productId",orderController.deleteOrderProduct) // API endpoint to delete the product in an order
orders.get('/getUom/:id', orderController.getUom) // to get UOM
orders.post('/add_order_product/:p_order_id/product/:product_id', orderController.addOrderProduct) // to get UOM
orders.post('/', orderController.createOrder)
orders.get('/is_order_no_duplicate', orderController.checkOrderNoDuplicate)
orders.post('/upload_order', orderController.uploadOrder)
orders.get('/get-order-product/:id', orderController.getOrderProduct) // to get the order product details
orders.get('/get_product_category', orderController.getProductCategory) //to get the product category
orders.patch('/:orderId', orderController.updateOrderRead) //to update the is_read flag of an order 
orders.post('/get_linking_orders', orderController.getLinkingOrders)// need to change this request to GET and change the body.
orders.get('/', orderController.getOrders) // to get incoming and outgoing order for the user it is still WIP

export default orders;
