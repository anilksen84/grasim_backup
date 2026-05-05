import AuditDisplayDTO from "../../controllers/auditTrail/AuditDisplayDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class AuditDisplayDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const audit = new AuditDisplayDTO()
        audit.auditDisplayPreferenceId = data.audit_display_preference_id
        audit.companyKeyId = data.company_key_id
        audit.sdSellerCol = data.sd_seller_col
        audit.sdBuyerCol = data.sd_buyer_col
        audit.sdInvoiceNumberCol = data.sd_invoice_number_col
        audit.sdMotCol = data.sd_mot_col
        audit.sdCountryCol = data.sd_country_col
        audit.sdStateCol = data.sd_state_col
        audit.sdCityCol = data.sd_city_col
        audit.sdBuyerPOCol = data.sd_buyer_po_col
        audit.sdBuyerCountryCol = data.sd_buyer_country_col
        audit.sdBuyerStateCol = data.sd_buyer_state_col
        audit.sdBuyerCityCol = data.sd_buyer_city_col
        audit.sdShipmentDateCol = data.sd_shipment_date_col
        audit.sdReceivedDateCol = data.sd_received_date_col
        audit.pdProductCol = data.pd_product_col
        audit.pdQuantityCol = data.pd_quantity_col
        audit.pdReceivedQuantityCol = data.pd_product_received_quantity_col
        audit.tierGeoLocationProductReceivedQtyCol = data.tier_geolocation_product_received_qty
        audit.pdUnitCol = data.pd_unit_col
        audit.pdDescriptionCol = data.pd_description_col
        audit.tierBrand = data.tier_brand
        audit.tierGarmentor = data.tier_garmentor
        audit.tierFfm = data.tier_ffm
        audit.tierGfm = data.tier_gfm
        audit.tierSpinner = data.tier_spinner
        audit.tierPulp = data.tier_pulp
        audit.tierForest = data.tier_forest
        audit.tierBirla = data.tier_birla
        audit.tierInvoiceNumberCol = data.tier_invoice_number_col
        audit.tierMotCol = data.tier_mot_col
        audit.tierSellerCountryCol = data.tier_seller_country_col
        audit.tierSellerStateCol = data.tier_seller_state_col
        audit.tierSellerCityCol = data.tier_seller_city_col
        audit.tierBuyerCountryCol = data.tier_buyer_country_col
        audit.tierBuyerStateCol = data.tier_buyer_state_col
        audit.tierBuyerCityCol = data.tier_buyer_city_col
        audit.tierBuyerPOCol = data.tier_buyer_po_col
        audit.tierBuyerCol = data.tier_buyer_col
        audit.tierShipmentDateCol = data.tier_shipment_date_col
        audit.tierReceivedDateCol = data.tier_received_date_col
        audit.tierProductCol = data.tier_product_col
        audit.tierQuantityCol = data.tier_quantity_col
        audit.tierUnitCol = data.tier_unit_col
        audit.tierDescriptionCol = data.tier_description_col
        audit.tierTrader = data.tier_trader
        audit.tierBuyingHouse = data.tier_buying_house
        audit.tierIntegratedPlayer = data.tier_integrated_player
        audit.tierYarnDyer = data.tier_yarn_dyer
        return audit
    }
}

export default AuditDisplayDTOMapper