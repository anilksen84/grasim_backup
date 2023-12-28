import express from 'express';

import { getincomingorders, vieworder , getnewrecordcount,getUom, addOrderProduct, createOrder, unlinkOrder,checkOrderNoDuplicate, uploadOrder,
getproducttype , getorderproduct , getproductcategory , updateorderread ,getallgarmenttype,getalllablelist,
gettagrequeststatus, getsuppliercompanies , cancelorder , getsuppliertype, createtagrequest , fulfilledorder, dashboardgetorders , getincomingordersdownload, getoutgoingorders , getoutgoingordersdownload , placeorder} from '../../controllers/order/orderController.js';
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
orders.get('/get_incoming_orders', getincomingorders) // to get incomingorder for the user it is still WIP
orders.get('/view_order', vieworder) // this route is called to get a paticular order by order_id
orders.get('/get_new_record_count', getnewrecordcount) // to get any new orders if users has any
orders.get('/get_product_type', getproducttype) // to get the product type
orders.get('/get_order_product', getorderproduct) // to get the order product details
orders.get('/get_product_category', getproductcategory) //to get the product category
orders.post('/update_order_read', updateorderread) //to get the product category
orders.get('/get_all_garment_type', getallgarmenttype) //to get the garment type for tag
orders.get('/get_all_lable_list', getalllablelist) // to get all the lable list for tag
orders.get('/get_tag_request_status', gettagrequeststatus)// to get the tag status
orders.get('/get_supplier_companies',getsuppliercompanies)// to get the supplier companies
orders.post('/cancel_order', cancelorder) // to cancel the order in the outbox
orders.get('/get_supplier_type', getsuppliertype)// to get the supplier type
orders.post('/create_tagrequest', createtagrequest)// to create a tag request in orders in box
orders.post('/fulfilledorder', fulfilledorder) // to mark the is_fullfilled status a fullfilled
orders.get('/dashboard_get_orders', dashboardgetorders) // to get the whole orders
orders.get('/get_incoming_orders_download',getincomingordersdownload)// to get the incoming orders
orders.get('/get_outgoing_orders',getoutgoingorders)// to get the incoming orders
orders.get('/get_outgoing_orders_download', getoutgoingordersdownload)// to get outgoing oders for download
orders.post('/place_order', placeorder)// to place the order
export default orders;
