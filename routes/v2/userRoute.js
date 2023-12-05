import express from 'express';

import { getUser, createUser } from '../../controllers/user/userController.js';
// import param from 'express-validation';
import * as userValidator from '../../controllers/user/userValidator.js';

const router = express.Router();

// const getUserRoute = async (req, res) => {
//   const data = {
//     uptime: process.uptime(),
//     message: 'Ok',
//     date: new Date(),
//   };

//   res.status(httpStatus.OK).send(data);
// };
// router.post('/addUser', param(userValidator.addUser), createUser);
router.post('/addUser', createUser);
export default router;
