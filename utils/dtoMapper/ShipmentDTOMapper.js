import ShipmentDTO from "../../controllers/shipment/ShipmentDTO.js";
import ShipmentProductDTO from "../../controllers/shipment/ShipmentProductDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import ShipmentProductDTOMapper from "./ShipmentProductDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class ShipmentDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(shipmentData, productData) {
        const shipment = new ShipmentDTO()
        shipment.shipmentId = shipmentData.shipment_id
        shipment.invoiceNumber = shipmentData.invoice_number
        shipment.invoiceDate = shipmentData.invoice_date
        shipment.shipmentTransportMode = shipmentData.shipment_transport_mode
        shipment.shipmentDescription = shipmentData.shipment_description
        shipment.sellerCompany.companyName = shipmentData.seller_company_name != undefined ? shipmentData.seller_company_name : null
        shipment.sellerCompany.companyId = shipmentData.seller_company_key_id != undefined ? shipmentData.seller_company_key_id : null
        shipment.buyerCompany.companyName = shipmentData.buyer_company_name != undefined ? shipmentData.buyer_company_name : null
        shipment.buyerCompany.parentCompanyId = shipmentData.buyer_parent_company_id != undefined ? shipmentData.buyer_parent_company_id : null
        shipment.buyerCompany.parentCompanyName = shipmentData.buyer_parent_company_name != undefined ? shipmentData.buyer_parent_company_name : null
        shipment.buyerCompany.companyId = shipmentData.buyer_company_key_id != undefined ? shipmentData.buyer_company_key_id : null
        shipment.buyerCompany.latitude = shipmentData.buyer_lat != undefined ? shipmentData.buyer_lat : null
        shipment.buyerCompany.longitude = shipmentData.buyer_lng != undefined ? shipmentData.buyer_lng : null
        shipment.buyerCompany.city = shipmentData.buyer_city != undefined ? shipmentData.buyer_city : null
        shipment.buyerCompany.state = shipmentData.buyer_state != undefined ? shipmentData.buyer_state : null
        shipment.buyerCompany.country = shipmentData.buyer_country != undefined ? shipmentData.buyer_country : null
        shipment.buyerCompany.companyTypeShortname = shipmentData.buyer_company_type_name != undefined ? shipmentData.buyer_company_type_name : null
        shipment.sellerCompany.companyBuId = shipmentData.seller_company_bu_id != undefined ? shipmentData.seller_company_bu_id : null
        shipment.sellerCompany.latitude = shipmentData.seller_lat != undefined ? shipmentData.seller_lat : null
        shipment.sellerCompany.longitude = shipmentData.seller_lng != undefined ? shipmentData.seller_lng : null
        shipment.sellerCompany.city = shipmentData.seller_city != undefined ? shipmentData.seller_city : null
        shipment.sellerCompany.state = shipmentData.seller_state != undefined ? shipmentData.seller_state : null
        shipment.sellerCompany.country = shipmentData.seller_country != undefined ? shipmentData.seller_country : null
        shipment.sellerCompany.companyTypeShortname = shipmentData.seller_company_type_name != undefined ? shipmentData.seller_company_type_name : null

        shipment.buyerCompany.companyBuId = shipmentData.buyer_company_bu_id != undefined ? shipmentData.buyer_company_bu_id : null
        shipment.isLinked = shipmentData.is_linked
        shipment.assetId = shipmentData.asset_id != undefined ? shipmentData.asset_id : null
        shipment.certificate = shipmentData.certificate != undefined ? shipmentData.certificate : null
        shipment.rInvoiceNumber = shipmentData.r_invoice_number != undefined ? shipmentData.r_invoice_number : null
        shipment.consumeProductUom = shipmentData.consume_product_uom != undefined ? shipmentData.consume_product_uom : null
        shipment.consumeProductQty = shipmentData.consume_product_qty != undefined ? qtyCheck(shipmentData.consume_product_qty) : null
        shipment.tempWrapWeftConsume = shipmentData.temp_wrap_weft_consume != undefined ? shipmentData.temp_wrap_weft_consume : null
        shipment.supplierCompanyKeyId2 = shipmentData.supplier_company_key_id != undefined ? shipmentData.supplier_company_key_id : null
        shipment.status = shipmentData.status
        shipment.isShipped = shipmentData.is_shipped
        shipment.shipmentDate = shipmentData.shipment_date
        shipment.isReceived = shipmentData.is_received
        shipment.receivedDate = shipmentData.received_date
        shipment.isCancelled = shipmentData.is_cancelled
        shipment.cancellationDate = shipmentData.cancellation_date
        shipment.cancellationReason = shipmentData.cancellation_reason
        shipment.createdDate = shipmentData.created_date
        shipment.orderCreatedDate = shipmentData.order_created_date
        shipment.isRejected = shipmentData.is_rejected
        shipment.rejectedDate = shipmentData.rejected_date
        shipment.rejectedReason = shipmentData.rejected_reason
        shipment.isRead = shipmentData.is_read
        shipment.orderId = shipmentData.order_id
        shipment.orderNumber = shipmentData.order_number
        shipment.forestCompanyKeyId = shipmentData.linked_forest_key_id
        shipment.linkForestCompanyName = shipmentData.linked_forest_name
        shipment.linkedPo = shipmentData.linked_po != undefined ? shipmentData.linked_po : null
        if (productData != undefined) { // this condition is executed in the case of view Shipment
            shipment.shipmentProducts = productData.map((product) => new ShipmentProductDTOMapper().map(product))
        } else if (shipmentData.product_name != undefined) {// this condition is executed in the case of download Shipment

            const productArray = [{
                shipment_product_lot_no: shipmentData.shipment_product_lot_no, fibre_product_names: shipmentData.fibre_product_names, fibre_product_qty_per_unit: shipmentData.fibre_product_qty_per_unit,
                birla_fibre_names: shipmentData.birla_fibre_names, birla_fibre_qty_per_unit: shipmentData.birla_fibre_qty_per_unit, product_name: shipmentData.product_name, birla_fibre_name: shipmentData.birla_fibre_name,
                product_classification: shipmentData.product_classification, count_value: shipmentData.count_value, product_qty: qtyCheck(shipmentData.product_qty), product_uom: shipmentData.product_uom, product_description: shipmentData.product_description,
                process_loss_garmenter: shipmentData.process_loss_garmenter, process_loss_ffm: shipmentData.process_loss_ffm, process_loss_gfm: shipmentData.process_loss_gfm, process_loss_spinner: shipmentData.process_loss_spinner, process_loss_flatknitting: shipmentData.process_loss_flatknitting,
                blend_percentage: shipmentData.blend_percentage, product_qty_received: qtyCheck(shipmentData.product_qty_received), product_received_description: shipmentData.product_received_description,
                glm: shipmentData.glm, mpg: shipmentData.mpg, fabric_gsm: shipmentData.fabric_gsm, fabric_width: shipmentData.fabric_width, epi: shipmentData.epi, ppi: shipmentData.ppi, gpg: shipmentData.gpg, gauge: shipmentData.gauge, 
                yarn_count: shipmentData.yarn_count, diameter: shipmentData.diameter, stitch_length: shipmentData.stitch_length, course_length: shipmentData.course_length
            }]
            shipment.shipmentProducts = productArray.map((product) => new ShipmentProductDTOMapper().map(product))
        } else if (shipmentData.productData != undefined) { // this condition is executed in the case of Incoming Shipment
            const rawData = shipmentData.productData[0]
            shipment.shipmentProducts = rawData.map((product) => new ShipmentProductDTOMapper().map(product))
        } else { // this condition is executed in the case of Incoming Shipment

            shipment.shipmentProducts = []
        }

        // shipment.shipmentProduct.productName = shipmentData.product_name
        // shipment.shipmentProduct.productDescription = shipmentData.product_description
        // shipment.shipmentProduct.productQty = shipmentData.product_qty
        // shipment.shipmentProduct.productUOM = shipmentData.product_uom
        // shipment.shipmentProduct.productQtReceived = shipmentData.product_qty_received
        // shipment.shipmentProduct.productDescription = shipmentData.product_received_description
        //TODO : ADD FOR ORDER
        //shipment.order.orderId = shipmentData.order_id
        //shipment.order.linkedPO = shipmentData.linked_po
        return shipment
    }


    // mapShipmentDownload(shipmentData) {
    //     const shipment = new ShipmentDTO()
    //     shipment.shipmentId = shipmentData.shipment_id
    //     shipment.invoiceNumber = shipmentData.invoice_number
    //     shipment.invoiceDate = shipmentData.invoice_date
    //     shipment.shipmentTransportMode = shipmentData.shipment_transport_mode
    //     shipment.sellerCompany.companyName = shipmentData.seller_company_name != undefined ? shipmentData.seller_company_name : null
    //     shipment.sellerCompany.companyId = shipmentData.seller_company_key_id != undefined ? shipmentData.seller_company_key_id : null
    //     shipment.buyerCompany.companyName = shipmentData.buyer_company_name != undefined ? shipmentData.buyer_company_name : null
    //     shipment.buyerCompany.parentCompanyId = shipmentData.buyer_parent_company_id != undefined ? shipmentData.buyer_parent_company_id : null
    //     shipment.buyerCompany.parentCompanyName = shipmentData.buyer_parent_company_name != undefined ? shipmentData.buyer_parent_company_name : null
    //     shipment.buyerCompany.companyId = shipmentData.buyer_company_key_id != undefined ? shipmentData.buyer_company_key_id : null
    //     shipment.sellerCompany.companyBuId = shipmentData.seller_company_bu_id != undefined ? shipmentData.seller_company_bu_id : null
    //     shipment.buyerCompany.companyBuId = shipmentData.buyer_company_bu_id != undefined ? shipmentData.buyer_company_bu_id : null
    //     shipment.isLinked = shipmentData.is_linked
    //     shipment.assetId = shipmentData.asset_id != undefined ? shipmentData.seller_company_name : null
    //     shipment.status = shipmentData.status
    //     shipment.isShipped = shipmentData.is_shipped
    //     shipment.shipmentDate = shipmentData.shipment_date
    //     shipment.isReceived = shipmentData.is_received
    //     shipment.receivedDate = shipmentData.received_date
    //     shipment.isCancelled = shipmentData.is_cancelled
    //     shipment.cancellationDate = shipmentData.cancellation_date
    //     shipment.createdDate = shipmentData.created_date
    //     shipment.isRejected = shipmentData.is_rejected
    //     shipment.rejectedDate = shipmentData.rejected_date
    //     shipment.rejectedReason = shipmentData.rejected_reason
    //     shipment.isRead = shipmentData.is_read
    //             const productArray = [ {shipment_product_lot_no:shipmentData.shipment_product_lot_no, 
    //                 product_name:shipmentData.product_name, 
    //                 product_qty:orderData.product_qty, 
    //            product_uom:orderData.product_uom, glm:orderData.glm, mpg:orderData.mpg,gpg:orderData.gpg}]
    //            shipment.shipmentProducts = productArray.map((product) => new ShipmentProductDTO().map(product))








    //     // shipment.shipmentProduct.productName = shipmentData.product_name
    //     // shipment.shipmentProduct.productDescription = shipmentData.product_description
    //     // shipment.shipmentProduct.productQty = shipmentData.product_qty
    //     // shipment.shipmentProduct.productUOM = shipmentData.product_uom
    //     // shipment.shipmentProduct.productQtReceived = shipmentData.product_qty_received
    //     // shipment.shipmentProduct.productDescription = shipmentData.product_received_description
    //     //TODO : ADD FOR ORDER
    //     //shipment.order.orderId = shipmentData.order_id
    //     //shipment.order.linkedPO = shipmentData.linked_po
    //     return shipment
    // }





}

export default ShipmentDTOMapper