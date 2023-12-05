/**
 * User controller
 *
 * @author Prashant Patil
 */
import httpStatus from 'http-status';
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

import { AdduserService } from './userServices.js';
import { addUser } from './userValidator.js';
// import { Logger } from '../../config/logger.js';
const getUser = async (req, res) => {
  const data = {
    uptime: process.uptime(),
    message: 'Ok',
    date: new Date(),
  };

  res.status(httpStatus.OK).send(data);
};

/* this function is created for add user with validation */
const createUser = async (req, res) => {
  try {
    // const {
    //   prefix, firstname, lastname, email_address, isdcode, phonenumber, userpassword,
    //    notify_usersemail, usertype, viewaccess, editaccess, deleteaccess
    // } = req.body;

    const validationData = await addUser.validateAsync({
      prefix:req.body.prefix, firstname: req.body.firstname, 
      lastname:req.body.lastname, email_address:req.body.email_address, isdcode:req.body.isdcode, phonenumber:req.body.phonenumber, userpassword:req.body.userpassword,
      notify_usersemail:req.body.notify_usersemail, usertype:req.body.usertype, viewaccess:req.body.viewaccess, editaccess:req.body.editaccess, deleteaccess:req.body.deleteaccess
    });
    const {prefix, firstname, lastname, email_address, isdcode, phonenumber, userpassword,
         notify_usersemail, usertype, viewaccess, editaccess, deleteaccess} = validationData
    console.log(validationData)    
    const addUsers = await AdduserService(prefix, firstname, lastname, email_address, isdcode, phonenumber, userpassword,
      notify_usersemail, usertype, viewaccess, editaccess, deleteaccess);

    res.status(httpStatus.OK).send({ error: 0, msg: "User successfully created", data: addUsers });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage = err.details && err.details.length > 0
        ? `${err.details[0].path.join('.')} ${err.details[0].message}`
        : 'Validation error';
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ error: 1, msg: errorMessage, data: null });
    }else {
      // For other types of errors, use a generic error message.
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ error: 1, msg: err.message, data: null });
    }
  }
};

export {
  getUser, createUser
};
