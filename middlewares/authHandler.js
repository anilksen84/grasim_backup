import httpStatus from "http-status";
import axios from "axios";
import userService from "../controllers/user/userService.js";
import https from 'https'
import { getKeyCloakURL } from "../helpers/commonFunctions.js";
import authDAO from '../controllers/public/authentication/authenticationDAO.js'
import { APIError } from "../utils/api-error.js";

const checkTokenValidation = (req, res, next) => {
  let token = req.headers["authorization"];
  if (!token) {
    res.status(httpStatus.UNAUTHORIZED).send({
      success: false,
      msg: "PLEASE SEND THE AUTHORIZATION TOKEN",
    });
    return;
  }
  if (token.startsWith("Bearer ")) {
    // Remove Bearer from string
    token = token.slice(7, token.length);
  }
  if (token) {

    //  REMOVED STRICT SSL VALIDATION
    const httpsAgent = new https.Agent({
      rejectUnauthorized: false
    });



    axios
      .get(
        getKeyCloakURL(),
        {
          headers: {
            // add the token you received to the userinfo request, sent to keycloak
            Authorization: req.headers.authorization,
          },
          httpsAgent: httpsAgent
        }
      )
      .then((response, err) => {
        if (err) {
          res.status(httpStatus.UNAUTHORIZED).json({
            error: 1,
            msg: "UNAUTHORIZED USER"
          });
          return
        }
        // if the request status isn't "OK", the token is invalid
        if (response.status !== 200) {
          res.status(httpStatus.UNAUTHORIZED).json({
            error: 1,
            msg: "UNAUTHORIZED USER"
          });
          return
        }

        // the token is valid pass request onto your next function
        else {
          userService.getUserByEmail({ email: response.data.email })
            .then((data) => {
              if (data.length < 0) {
                throw new APIError(httpStatus.NOT_FOUND, "USER NOT FOUND")
              }
              // const user = {
              //   userId: data[0].userId,
              //   companyTypeId: data[0].company.companyTypeId,
              //   companyId: data[0].company.companyId,
              //   userType: data[0].userType,
              // };

              const user = {
                userId: data[0].user_id,
                email: response.data.email,
                companyTypeId: data[0].company.companyTypeId,
                companyId: data[0].company.companyId,
                userType: data[0].userType,
              };
              req.user = user;
              let isAdmin = false
              console.log("RESPONSE DATA ", response.data)
              // CHECKING IF THE USER IS ADMIN AND ADDING A FLAG OF ADMIN IF THE USER IS ADMIN
              if (response.data.resource_access?.['realm-management']) {
                isAdmin = response.data.resource_access['realm-management'].roles.includes('realm-admin')
              }
              req.user.isAdmin = isAdmin
              next();
            });
        }
      })
      .catch((err) => {
        console.log(err);
        if (err.response?.status == 401) {
          res.status(httpStatus.UNAUTHORIZED).json({
            error: 1,
            msg: "UNAUTHORIZED"
          });
          return
        }
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
          error: 1,
          msg: "SOME ERROR HAS OCCURRED"
        });
      });
  }
};

// MIDDLEWARE TO CHECK IF THE USER IS ADMIN
const checkAdmin = (req, res, next) => {
  if (req.user.isAdmin) {
    next()
    return
  }
  throw new APIError(httpStatus.FORBIDDEN, "PERMISSION DENIED")

}

export default {
  checkTokenValidation,
  checkAdmin
};
