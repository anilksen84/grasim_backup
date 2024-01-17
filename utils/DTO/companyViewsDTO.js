import { OrderDTO } from "./orderDTO.js"

export class CompanyViewsDTO{
        companyKeyId
        companyId 
        companyTypeId 
        companyTypeName 
        companyTypeShortname
        companyName 
        isDeleted 
        parentCompanyId 
        longitude 
        latitude 
        state 
        city 
        country 
        isExternal 
        isActive
        order;

        constructor(data){
            console.log("data",data)
            this.companyKeyId = data?.company_key_id;
            this.companyId = data?.company_id;
            this.companyTypeId = data?.company_type_id;
            this.companyTypeName = data?.company_type_name
            this.companyTypeShortname = data?.company_type_shortname
            this.companyName = data?.company_name
            this.isDeleted = data?.is_deleted
            this.parentCompanyId = data?.parent_company_id;
            this.longitude = data?.longitude; 
            this.latitude =  data?.latitude;
            this.state = data?.state;
            this.city = data?.city;
            this.country = data?.country;
            this.isExternal = data?.is_external; 
            this.isActive = data?.is_active; 
            this.order=[];
        }

        setOrderDetails(data) {
            //console.log("I'm setter");
            //console.log("new OrderDTO(data)",new OrderDTO(data))
            this.order.push(new OrderDTO(data))
            //console.log("this.order.push(new OrderDTO(data)",this.order);
        } 
        
        getViewOrderDetails(){
            //console.log("this.order in getViewOrderDetails",this.order)
            return{
                orderId: this.order[0].orderId,
                orderCompanyKeyId: this.order[0].companyKeyId, 
                orderCompanyName : this.companyName,
                supplierCompanyKeyId : this.order[0].supplierCompanyKeyId,
                supplierCompanyName : this.companyName,
                orderDate: this.order[0].orderDate,	
                orderExpectedDate: this.order[0].orderExpectedDate,	
                orderDescription: this.order[0].orderDescription,	
                orderStatus: this.order[0].orderStatus,
                orderNumber: this.order[0].orderNumber,
                assetId: this.order[0].assetId,
                createdDate: this.order[0].createdDate,
                createdBy: this.order[0].createdBy,	
                isLinked: this.order[0].isLinked,
                cancellationDate: this.order[0].cancellationDate,
                cancellationReason: this.order[0].cancellationReason
            }

        }

}

  