import { QueryTypes } from 'sequelize';
import sequelize from '../../config/config.js';
import adminReportDAO from './adminReportDAO.js';
import commonFunctions from '../../utils/commonFunctions.js';

/*---------------------------GET SERVICES---------------------------*/

//Service to check if the TRF exixts
const getAdminReport = async () => {
  const res = await adminReportDAO.getAdminReport();
  return res;
};

const getAdminUserData = async () => {
  const res = await adminReportDAO.getAdminUserData();
  return res;
};

const getAdminProductData = async () => {
  const res = await adminReportDAO.getAdminProductData();
  return res;
};

const getAllStockProductData = async () => {
  const res = await adminReportDAO.getAllStockProductData();
  return res;
};

const getOrderShipmentData = async () => {
  const res = await adminReportDAO.getOrderShipmentData();
  return res;
};

// Service to get the order data in the Admin Reports
const getOrderData = async () => {
  const res = await adminReportDAO.getOrderData();
  return res;
};


export default {
    getAdminReport,
    getAdminUserData,
    getAdminProductData,
    getAllStockProductData,
    getOrderShipmentData,
    getOrderData
}