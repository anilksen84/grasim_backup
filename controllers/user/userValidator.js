// const Joi = require('joi');
import Joi from 'joi'
import {usersErrorMessage} from '../../utils/Messages.js'

const login = {
    body: {
        email: Joi.string()
            .email()
            .required(),
        password: Joi.string().required(),
    },
};

const register = {
    body: {
        firstName: Joi.string().required(),
        lastName: Joi.string().required(),
        email: Joi.string()
            .email()
            .required(),
        password: Joi.string().required(),
    },
};
const addUser = Joi.object({
    prefix: Joi.string().required(),
    firstname: Joi.string().required(),
    lastname: Joi.string().required(),
    email_address: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } })
      .error(new Error(usersErrorMessage.success.EMAILFORMATORERROR)),
    isdcode: Joi.string().required(),
    phonenumber: Joi.string().required(),
    userpassword: Joi.string().required(),
    notify_usersemail: Joi.string().required(),
    usertype: Joi.number().required(),
    viewaccess: Joi.number().required(),
    editaccess: Joi.number().required(),
    deleteaccess: Joi.number().required(),
  });
// const addUser = {
//     body: {
//         prefix: Joi.string().required(),
//         firstname: Joi.string().required(),
//         lastname: Joi.string().required(),
//         email_address: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } })
//             .error(new Error('Its require')),
//         isdcode: Joi.string().required(),
//         phonenumber: Joi.string().required(),
//         userpassword: Joi.string().required(),
//         company_keyid: Joi.string().required(),
//         notify_usersemail: Joi.string().required(),
//         usertype: Joi.string().required(),
//         viewaccess: Joi.number().required(),
//         editaccess: Joi.number().required(),
//         deleteaccess: Joi.number().required(),

//     }
// }
export { login, register, addUser }