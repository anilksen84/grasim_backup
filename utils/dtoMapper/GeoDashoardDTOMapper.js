import GeoDashboardDTO from "../../controllers/dashboard/geoDashbordDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class GeoDashboardDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const geo = new GeoDashboardDTO()
        geo.companyId = data.company_id 
        geo.companyName = data.company_name
       // company.companyTypeId = data.company_type_id
        geo.companyTypeName = data.company_type       
        geo.longitude = data.longitude
        geo.latitude = data.latitude
        geo.totalOrder = data.total_orders
        geo.totalShipments = data.total_shipments
        
        return geo
    }
}

export default GeoDashboardDTOMapper