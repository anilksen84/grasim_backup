import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../../utils/Messages.js'
import { logger } from "../../../config/logger.js"; 

//import {ORDERS} from "../../helpers/commonStrings.js"
import registerServices from "./registerServices.js"
import registerValidator from "./registerValidator.js" 
import {COMPANIES} from "../../../helpers/commonStrings.js"
import { fileURLToPath } from "url";
import { EMAIL_SUBJECTS } from "../../../helpers/commonStrings.js";
import emailController from "../../email/emailController.js";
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
        
        const validationData = await registerValidator.register.validateAsync(req.body);
        const result = await registerServices.register(validationData);
          res.status(httpStatus.OK).send({
            error: 0,
            success: true,
            msg: COMPANIES.CREATED_SUCCESS_MESSAGE,
            data:  result,
          });
          if(result){    console.log('wwwwwwwwwww')
          let emailData = {
            prefix: validationData.uPrefix == 1 ? 'Ms.' : validationData.uPrefix == 2 ? 'Mr.' : 'Mrs.',
            firstName: validationData.uFirstName,
            lastName: validationData.uLastName,
            phoneNumber: validationData.phoneNumber,
            companyName: validationData.companyName,
            companyTypeName: validationData.companyTypeName,
            companyAddress: validationData.companyAddress,
            email: validationData.emailAddress,
            subject: EMAIL_SUBJECTS.COMPANY_REGISTERED,
            company_registered: true,
        };
        emailController.sendEmail(emailData);
      }
   logger.info(`${LoggerMessages.infoMessages.exited} register`,{filepath: filePath})
  };

const checkCompanyName = async (req, res) => { 
  logger.info(`${LoggerMessages.infoMessages.entered} checkCompanyName`,{filepath: filePath})
      
      const validationData = await registerValidator.companyName.validateAsync(req.query);
      const result = await registerServices.isCompanyNameDuplicateService(validationData);
      
        res.status(httpStatus.OK).send({
          error: 0,
          data:  result,
        });

 logger.info(`${LoggerMessages.infoMessages.exited} checkCompanyName`,{filepath: filePath})
};

const checkUserExists = async (req, res) => { 
  logger.info(`${LoggerMessages.infoMessages.entered} checkUserExists`,{filepath: filePath})
      
      const validationData = await registerValidator.checkUser.validateAsync(req.query);
      const result = await registerServices.checkUser(validationData);
        res.status(httpStatus.OK).send({
          error: 0,
          data:  result,
        });

 logger.info(`${LoggerMessages.infoMessages.exited} checkUserExists`,{filepath: filePath})
};

  export default { register, checkCompanyName, checkUserExists }