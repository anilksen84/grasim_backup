import CompanyViewDTO from "../company/CompanyDTO.js"

class UserDTO {
    userId
    firstName
    lastName
    email
    phoneNumber
    prefix
    additionalPhone
    company = new CompanyViewDTO()
    notifyUsersEmail
    isActive
    isDeleted
    isSuperUser
    isAccounts
    isMarketingTracer
    isMarketingLab
    createdDate
    modifiedDate
    isTaggingTeam
    isdCode
    additionalIsdCode
    passwordModifiedDate
    userIpAddress
    isDummy
    userType
    viewAccess
    editAccess
    deleteAccess
    currentLogin
    lastLogin
    tracerNotify
    transactionNotify
}

export default UserDTO