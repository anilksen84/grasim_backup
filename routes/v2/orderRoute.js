import express from 'express';

import { getincomingorders, vieworder , getnewrecordcount,getUom, addOrderProduct, createOrder, unlinkOrder,checkOrderNoDuplicate, uploadOrder} from '../../controllers/order/orderController.js';
// import param from 'express-validation';

const orders = express.Router();

orders.get('/get_outgoing_orders', getincomingorders) // to get incomingorder for the user it is still WIP
orders.get('/view_order', vieworder) // this route is called to get a paticular order by order_id
orders.get('/get_new_record_count', getnewrecordcount) // to get any new orders if users has any
orders.get('/get_uom', getUom) // to get UOM
orders.get('/add_order_product', addOrderProduct) // to get UOM
orders.post('/create_order', createOrder)
orders.post('/unlink_order', unlinkOrder)
orders.get('/is_order_no_duplicate', checkOrderNoDuplicate)
orders.post('/add_order_product', addOrderProduct)
orders.post('/upload_order', uploadOrder)


export default orders;