import { checkIfSomethingExists, checkIfSomethingExists2, getNextIdToInsert } from '../../helpers/commonFunctions.js';
import { APIError } from "../../utils/api-error.js"

import dashboardDAO from './dashboardDAO.js'
import httpStatus from 'http-status'
import sequelize from "../../config/config.js";
import orderStatusMapper from "../../utils/dtoMapper/dashboardOrderStatusDTOMapper.js"
import topBuyerSellerDTOMapper from '../../utils/dtoMapper/topBuyerSellerDTOMapper.js';


const getSentOrdersRecords = async (results) => {
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCount(results)
    console.log('totalOrdersStatus',totalOrdersStatus)
    const totalKnitsStatus = await dashboardDAO.getSentOrderknitsStatus(results)
    const totalWovenStatus = await dashboardDAO.getSentOrderWovenStatus(results)
    //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountSentOrders(results)
    const birlawiseKnitsCount = await dashboardDAO.birlaFibreWiseKnitsCountSentOrders(results)
    const birlaWiseWovenCount = await dashboardDAO.birlaFibreWiseWovenCountSentOrders(results)
    const getTopBuyerNames = await dashboardDAO.getTopBuyerNames(results)
    const getTopSupplierNames = await dashboardDAO.getTopSupplierNames(results)

    const obj1 = totalOrdersStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj4 = birlaWiseCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj5 = birlawiseKnitsCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj6 = birlaWiseWovenCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});
    
    Object.keys(obj2).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj2[key] };
        } else {
            obj1[key] = obj2[key];
        }
    });

    Object.keys(obj3).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj3[key] };
        } else {
            obj1[key] = obj3[key];
        }
    });
console.log('oooooooooooo1',(parseInt(obj1.Open)?obj1.Open.total_woven : 0))
const keyName = "Partially Fulfilled";
    obj1["Pending"] = {
        order_status: "Pending",
        total_orders: obj1.total_orders.total_orders - (parseInt((obj1.Cancelled)?obj1.Cancelled.total_orders : 0) + parseInt((obj1.Fulfilled)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName])?obj1[keyName].total_orders:0)),
        unique_supplier_count: (parseInt((obj1.Open)?obj1.Open.unique_supplier_count:0)  + parseInt((obj1.Placed)?obj1.Placed.unique_supplier_count:0)),
        total_knits: (parseInt((obj1.Open)?obj1.Open.total_knits:0)  + parseInt((obj1.Placed)?obj1.Placed.total_knits:0)),
        knits_volume: (parseInt((obj1.Open)?obj1.Open.knits_volume:0)  + parseInt((obj1.Placed)?obj1.Placed.knits_volume:0)),
        total_woven: (parseInt((obj1.Open)?obj1.Open.total_woven:0)  + parseInt((obj1.Placed)?obj1.Placed.total_woven:0)),
        woven_volume: (parseInt((obj1.Open)?obj1.Open.woven_volume:0)  + parseInt((obj1.Placed)?obj1.Placed.woven_volume:0)),
    };

    obj1.total_orders.total_knits = (parseInt((obj1.Open)?obj1.Open.total_knits:0)  + parseInt((obj1.Placed)?obj1.Placed.total_knits:0) + parseInt((obj1.Cancelled)?obj1.Cancelled.total_knits:0) + parseInt((obj1.Fulfilled)?obj1.Fulfilled.total_knits:0) + parseInt((obj1[keyName])?obj1[keyName].total_knits:0));
    obj1.total_orders.knits_volume = (parseInt((obj1.Open)?obj1.Open.knits_volume:0)  + parseInt((obj1.Placed)?obj1.Placed.knits_volume:0) + parseInt((obj1.Cancelled)?obj1.Cancelled.knits_volume:0) + parseInt((obj1.Fulfilled)?obj1.Fulfilled.knits_volume:0) + parseInt((obj1[keyName])?obj1[keyName].knits_volume:0));
    obj1.total_orders.total_woven = (parseInt((obj1.Open)?obj1.Open.total_woven:0)  + parseInt((obj1.Placed)?obj1.Placed.total_woven:0) + parseInt((obj1.Cancelled)?obj1.Cancelled.total_woven:0) + parseInt((obj1.Fulfilled)?obj1.Fulfilled.total_woven:0) + parseInt((obj1[keyName])?obj1[keyName].total_woven:0));
    obj1.total_orders.woven_volume = (parseInt((obj1.Open)?obj1.Open.woven_volume:0)  + parseInt((obj1.Placed)?obj1.Placed.woven_volume:0) + parseInt((obj1.Cancelled)?obj1.Cancelled.woven_volume:0) + parseInt((obj1.Fulfilled)?obj1.Fulfilled.woven_volume:0) + parseInt((obj1[keyName])?obj1[keyName].woven_volume:0));
    const orderDTO = Object.values(obj1).map(order => new orderStatusMapper().map(order));
    const topBuyer = Object.values(getTopBuyerNames).map(order => new topBuyerSellerDTOMapper().map(order));
    const topSeller = Object.values(getTopSupplierNames).map(order => new topBuyerSellerDTOMapper().map(order));
    console.log('orderDTO',topBuyer, topSeller);
    return {
       
        ordersStatus:obj1,
        // knitsStatus: obj2,
        // wovenStatus: obj3,
        birlaWiseCount:obj4,
        birlawiseKnitsCount:obj5,
        birlaWiseWovenCount:obj6,
        topBuyers: topBuyer,
        topSuppliers:topSeller
      };
}

const getReceivedOrdersRecords = async (results) => {
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCount(results)
    const totalKnitsStatus = await dashboardDAO.getSentOrderknitsStatus(results)
    const totalWovenStatus = await dashboardDAO.getSentOrderWovenStatus(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountReceivedOrders(results)
    const birlawiseKnitsCount = await dashboardDAO.birlaFibreWiseKnitsCountReceivedOrders(results)
    const birlaWiseWovenCount = await dashboardDAO.birlaFibreWiseWovenCountReceivedOrders(results)
    //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    return {
        ordersStatus: totalOrdersStatus[0],
        knitsStatus: totalKnitsStatus,
        wovenStatus: totalWovenStatus,
        birlaWiseCount:birlaWiseCount,
        birlawiseKnitsCount:birlawiseKnitsCount,
        birlaWiseWovenCount:birlaWiseWovenCount
       // suppliersStatus: totalSuppliersCount
      };
}

const getBirlaFibreNames = async () => {
    return await dashboardDAO.getBirlaFibreNames()
   
}



export default {
    getSentOrdersRecords,
    getReceivedOrdersRecords,
    getBirlaFibreNames
}