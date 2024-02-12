import httpStatus from "http-status";
//import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
//import { logger } from "../../config/logger.js"; 

//import {ORDERS} from "../../helpers/commonStrings.js"
import registerServices from "./registerServices.js"
import registerValidator from "./registerValidator.js" 
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

  var filePath = fileURLToPath(import.meta.url);

  const register = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} register`,{filepath: filePath})
   //const orderId = req.params.orderId;
     // const validationData = await registerValidator.viewOrder.validateAsync({orderId});
      // const result = await registerServices.viewOrder(validationData);
      // res.status(httpStatus.OK).send({
      //   error: 0,
      //   msg: orderErrorMessage.success.orderDetails,
      //   data:  result,
      // });
  
    logger.info(`${LoggerMessages.infoMessages.exited} register`,{filepath: filePath})
  };

  export default { register }