import httpStatus from "http-status"
import authenticationService from "./authenticationService.js"
import authenticationValidator from "./authenticationValidator.js"
import jwt from 'jsonwebtoken'

const login = async (req, res) => {
    const result = await authenticationValidator.loginValidator.validateAsync(req.body)
    const [accessToken, refreshToken] = await authenticationService.login(result)

    res.status(httpStatus.OK)
        .cookie("refresh_token", refreshToken, {
            httpOnly: true,
            maxAge: 3600000 * 24
        })
        .send({
            success: true,
            msg: "User logged in successfully",
            token: accessToken
        })
}

const refreshToken = async (req, res) => {
    const refreshToken = req.cookies['refresh_token'];
    if (!refreshToken) {
        return res.status(401).send('Access Denied. No refresh token provided.');
    }


    jwt.verify(refreshToken, process.env.JWT_SECRET_STRING, (err, user) => {
        if (err) {
            console.log(err)
            res.status(httpStatus.UNAUTHORIZED).
                send({
                    success: false,
                    msg: "TOKEN INVALID",
                })
        }
        else {
            const accessToken = jwt.sign({
                userId: user.userId,
                companyTypeId: user.companyTypeId,
                companyId: user.companyId,
                userType: user.userType,
            }, process.env.JWT_SECRET_STRING, { expiresIn: '1h' });
            const refreshToken = jwt.sign({
                userId: user.userId,
                companyTypeId: user.companyTypeId,
                companyId: user.companyId,
                userType: user.userType,
            }, process.env.JWT_SECRET_STRING, {
                expiresIn: '24h'
            })
            res.status(httpStatus.OK)
                .cookie("refresh_token", refreshToken, {
                    httpOnly: true,
                    maxAge: 3600000 * 24
                })
                .send({
                    success: true,
                    msg: "User logged in successfully",
                    token: accessToken
                });
        }
    })
}

const logout = async (req, res) => {
    res.clearCookie('refresh_token')

    res.status(httpStatus.OK)
        .send({
            success: true,
            msg: "User logged out successfully"
        })
}

export default {
    login,
    logout,
    refreshToken
}