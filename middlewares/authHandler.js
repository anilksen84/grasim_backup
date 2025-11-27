import httpStatus from "http-status";
import axios from "axios";
import userService from "../controllers/user/userService.js";
import https from 'https'
import { getKeyCloakURL } from "../helpers/commonFunctions.js";
import { APIError } from "../utils/api-error.js";
import { createCache } from 'cache-manager'
import Keyv from "keyv";

// INITIALIZING A CACHE STORE TO STORE THE USER DATA SO THAT THE USERINFO ENDPOINT IS NOT CALLED 
// FOR ALL THE REQUEST
// MAKING THE CACHED TIME AS ONLY 5 MINUTES
const memoryCache = createCache({
  stores: [new Keyv({
    ttl: 1000 * 60 * 5,
  })]
})
const checkTokenValidation = async (req, res, next) => {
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
    // GETTING THE USER FROM THE IN MEMORY CACHE ON THE BASIS OF TOKEN AS KEY
    const user = await memoryCache.get(token)

    // ADDING THE USER TO THE REQUEST OBJECT AND PROCEEDING FURTHER IF USER IS FOUND
    if (user) {
      req.user = user;
      next();
      return;
    }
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
             'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.3029.110 Safari/537.36'
           // 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.3029.110 Safari/537.36'
          },
          httpsAgent: httpsAgent
        }
      )
      .then((response, err) => {
        console.log("AXIOS REQUEST")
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
          userService.getUserById({ userId: response.data.sub })
            .then((data) => {
              if (data.length < 0) {
                throw new APIError(httpStatus.NOT_FOUND, "USER NOT FOUND")
              }
              const user = {
                userId: parseInt(data[0].userId),
                companyTypeId: data[0].company.companyTypeId,
                companyId: data[0].company.companyId,
                userType: data[0].userType,
                lastLogin: data[0].currentLogin,// adding to fetch the login time in session
                isDummy: data[0].isDummy, // Adding isDummy key to the logged-in user's object, to check for the user is dummy or real - Changes made on: 02.05.25
                email: data[0].email // Added the email for chen product access
              };

              // console.log('userdata',user)

              // const user = {
              //   userId: data[0].user_id,
              //   email: response.data.email,
              //   companyTypeId: data[0].company.companyTypeId,
              //   companyId: data[0].company.companyId,
              //   userType: data[0].userType,
              // };
              req.user = user;
              let isAdmin = false

              // CHECKING IF THE USER IS ADMIN AND ADDING A FLAG OF ADMIN IF THE USER IS ADMIN
              if (response.data.resource_access?.['realm-management']) {
                isAdmin = response.data.resource_access['realm-management'].roles.includes('realm-admin')
              }
              req.user.isAdmin = isAdmin

              // SETTING THE USER FROM CACHE 
              memoryCache.set(token, req.user).then((user) => {
                console.log("Cache set successfully ", user)
              }).catch((err) => {
                console.log("Cache error")
              })

              next();
            });
        }
      })
      .catch((err) => {
        if (err.response?.status == 401) {
          res.status(httpStatus.UNAUTHORIZED).json({
            error: 1,
            msg: "UNAUTHORIZED"
          });
          return
        }
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
          error: 1,
          msg: "SOME ERROR HAS OCCURRED",
          hostname: err.cause
        });
      });
  }
};

// MIDDLEWARE TO CHECK IF THE USER IS ADMIN and Addind the chen id for product access on UI.
const checkAdmin = (req, res, next) => {
  if (req.user.isAdmin || req.user.email ==='chen.tingting@adityabirla.com') {
    next()
    return
  }
  throw new APIError(httpStatus.FORBIDDEN, "PERMISSION DENIED")

}

export default {
  checkTokenValidation,
  checkAdmin
};
