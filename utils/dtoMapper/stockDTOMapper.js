import stockDTO from "../../controllers/dashboard/stockDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";


class stockDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const stock = new stockDTO()
        stock.birlaFibreName = data.birla_fibre_name
        stock.availableQuantity = qtyCheck(data.available_product_qty)
        stock.totalProductQuantity = qtyCheck(data.total_product_qty)
        stock.consumedProductQuantity = qtyCheck(data.consumed_product_qty)
        stock.productClassification = data.product_classification
        return stock
    }

}
    

export default stockDTOMapper