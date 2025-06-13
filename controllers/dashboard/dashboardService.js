import { checkIfSomethingExists, checkIfSomethingExists2, getNextIdToInsert } from '../../helpers/commonFunctions.js';
import { APIError } from "../../utils/api-error.js"

import dashboardDAO from './dashboardDAO.js'
import httpStatus from 'http-status'
import sequelize from "../../config/config.js";



const getSentOrdersRecords = async (results) => {
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCount(results)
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
console.log('oooooooooooo1',obj1.total_orders.total_orders)
const keyName = "Partially Fulfilled";
    obj1["Pending"] = {
        order_status: "Pending",
        total_orders: obj1.total_orders.total_orders - (parseInt(obj1.Cancelled.total_orders) + parseInt(obj1.Fulfilled.total_orders) + parseInt(obj1[keyName].total_orders)),
        unique_supplier_count: (parseInt(obj1.Open.unique_supplier_count)  + parseInt(obj1.Placed.unique_supplier_count)),
        total_knits: (parseInt(obj1.Open.total_knits)  + parseInt(obj1.Placed.total_knits)),
        knits_volume: (parseInt(obj1.Open.knits_volume)  + parseInt(obj1.Placed.knits_volume)),
        total_woven: (parseInt(obj1.Open.total_woven)  + parseInt(obj1.Placed.total_woven)),
        woven_volume: (parseInt(obj1.Open.woven_volume)  + parseInt(obj1.Placed.woven_volume)),
    };

    obj1.total_orders.total_knits = (parseInt(obj1.Open.total_knits)  + parseInt(obj1.Placed.total_knits) + parseInt(obj1.Cancelled.total_knits) + parseInt(obj1.Fulfilled.total_knits) + parseInt(obj1[keyName].total_knits));
    obj1.total_orders.knits_volume = (parseInt(obj1.Open.knits_volume)  + parseInt(obj1.Placed.knits_volume) + parseInt(obj1.Cancelled.knits_volume) + parseInt(obj1.Fulfilled.knits_volume) + parseInt(obj1[keyName].knits_volume));
    obj1.total_orders.total_woven = (parseInt(obj1.Open.total_woven)  + parseInt(obj1.Placed.total_woven) + parseInt(obj1.Cancelled.total_woven) + parseInt(obj1.Fulfilled.total_woven) + parseInt(obj1[keyName].total_woven));
    obj1.total_orders.woven_volume = (parseInt(obj1.Open.woven_volume)  + parseInt(obj1.Placed.woven_volume) + parseInt(obj1.Cancelled.woven_volume) + parseInt(obj1.Fulfilled.woven_volume) + parseInt(obj1[keyName].woven_volume));

    return {
       
        ordersStatus:obj1,
        // knitsStatus: obj2,
        // wovenStatus: obj3,
        birlaWiseCount:obj4,
        birlawiseKnitsCount:obj5,
        birlaWiseWovenCount:obj6,
        topBuyers: getTopBuyerNames,
        topSellers:getTopSupplierNames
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