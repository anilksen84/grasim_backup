import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize';
import registerDAO from "./registerDAO.js";
//import { ORDERS } from "../../helpers/commonStrings.js"
//import OrderDTOMapper from "../../utils/dtoMappers/orderDTOMapper.js";
//import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js";
//import { OrderProductEntityMapper } from "../../utils/entitiesMappers/OrderProductEntityMapper.js";
//import OrderProductDTOMapper from "../../utils/dtoMappers/OrderProductDTOMapper.js";
//import { orderErrorMessage } from "../../utils/Messages.js";
import httpStatus from "http-status";
//import { APIError } from "../../utils/api-error.js"

const viewOrder = async (value) => {
    const orderDetails = await serviceDAO.viewOrder(value) 
    const productDetails = await serviceDAO.getOrderProduct(value)
    const [OrdersDetail] = orderDetails
    const orderDTO = new OrderDTOMapper().map(OrdersDetail, productDetails);
    return orderDTO;
};

export default { viewOrder}