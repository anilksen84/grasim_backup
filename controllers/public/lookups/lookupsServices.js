import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import lookupsDAO from "./lookupsDAO.js"

const getAllGarmentTypes = async () => {
    return lookupsDAO.getAllGarmentTypes()
  };
  const getAllLabels = async () => {
    return lookupsDAO.getAllLabels()
  };

  const getProductTypes = async () => {
    return lookupsDAO.getProductTypes()
  };
  
export default {getAllGarmentTypes,getAllLabels,getProductTypes};