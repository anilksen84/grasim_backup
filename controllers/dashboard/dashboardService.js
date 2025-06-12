import { checkIfSomethingExists, checkIfSomethingExists2, getNextIdToInsert } from '../../helpers/commonFunctions.js';
import { APIError } from "../../utils/api-error.js"
import BirlaFibreDTOMapper from '../../utils/dtoMapper/BirlaFibreDTOMapper.js';
import ProductDTOMapper from '../../utils/dtoMapper/ProductDTOMapper.js';
import ProductEntityMapper from '../../utils/entityMapper/ProductEntityMapper.js';
import dashboardDAO from './dashboardDAO.js'
import httpStatus from 'http-status'



const getSentOrdersRecords = async (results) => {
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCount(results)
    const totalKnitsStatus = await dashboardDAO.getSentOrderknitsStatus(results)
    const totalWovenStatus = await dashboardDAO.getSentOrderWovenStatus(results)
    //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountSentOrders(results)
    const birlawiseKnitsCount = await dashboardDAO.birlaFibreWiseKnitsCountSentOrders(results)
    const birlaWiseWovenCount = await dashboardDAO.birlaFibreWiseWovenCountSentOrders(results)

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

    return {
        ordersStatus:obj1,
        // knitsStatus: obj2,
        // wovenStatus: obj3,
        birlaWiseCount:obj4,
        birlawiseKnitsCount:obj5,
        birlaWiseWovenCount:obj6
       // suppliersStatus: totalSuppliersCount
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



export default {
    getSentOrdersRecords,
    getReceivedOrdersRecords
}