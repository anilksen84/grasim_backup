import { APIError } from "../../../utils/api-error.js";
import authenticationDAO from "./authenticationDAO.js";
import httpStatus from 'http-status'
import bcrypt from 'bcryptjs'
import userDAO from "../../user/userDAO.js";
import jwt from 'jsonwebtoken'

const login = async (result) => {
    
    const _user = await authenticationDAO.getUserFromUserEmail(result.email)
    if (_user == null) {
        throw new APIError(httpStatus.NOT_FOUND, "USER NOT FOUND ")
    }
    if (!bcrypt.compareSync(result.password, _user.password)) {
        throw new APIError(httpStatus.UNAUTHORIZED, "WRONG PASSWORD")
    }
    const userDetails = await userDAO.getUserById(_user.user_id)
    const user = {
        userId: _user.user_id,
        companyTypeId: userDetails[0].company_type_id,
        companyId: userDetails[0].company_key_id,
        userType: userDetails[0].user_type
    }
    const accessToken = jwt.sign(user, process.env.JWT_SECRET_STRING, {
        expiresIn: '1h'
    })
    const refreshToken = jwt.sign(user, process.env.JWT_SECRET_STRING, {
        expiresIn: '24h'
    })
    return [accessToken, refreshToken]
}

export default {
    login
}