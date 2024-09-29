import express from "express"
import stocksController from "../../controllers/stocks/stocksController.js";
import authHandler from '../../middlewares/authHandler.js'
const stocksRoute = express.Router()
stocksRoute.use(authHandler.checkTokenValidation)

//endpoint for getStocklotByid 
 stocksRoute.get("/:stockLotId",stocksController.getStocklotByid) ;

//endpoint for getAllstocksLotforCompany
stocksRoute.get("/:companyKeyid/stocksLotforCompany",stocksController.getAllstocksLotsforCompany);

//endpoints for getStocklots
stocksRoute.get("/",stocksController.getStocklots);
stocksRoute.get("/:shipmentProductId/lots",stocksController.getStockLotsByShipmentProductId);

export default stocksRoute;