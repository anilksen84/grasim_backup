import authenticationService from "./authenticationService.js"
import authenticationValidator from "./authenticationValidator.js"

const login = async (req, res) => {
    const result = await authenticationValidator.loginValidator.validateAsync(req.body)
    const user = await authenticationService.login(result)
    req.session.userId = user.userId,
        req.session.companyTypeId = user.companyTypeId
    req.session.companyId = user.companyId
    req.userType = user.userType

    res.send({
        success: true,
        msg: "User Logged in Successfully",
        data: 1
    })
}

export default {
    login
}