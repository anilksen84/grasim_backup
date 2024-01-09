import sequelize from "../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';
import shipmentDAO from './shipmentDAO.js'

const getNewShipmentCount = async (value) => {
    return await shipmentDAO.getNewShipmentCount(value);
}

export default {getNewShipmentCount}