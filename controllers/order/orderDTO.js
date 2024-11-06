// export class GetUomDTO {
//     uom;
//     uomId;
//     constructor(uomData) {
//         this.uom = uomData.uom;
//         this.uomId = uomData.uom_id;
//       }
// }

// order, order_product, product, company,

//import { CompanyViewsDTO } from "./companyViewsDTO"
import CompanyDTO from "../company/CompanyDTO.js";
import ProductDTO from "../product/ProductDTO.js";
import OrderProductDTO from "./OrderProductDTO.js";
 class OrderDTO{
  orderId;	
  orderNumber;	
  orderCompanyKeyId;	
  supplierCompany = new CompanyDTO(); 
  buyerCompany = new CompanyDTO();
  orderLinkingId;
  orderProduct ;
  orderDate;	
  orderExpectedDate;	
  orderDescription;	
  orderStatus;	
  isOrderPlaced	
  isLinked	
  isDeleted	
  assetId	
  isCancelled	
  cancellationDate	
  cancellationReason	
  isFulfilled	
  fulfilledDate	
  isRead	
  createdDate	
  createdBy	
  modifiedDate	
  modifiedBy
  isFulfilledEnabled
  isCsv
  orderStage
  linkedOrderNumber
  linkedBuyerName
  linkedBuyerProductName
  linkedBuyerProductQty
  linkedBuyerProductUom
  shipmentStatus
  orderProducts = []
}
export default OrderDTO


