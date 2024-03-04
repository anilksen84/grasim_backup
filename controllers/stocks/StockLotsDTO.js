import CompanyDTO from "../company/CompanyDTO.js"
import ProductDTO from "../product/ProductDTO.js"

class StockLotsDTO {
    stockLotId
    lotNumber
    shipmentId
    product = new ProductDTO()
    productUOM
    blendPercentage
    productQty
    productConsumeQty
    isDeleted
    createdBy
    createdDate
    sellerCompany = new CompanyDTO()
    buyerCompany = new CompanyDTO()
    
}

export default StockLotsDTO