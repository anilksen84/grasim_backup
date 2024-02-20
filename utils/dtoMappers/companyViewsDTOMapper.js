import { CompanyViewsDTO } from "../DTO/companyViewsDTO.js";
import {IDTOMapper} from "./IDTOMapper.js";

class CompanyViewsDTOMapper {
    static getOrderDetails(data) {
        let objOrder = new CompanyViewsDTO();
        console.log("objOrder",objOrder)
        // data.map((data) => {
        //     objOrder = new CompanyViewsDTO(data);
        //     objOrder.setOrderDetails(data);
        // });
        // return objOrder.getViewOrderDetails();
    }
}

export { 
    CompanyViewsDTOMapper };