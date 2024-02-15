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

    // const orderDetails = await serviceDAO.viewOrder(value) 
    // const productDetails = await serviceDAO.getOrderProduct(value)
    // const [OrdersDetail] = orderDetails
    // const orderDTO = new OrderDTOMapper().map(OrdersDetail, productDetails);
    // return orderDTO;
    //return 1
    value.isActive = 2
    const t = await sequelize.transaction();
    await sequelize.query(`BEGIN`);

        try {

        // Then, we do some calls passing this transaction as an option:

        await registerDAO.createCompany(value);

        const data = await sequelize.query(`SELECT MAX(company_id) as company_id FROM company`);

        const companyId = data[0][0].company_id 

        value.companyId = companyId

        await registerDAO.createCompanyTypeMap(value);

        const data2 = await sequelize.query(`SELECT MAX(company_key_id) as company_key_id FROM company_type_map`);

        const companyKeyId = data2[0][0].company_key_id 

        value.companyKeyId = companyKeyId


    if(value.companyTypeId == 11 ){

        await registerDAO.createForestProductMap( value);
    
    }

    if(value.companyTypeId == 10 ){

        await registerDAO.pulpConversionFactor(value);
    
    }
    
        await registerDAO.createCompanyRoles(value);

        await registerDAO.createUser(value);


        const isCompanyBuNameExists = await isCompanyBuNameDuplicateService({companyName:value.companyName})
        console.log('here2',isCompanyBuNameExists)
        if(isCompanyBuNameExists == 1){

            throw new APIError(httpStatus.CONFLICT, "Duplicate company business unit name");

        }else{
            await registerDAO.createCompanyBu(value);
        }
        // If the execution reaches this line, no errors were thrown.
        // We commit the transaction.
       // await t.commit();
       await sequelize.query(`COMMIT`);

        } catch (error) {
console.log('error')
        // If the execution reaches this line, an error was thrown.
        // We rollback the transaction.
        //await t.rollback();
        await sequelize.query(`ROLLBACK`);
        throw new APIError(httpStatus.CONFLICT, "Duplicate company business unit name");

        }
};

const isCompanyBuNameDuplicateService = async (value) => {
    
    var isExternalCompany = await registerDAO.checkCompanyBuExists(value)

    if (isExternalCompany[0].count > 0) {
       
       return 1;
    }else{
        
        return 0;
    }
    
}

const isCompanyNameDuplicateService = async (value) => {
    var isExternalCompany = await registerDAO.checkCompanyBuExists(value)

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

export default { register,isCompanyNameDuplicateService, checkUser,isCompanyBuNameDuplicateService}