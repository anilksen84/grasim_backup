import BusinessUnitDTO from "../../controllers/businessUnit/businessUnitDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class BusinessUnitDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }
    map(data) {
        const businessUnit = new BusinessUnitDTO()
        businessUnit.city = data.city
        businessUnit.companyBuAddress = data.company_bu_address
        businessUnit.companyBuId = data.company_bu_id
        businessUnit.companyBuName = data.company_bu_name
        businessUnit.companyName = data.company_name
        businessUnit.companyId = data.company_id
        businessUnit.country = data.country
        businessUnit.createdBy = data.created_by
        businessUnit.createdDate = data.created_date
        businessUnit.emailAddress = data.email_address
        businessUnit.isDeleted = data.is_deleted
        businessUnit.isdCode = data.isd_code
        businessUnit.modifiedBy = data.modified_by
        businessUnit.modifiedDate = data.modified_date
        businessUnit.phoneNumber = data.phone_number
        businessUnit.state = data.state
        businessUnit.zip = data.zip
        return businessUnit
    }
}

export default BusinessUnitDTOMapper