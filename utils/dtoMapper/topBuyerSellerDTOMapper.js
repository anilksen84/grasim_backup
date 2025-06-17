import topBuyerSellerDTO from "../../controllers/dashboard/topBuyerSellerDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class topBuyerSellerDTOMapper extends IDTOMapper {

    constructor() {
        super()
    }

    map(data) {
        const topBuyerSeller = new topBuyerSellerDTO()
        topBuyerSeller.buyerCompanykeyId = (data.buyer_company_key_id ? data.buyer_company_key_id : null)
        topBuyerSeller.supplierCompanykeyId = (data.supplier_company_key_id ? data.supplier_company_key_id : null)
        topBuyerSeller.totalCount = data.total
        topBuyerSeller.companyName = data.company_name
       // topBuyerSeller.companyTypeId = data.company_types
        return topBuyerSeller
    }
}

export default topBuyerSellerDTOMapper