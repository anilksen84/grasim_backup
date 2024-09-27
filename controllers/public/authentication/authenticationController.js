import httpStatus from "http-status";
import authenticationService from "./authenticationService.js";
import authenticationValidator from "./authenticationValidator.js";
import jwt from "jsonwebtoken";
import authenticationDAO from "./authenticationDAO.js";
import bcrypt from "bcryptjs";
import { APIError } from "../../../utils/api-error.js";
import { getUserRoleFromCompanyTypeId } from "../../../helpers/commonFunctions.js";

const login = async (req, res) => {
    const result = await authenticationValidator.loginValidator.validateAsync(
        req.body
    );
    const [accessToken, refreshToken] = await authenticationService.login(result);

    res
        .status(httpStatus.OK)
        .cookie("refresh_token", refreshToken, {
            httpOnly: true,
            maxAge: 3600000 * 24,
        })
        .send({
            success: true,
            msg: "User logged in successfully",
            token: accessToken,
        });
};

const refreshToken = async (req, res) => {
    const refreshToken = req.cookies["refresh_token"];
    if (!refreshToken) {
        return res.status(401).send("Access Denied. No refresh token provided.");
    }

    jwt.verify(refreshToken, process.env.JWT_SECRET_STRING, (err, user) => {
        if (err) {
            console.log(err);
            res.status(httpStatus.UNAUTHORIZED).send({
                success: false,
                msg: "TOKEN INVALID",
            });
        } else {
            const accessToken = jwt.sign(
                {
                    userId: user.userId,
                    companyTypeId: user.companyTypeId,
                    companyId: user.companyId,
                    userType: user.userType,
                },
                process.env.JWT_SECRET_STRING,
                { expiresIn: "1h" }
            );
            const refreshToken = jwt.sign(
                {
                    userId: user.userId,
                    companyTypeId: user.companyTypeId,
                    companyId: user.companyId,
                    userType: user.userType,
                },
                process.env.JWT_SECRET_STRING,
                {
                    expiresIn: "24h",
                }
            );
            res
                .status(httpStatus.OK)
                .cookie("refresh_token", refreshToken, {
                    httpOnly: true,
                    maxAge: 3600000 * 24,
                })
                .send({
                    success: true,
                    msg: "User logged in successfully",
                    token: accessToken,
                });
        }
    });
};

const logout = async (req, res) => {
    res.clearCookie("refresh_token");

    res.status(httpStatus.OK).send({
        success: true,
        msg: "User logged out successfully",
    });
};

const getUserbyEmail = async (req, res) => {
    const authHeader = req.headers['authorization']
    // if (authHeader.slice(7, authHeader.length) !== process.env.KEYCLOAK_SECRET) {
    //     res.status(httpStatus.INTERNAL_SERVER_ERROR).send("UNAUTHORIZED")
    //     return
    // }
    const email = req.params.email.toString().toLowerCase()
    console.log("EMAIL IS ", email)
    const user = await authenticationDAO.getUserFromUserEmail(email);
    const companyTypeId = await authenticationDAO.getCompanyTypeIdFromUserEmail(email)
    let role = ""
    role = getUserRoleFromCompanyTypeId(companyTypeId)
    console.log("EMAIL IS ", email, "ROLE IS", companyTypeId)
    if (user) {
        if (user.is_marketing_lab) {
            role = "marketingLab"
        }
        else if (user.is_tagging_team) {
            role = "taggingTeam"
        }
        const userData = {
            id: user.user_id,
            username: email,
            email: email,
            firstName: user.first_name,
            lastName: user.last_name,
            emailVerified: "true",
            enabled: user.is_active === 1 ? "true" : "false",
            roles: [
                role
            ],
            requiredActions: [],
        };
        // const userData = {
        //   id: 12121,
        //   username: 'nairajith1507@gmail.com',
        //   email: 'nairajith1507@gmail.com',
        //   firstName: 'Ajith',
        //   lastName: 'Nair',
        //   emailVerified: "true",
        //   enabled: "true",
        //   roles: [],
        //   requiredActions: [],
        // };
        console.log("userData  ", userData)
        res.json(userData);
        return
    } else {
        throw new APIError(httpStatus.NOT_FOUND, "USER NOT FOUND")
    }

};

const verifyPassword = async (req, res) => {
    const email = req.params.email.toString().toLowerCase()
    const user = await authenticationDAO.getUserFromUserEmail(email);
    const authHeader = req.headers['authorization']
    // if (authHeader.slice(7, authHeader.length) !== process.env.KEYCLOAK_SECRET) {
    //     res.status(httpStatus.INTERNAL_SERVER_ERROR).send("UNAUTHORIZED")
    //     return
    // }
    const status = bcrypt.compareSync(req.body.password, user.password);
    if (status) {
        res.status(httpStatus.OK).send("OK");
        return
    } else {
        res.status(401).send("NOT OK");
        return
    }
};

export default {
    login,
    logout,
    refreshToken,
    getUserbyEmail,
    verifyPassword,
};
