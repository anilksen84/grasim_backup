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
    return {
        ordersStatus: totalOrdersStatus,
        knitsStatus: totalKnitsStatus,
        wovenStatus: totalWovenStatus,
        birlaWiseCount:birlaWiseCount,
        birlawiseKnitsCount:birlawiseKnitsCount,
        birlaWiseWovenCount:birlaWiseWovenCount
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
        ordersStatus: totalOrdersStatus,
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