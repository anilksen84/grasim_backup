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
    invoiceQty
    productConsumeQty
    isDeleted
    createdBy
    createdDate
    invoiceDate
    sellerCompany = new CompanyDTO()
    buyerCompany = new CompanyDTO()
    
}

export default StockLotsDTO