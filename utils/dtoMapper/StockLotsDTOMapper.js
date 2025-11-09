import StockLotsDTO from "../../controllers/stocks/StockLotsDTO.js";
import ShipmentProductDTO from "../../controllers/shipment/ShipmentProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import ShipmentProductDTOMapper from "./ShipmentProductDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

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
        stock.sellerCompany.companyName = data.supplier_company_name != undefined ? data.supplier_company_name : null
        stock.sellerCompany.companyId = data.seller_company_key_id != undefined ? data.seller_company_key_id : null
        stock.buyerCompany.companyName = data.company_name != undefined ? data.company_name : null
        stock.buyerCompany.companyId = data.company_key_id != undefined ? data.company_key_id : null
        stock.product.productId = data.product_id != undefined ? data.product_id : null
        stock.product.productName = data.product_name != undefined ? data.product_name : null
        stock.product.birlaFibreName = data.birla_fibre_name != undefined ? data.birla_fibre_name : null
        stock.product.countValue = data.count_value != undefined ? data.count_value : null
        stock.product.productClassification = data.product_classification != undefined ? data.product_classification : null
        stock.productUOM = data.product_uom
        stock.blendPercentage = data.blend_percentage
        stock.productQty = qtyCheck(data.product_qty)
        stock.invoiceQty = qtyCheck(data.invoice_qty)
        stock.productConsumeQty = qtyCheck(data.product_consume_qty)
        stock.productTypeName = data.product_type_name
        stock.invoiceNumber = data.invoice_number
        stock.invoiceDate = data.invoice_date
      
        return stock
    }

}
    

export default StockLotsDTOMapper