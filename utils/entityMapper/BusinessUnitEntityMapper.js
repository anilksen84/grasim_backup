import BusinessUnitEntity from "../../controllers/businessUnit/businessUnitEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";


class BusinessUnitEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data, userId) {
        const businessUnit = new BusinessUnitEntity()
        businessUnit.company_id = data.companyId
        businessUnit.company_bu_name = data.companyBusinessUnitName
        businessUnit.company_bu_address = data.companyBusinessUnitAddress
        businessUnit.country = data.country
        businessUnit.zip = data.zip
        businessUnit.state = data.state
        businessUnit.city = data.city
        businessUnit.email_address = data.emailAddress
        businessUnit.isd_code = data.isdCode
        businessUnit.phone_number = data.phoneNumber
        businessUnit.created_by = userId
        return businessUnit
    }
}

export default BusinessUnitEntityMapper