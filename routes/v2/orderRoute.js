import express from 'express';
import orderController from "../../controllers/order/orderController.js"
// import { vieworder , getnewrecordcount,getUom, addOrderProduct, createOrder, patchOrder,checkOrderNoDuplicate, uploadOrder,
// getproducttype , getorderproduct , getproductcategory , updateorderread ,getAllGarmentType,getalllablelist,
// gettagrequeststatus, getsuppliercompanies , cancelorder , getsuppliertype, createtagrequest , fulfilledorder, dashboardgetorders , getincomingordersdownload, getOrders , getoutgoingordersdownload , placeorder,
// getOrderEmailUsers, getOrderIdByOrderNumber, updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getLinkingOrders, getincomingorders, viewOrder , getnewrecordcount,getUom, addOrderProduct, createOrder, linkUnlinkPlaceCancelOrder,checkOrderNoDuplicate, uploadOrder,
// getProductTypes , getOrderProduct , getproductcategory , updateorderread ,getAllGarmentTypes,getAllLabels,
// gettagrequeststatus, getsuppliercompanies , cancelorder , getsuppliertype, createtagrequest , getDashboardOrders , getincomingordersdownload, getOrders , getoutgoingordersdownload , placeorder,
// getOrderEmailUsers, getOrderIdByOrderNumber, getOrderTrace, updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getLinkingOrders} from '../../controllers/order/orderController.js';
// // import param from 'express-validation';

const orders = express.Router();

orders.get('/:id', orderController.viewOrder) // this route is called to get a paticular order by order_id
orders.get('/get_new_record_count', orderController.getNewRecordOrder) // to get any new orders if users has any
// orders.get('/:order_id/email', getOrderEmailUsers); // API not required, service to be used to get the emails of users 
// orders.get('/orderid/:orderNumber', getOrderIdByOrderNumber); // API not required, service to be used to get the order_id by ordernumber 
// orders.get("/is_order_shipment_started", isOrderShipmentStarted);  //to check whether the shipment is started or not (created by vidhi)

orders.put("/:orderId", orderController.updateOrder) // API endpoint to update the order 
orders.put("/:orderId/products/:productId", orderController.updateOrderProduct) // API endpoint to update the product details in order 
orders.patch("/:orderId", orderController.patchOrder) // API endpoint to unlink the order

orders.delete("/:orderId", orderController.deleteOrder) // API endpoint to delete the order orders/orderid
orders.delete("/:orderId/products/:productId",orderController.deleteOrderProduct) // API endpoint to delete the product in an order

orders.get('/get_uom/:id', orderController.getUom) // to get UOM
orders.post('/add_order_product/:p_order_id/product/:product_id', orderController.addOrderProduct) // to get UOM
orders.post('/', orderController.createOrder)
//orders.post('/unlink_order', unlinkOrder) 
orders.get('/is_order_no_duplicate', orderController.checkOrderNoDuplicate)
orders.post('/upload_order', orderController.uploadOrder)
// orders.get('/get_incoming_orders', getincomingorders) // to get incomingorder for the user 
//orders.get('/get_product_type', getProductTypes) // to get the product type
orders.get('/get-order-product/:id', orderController.getOrderProduct) // to get the order product details
orders.get('/get_product_category', orderController.getProductCategory) //to get the product category
orders.patch('/:orderid', orderController.updateOrderRead) //to get the product category //Shivani to add this in common patch controller
// orders.get('/tag_status/:ID', gettagrequeststatus)// to get the tag status
// orders.get('/get_supplier_companies',getsuppliercompanies)// to get the supplier companies
// orders.post('/cancel_order', orderController.cancelOrder) // to cancel the order in the outbox
// orders.get('/get_supplier_type', getsuppliertype)// to get the supplier type
// orders.post('/create_tagrequest', createtagrequest)// to create a tag request in orders in box
//orders.post('/:orderId', orderController.fulfilledorder) //currently we are not calling this API directly but called in usp_recieve_shipment
// orders.get('/dashboard_get_orders', orderController.dashboardgetorders) // to get the whole orders need to done
// orders.get('/get_incoming_orders_download',getincomingordersdownload)// to get the incoming orders
// orders.get('/get_outgoing_orders_download', getoutgoingordersdownload)// to get outgoing oders for download
// orders.post('/place_order', placeorder)// to place the order
// orders.post('/get_linking_orders', getLinkingOrders)// to place the order
// orders.get('/getDashboardOrders', getDashboardOrders) // to get the whole orders
// orders.get('/get_incoming_orders_download',getincomingordersdownload)// to get the incoming orders
// orders.get('/get_outgoing_orders_download', getoutgoingordersdownload)// to get outgoing oders for download
// orders.post('/place_order', orderController.placeorder)// to place the order this is called in patchOrder
orders.post('/get_linking_orders', orderController.getLinkingOrders)// need to change this request to GET and change the body.
orders.get('/', orderController.getOrders) // to get incoming and outgoing order for the user it is still WIP

export default orders;
