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

const register = async (value) => {
    console.log(value)
    // const orderDetails = await serviceDAO.viewOrder(value) 
    // const productDetails = await serviceDAO.getOrderProduct(value)
    // const [OrdersDetail] = orderDetails
    // const orderDTO = new OrderDTOMapper().map(OrdersDetail, productDetails);
    // return orderDTO;
    //return 1

    const t = await sequelize.transaction();

        try {

        // Then, we do some calls passing this transaction as an option:

        const user = await registerDAO.createCompany(value, { transaction: t });

        await registerDAO.createCompanyTypeMap({
            firstName: 'Lisa',
            lastName: 'Simpson'
        }, { transaction: t });

    if(companytype_id == 11 ){

        await registerDAO.createForestProductMap({
            firstName: 'Lisa',
            lastName: 'Simpson'
        }, { transaction: t });
    
    }

    if(companytype_id == 10 ){

        await registerDAO.pulpConversionFactor({
            firstName: 'Lisa',
            lastName: 'Simpson'
        }, { transaction: t });
    
    }

        await registerDAO.createCompanyTypeMap({
            firstName: 'Lisa',
            lastName: 'Simpson'
        }, { transaction: t });

        // If the execution reaches this line, no errors were thrown.
        // We commit the transaction.
        await t.commit();

        } catch (error) {

        // If the execution reaches this line, an error was thrown.
        // We rollback the transaction.
        await t.rollback();

        }
};

const isCompanyNameDuplicateService = async (value) => {
    var isExternalCompany = await registerDAO.checkCompanyExists(value)

    if (isExternalCompany[0].count > 0) {
       var data = []
       data = [{ "exists":"Yes"}]
       return data;
    }else{
        var data = []
        data = [{ "exists":"No"}]
        return data;
    }
    
}

const checkUser = async (value) => {
    console.log('here',value)
    var isUser = await registerDAO.checkUser(value)
    if (isUser[0].count > 0) {
        var data = []
        data = [{ "exists":"Yes"}]
        return data;
     }else{
         var data = []
         data = [{ "exists":"No"}]
         return data;
     }
         
}

export default { register,isCompanyNameDuplicateService, checkUser}