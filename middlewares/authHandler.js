
import jwt from "jsonwebtoken"
import httpStatus from "http-status";

const checkTokenValidation = (req, res, next) => {
    let token = req.cookies.access_token || req.headers['authorization'];
    if (!token) {
        res.status(httpStatus.UNAUTHORIZED).send({
            success: false,
            msg: "PLEASE SEND THE AUTHORIZATION TOKEN"
        })
        return
    }
    if (token.startsWith('Bearer ')) {
        // Remove Bearer from string
        token = token.slice(7, token.length);
    }
    if (token) {
        jwt.verify(token, process.env.JWT_SECRET_STRING, (err, user) => {
            if (err) {
                res.status(httpStatus.UNAUTHORIZED).
                    send({
                        success: false,
                        msg: "TOKEN INVALID",
                    })
            }
            else {
                req.user = user
                next()
            }
        })
    }
}

export default {
    checkTokenValidation
}