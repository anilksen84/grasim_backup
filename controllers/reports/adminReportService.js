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


export default {
    getAdminReport
}