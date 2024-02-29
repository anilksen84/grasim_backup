import StockLotsDTO from "../stocks/StockLotsDTO.js"
// import ProductDTO from "../product/ProductDTO.js"

class ShipmentProductLotDTO {
    shipmentProductLotId
    shipmentProductId
    shipmentProductLotNo
    invoiceNumber
    // consumeStockLotId
    // consumeLotNumber
    // consumeProductId
    // consumeProductQty
    // isDeleted
    // createdBy
    // createdDate
    stock = new StockLotsDTO()
    // product = new ProductDTO()
   // shipmentProduct = new ShipmentProductDTO()

    //TODO : import orderDTO
    // order = new OrderDTO() 
}

export default ShipmentProductLotDTO