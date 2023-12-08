import express from 'express';

import { getincomingorders, vieworder , getnewrecordcount} from '../../controllers/order/orderController.js';
// import param from 'express-validation';

const router = express.Router();

router.get('/get_outgoing_orders', getincomingorders) // to get incomingorder for the user it is still WIP
router.get('/view_order', vieworder) // this route is called to get a paticular order by order_id
router.get('/get_new_record_count', getnewrecordcount) // to get any new orders if users has any
export default router;