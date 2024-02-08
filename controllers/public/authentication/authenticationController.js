import httpStatus from "http-status"
import authenticationService from "./authenticationService.js"
import authenticationValidator from "./authenticationValidator.js"

const login = async (req, res) => {
    const result = await authenticationValidator.loginValidator.validateAsync(req.body)
    const token = await authenticationService.login(result)

    res.status(httpStatus.OK)
        .cookie("access_token", token, {
            httpOnly: true,
            maxAge: 3600000 * 24
        })
        .send({
            success: true,
            msg: "User logged in successfully",
            token: token
        })
}

const logout = async (req, res) => {
    res.clearCookie('access_token')

    res.status(httpStatus.OK)
        .send({
            success: true,
            msg: "User logged out successfully"
        })
}

export default {
    login,
    logout
}