import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import {getAllGarmentTypeDAO,getAllLableListDAO,getProductTypeDAO} from "./lookupsDAO.js"

const getAllGarmentTypeServices = async () => {
    return getAllGarmentTypeDAO()
  };
  const getAllLableListServices = async () => {
    return getAllLableListDAO()
  };

  const getProductTypeServices = async () => {
    return getProductTypeDAO()
  };
  
export {getAllGarmentTypeServices,getAllLableListServices,getProductTypeServices};
