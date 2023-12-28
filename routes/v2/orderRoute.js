import express from 'express';

import { getincomingorders, vieworder , getnewrecordcount, getOrderEmailUsers, getOrderIdByOrderNumber, getOrderTrace, updateOrder, updateOrderProduct, unlinkOrder, deleteOrder, deleteOrderProduct, isOrderShipmentStarted} from '../../controllers/order/orderController.js';
// import param from 'express-validation';

const orders = express.Router();

orders.get('/get_outgoing_orders', getincomingorders) // to get incomingorder for the user it is still WIP
orders.get('/view_order', vieworder) // this route is called to get a paticular order by order_id
orders.get('/get_new_record_count', getnewrecordcount) // to get any new orders if users has any
orders.get('/:order_id/email', getOrderEmailUsers); // API endpoint to get the emails of users 
orders.get('/orderid/:orderNumber', getOrderIdByOrderNumber); // API endpoint to get the order_id by ordernumber 
orders.get('/order_trace', getOrderTrace);  // API not required, service to be used in an API of Audit trail module to get the order details when shipment status is 'not linked'
orders.get("/is_order_shipment_started", isOrderShipmentStarted);  //to check whether the shipment is started or not (created by vidhi)

orders.put("/update_order", updateOrder) // API endpoint to update the order
orders.put("/update_order_product", updateOrderProduct) // API endpoint to update the product details in order 
orders.put("/unlink_order", unlinkOrder) // API endpoint to unlink the order

orders.delete("/delete_order", deleteOrder) // API endpoint to delete the order orders/orderid
orders.delete("/delete_order_product", deleteOrderProduct) // API endpoint to delete the product in an order


export default orders;