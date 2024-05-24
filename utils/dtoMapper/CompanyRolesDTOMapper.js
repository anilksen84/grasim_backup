import CompanyRolesDTO from "../../controllers/public/lookups/CompanyRolesDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class CompanyDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const company = new CompanyRolesDTO()
        company.companyRolesIds = data.company_role_id == undefined ? data.company_role_id : data.company_role_id
        company.companyRoleName = data.company_rolename
        company.companyRoleShortname = data.company_role_shortname
 
        return company
    }
}

export default CompanyDTOMapper