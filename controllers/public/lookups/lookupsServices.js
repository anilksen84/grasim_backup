import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import {getAllGarmentTypesDAO,getAllLabelsDAO,getProductTypesDAO} from "./lookUpsDAO.js"

const getAllGarmentTypesServices = async () => {
    return getAllGarmentTypesDAO()
  };
  const getAllLabelsServices = async () => {
    return getAllLabelsDAO()
  };

  const getProductTypesServices = async () => {
    return getProductTypesDAO()
  };
  
export {getAllGarmentTypesServices,getAllLabelsServices,getProductTypesServices};