import StockLotsDTO from "../../controllers/stocks/StockLotsDTO.js";
import ShipmentProductDTO from "../../controllers/shipment/ShipmentProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import ShipmentProductDTOMapper from "./ShipmentProductDTOMapper.js";

class StockLotsDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const stock = new StockLotsDTO()
        
        stock.stockLotId = data.stock_lot_id
        stock.lotNumber = data.lot_number
        stock.shipmentId = data.shipment_id
        stock.productId = data.product_id
        stock.sellerCompany.companyName = data.seller_company_name != undefined ? data.seller_company_name : null
        stock.sellerCompany.companyId = data.seller_company_key_id != undefined ? data.seller_company_key_id : null
        stock.buyerCompany.companyName = data.company_key_id != undefined ? data.company_key_id : null
        stock.buyerCompany.companyId = data.company_key_id != undefined ? data.company_key_id : null
        stock.product.productId = data.product_id != undefined ? data.product_id : null
        stock.product.productName = data.product_name != undefined ? data.product_name : null
        stock.productUOM = data.product_uom
        stock.blendPercentage = data.blend_percentage
        stock.productQty = data.product_qty
        stock.productConsumeQty = data.product_consume_qty
      
        return stock
    }

}
    

export default StockLotsDTOMapper