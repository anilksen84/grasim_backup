import httpStatus from "http-status";
import axios from "axios";
import userService from "../controllers/user/userService.js";

const checkTokenValidation = (req, res, next) => {
  let token = req.headers["authorization"];
  console.log("TOKEN IS ", token);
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
    axios
      .get(
        `http://localhost:8080/realms/greentrack-realm/protocol/openid-connect/userinfo`,
        {
          headers: {
            // add the token you received to the userinfo request, sent to keycloak
            Authorization: req.headers.authorization,
          },
        }
      )
      .then((response, err) => {
        if (err) throw new Error(err);
        console.log("response is for auth Handler ", response);
        // if the request status isn't "OK", the token is invalid
        if (response.status !== 200) {
          res.status(401).json({
            error: `unauthorized`,
          });
        }
        // the token is valid pass request onto your next function
        else {
          userService
            .getUserById({ userId: parseInt(response.data.sub) })
            .then((data) => {
              const user = {
                userId: data[0].userId,
                companyTypeId: data[0].company.companyTypeId,
                companyId: data[0].company.companyId,
                userType: data[0].userType,
              };
              req.user = user;
              console.log("REQ.USER is ", req.user);
              next();
            });
        }
      })
      .catch((err) => {
        console.log(err);
        res.status(500).json({
          error: 1,
          msg: "Cannot authenticate user now",
        });
      });
  }
};

export default {
  checkTokenValidation,
};
