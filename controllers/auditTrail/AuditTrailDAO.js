import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';
import axios from "axios";
import https from 'https'
const BLOCKCHAIN_URL = process.env.BLOCKCHAIN_URL;
console.log("BLOCKCHAIN_URL is ", BLOCKCHAIN_URL)

const getCompanyId = async (results) => {

    const res = await sequelize.query(`SELECT company_id FROM vw_companies WHERE company_key_id=$companyKeyid;`, {
        bind: results,
        type: QueryTypes.SELECT
    });
    console.log(res);
    if (res.length > 0) {
        return res[0].company_id;
    }
    else {
        return 0;
    }

}

const getAuditDisplay = async (results) => {

    const res = await sequelize.query(`SELECT * FROM audit_display_preference 
    WHERE company_key_id = $companyKeyid AND is_deleted=0`, {
        type: QueryTypes.SELECT,
        bind: results
    });

    return res;

}

const getTotalrecordCount = async (results) => {

    const res = await sequelize.query(`SELECT * from ( SELECT orders.order_id,
                                        (CASE
                                            WHEN order_status = 'Fulfilled' THEN 'Completed'
                                            WHEN order_status = 'Cancelled' THEN 'Cancelled'
                                            WHEN (
                                                    SELECT COUNT(shipment_id) FROM shipment
                                                        WHERE asset_id = orders.asset_id                            
                                                            AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                                                    )>0 THEN 'In Progress'   
                                            ELSE 'Not Linked'
                                        END) AS shipment_status
                                        
                                    FROM orders

                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   

                                     ${results?.isAll == 'Yes' ? 'Where (vwc.company_type_id = 6 OR vwc1.company_type_id = 6)' : `WHERE
                                    order_company_key_id IN (SELECT company_key_id FROM vw_companies WHERE company_key_id=$companyKeyid
                                    
                                    UNION
                                    SELECT company_key_id FROM vw_companies WHERE parent_company_id=$companyKeyid)
                                    AND orders.is_deleted = 0`}

                                    AND orders.order_status <> 'Open'


                                            AND (
                                                $searchText::varchar IS NULL 
                                                OR orders.order_number ILIKE CONCAT('%', $searchText::varchar, '%')
                                                 OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                                                 OR vwc1.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                                            )
                                            AND (
                                                $fromDate::DATE IS NULL
                                                OR (
                                                    orders.created_date >= CAST( $fromDate::DATE AS DATE)  
                                                    AND orders.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
                                                )
                                            )

                                           
                                            
                                            Order by orders.order_id DESC) as subquery
											
											where 
											$auditStatus::varchar IS NULL 
                                            OR $auditStatus::varchar = '' 
                                            OR shipment_status = $auditStatus::varchar`, {

        type: QueryTypes.SELECT,
        bind: results
    });
    return res;
}

const getAuditListing = async (results) => {
    console.log("ppppppppppppppppppppp", results)
    const res = await sequelize.query(`SELECT * from ( SELECT orders.order_id, orders.order_number, orders.supplier_company_key_id as receiver_company_key_id,
                                        orders.order_company_key_id as sender_company_key_id,
                                        vwc.company_name as receiver_company_name,
                                        vwc1.company_name as sender_company_name,
                                        vwc1.parent_company_id as sender_parent_company_id,
                                        pc.company_name as sender_parent_company_name,
                                        orders.order_date, orders.order_expected_date, orders.order_description,
                                        orders.order_status,
                                        (CASE
                                            WHEN order_status = 'Fulfilled' THEN 'Completed'
                                            WHEN order_status = 'Cancelled' THEN 'Cancelled'
                                            WHEN (
                                                    SELECT COUNT(shipment_id) FROM shipment
                                                        WHERE asset_id = orders.asset_id                            
                                                            AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                                                    )>0 THEN 'In Progress'   
                                            ELSE 'Not Linked'
                                        END) AS shipment_status,
                                        orders.is_order_placed,
                                        orders.is_linked, orders.is_deleted, orders.is_cancelled,
                                        orders.is_fulfilled,orders.asset_id,
                                        orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
                                        orders.is_read

                                    FROM orders

                                    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
                                    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
                                    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   


                                    ${results?.isAll == 'Yes' ? 'Where (vwc.company_type_id = 6 OR vwc1.company_type_id = 6)' : `WHERE
                                    order_company_key_id IN (SELECT company_key_id FROM vw_companies WHERE company_key_id=$companyKeyid
                                    
                                    UNION
                                    SELECT company_key_id FROM vw_companies WHERE parent_company_id=$companyKeyid)
                                    AND orders.is_deleted = 0`}

                                    AND orders.order_status <> 'Open'


                                            AND (
                                                $searchText::varchar IS NULL 
                                                OR orders.order_number ILIKE CONCAT('%', $searchText::varchar, '%')
                                                 OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                                                 OR vwc1.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                                            )
                                            AND (
                                                $fromDate::DATE IS NULL
                                                OR (
                                                    orders.created_date >= CAST( $fromDate::DATE AS DATE)  
                                                    AND orders.created_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY')
                                                )
                                            )

                                           
                                            
                                            Order by orders.order_id DESC) as subquery
											
											where 
											$auditStatus::varchar IS NULL 
                                            OR $auditStatus::varchar = '' 
                                            OR shipment_status = $auditStatus::varchar 
                                        LIMIT $pageSize OFFSET $recordStartCount ;`, {

        type: QueryTypes.SELECT,
        bind: results
    });
    return res;
}

const getAuditDisplayCount = async (results) => {

    const res = await sequelize.query(`SELECT COUNT(*) FROM audit_display_preference 
    WHERE company_key_id = $companyId AND is_deleted=0`, {
        type: QueryTypes.SELECT,
        bind: results
    });

    return res[0].count;

}

const insertAuditTrail = async (value) => {
    await sequelize.query(`INSERT INTO  audit_display_preference  ( audit_display_preference_id,company_key_id ,  sd_seller_col ,  sd_buyer_col , 
        sd_invoice_number_col ,  sd_MoT_col , sd_country_col ,
        sd_state_col , sd_city_col , sd_buyer_country_col ,
        sd_buyer_state_col , sd_buyer_city_col , sd_shipment_date_col , 
        sd_received_date_col , sd_buyer_po_col , pd_product_col ,  pd_quantity_col , pd_unit_col ,
         pd_description_col ,  tier_brand , tier_garmentor , tier_ffm , tier_gfm , tier_pulp , tier_forest , tier_birla , tier_spinner , tier_trader , tier_integrated_player , tier_buying_house , tier_yarn_dyer ,
        tier_invoice_number_col ,  tier_MoT_col , tier_seller_country_col ,
        tier_seller_state_col , tier_seller_city_col , tier_buyer_country_col ,
        tier_buyer_state_col , tier_buyer_city_col , tier_shipment_date_col , 
        tier_received_date_col ,  tier_product_col ,  tier_quantity_col , tier_unit_col ,
          tier_description_col , tier_buyer_po_col , tier_buyer_col ,
        modified_by ,  modified_date, pd_product_received_quantity_col, tier_geolocation_product_received_qty )
VALUES ((Select MAX(audit_display_preference_id) from audit_display_preference)+1, $companyId, $sdSellerCol, $sdBuyerCol, 
       $sdInvoiceNumberCol, $sdMotCol,$sdCountryCol,
       $sdStateCol,$sdCityCol,$sdBuyerCountryCol,
       $sdBuyerStateCol,$sdBuyerCityCol,$sdShipmentDateCol, 
       $sdReceivedDateCol, $sdBuyerPOCol, $pdProductCol, $pdQuantityCol, $pdUnitCol,
        $pdDescriptionCol, $tierBrand,$tierGarmentor,$tierFfm,$tierGfm,$tierPulp,$tierForest,$tierBirla,$tierSpinner,$tierTrader,$tierIntegratedPlayer,$tierBuyingHouse,$tierYarnDyer,
       $tierInvoiceNumberCol, $tierMotCol,$tierSellerCountryCol,
       $tierSellerStateCol,$tierSellerCityCol,$tierBuyerCountryCol,
       $tierBuyerStateCol,$tierBuyerCityCol,$tierShipmentDateCol, 
       $tierReceivedDateCol, $tierProductCol, $tierQuantityCol, $tierUnitCol, 
        $tierDescriptionCol, $tierBuyerPOCol, $tierBuyerCol,
       $userId, now(), $pdReceivedQuantityCol, $tierGeoLocationProductReceivedQtyCol
       );`,

        {
            bind: value,
            type: QueryTypes.INSERT
        }
    );
}

const updateAuditTrail = async (value) => {
    await sequelize.query(`UPDATE audit_display_preference
    SET sd_seller_col = $sdSellerCol,
        sd_buyer_col = $sdBuyerCol,
        sd_invoice_number_col = $sdInvoiceNumberCol,
        sd_MoT_col = $sdMotCol,
        sd_country_col = $sdCountryCol,
        sd_state_col = $sdStateCol,
        sd_city_col = $sdCityCol,
        sd_buyer_country_col = $sdBuyerCountryCol,
        sd_buyer_state_col = $sdBuyerStateCol,
        sd_buyer_city_col = $sdBuyerCityCol,
        sd_shipment_date_col = $sdShipmentDateCol,
        sd_received_date_col = $sdReceivedDateCol,
        sd_buyer_po_col = $sdBuyerPOCol,
        pd_product_col = $pdProductCol,
        pd_quantity_col = $pdQuantityCol,
        pd_product_received_quantity_col = $pdReceivedQuantityCol,
        tier_geolocation_product_received_qty = $tierGeoLocationProductReceivedQtyCol,
        pd_unit_col = $pdUnitCol,
        pd_description_col = $pdDescriptionCol,
        tier_brand = $tierBrand,
        tier_garmentor = $tierGarmentor,
        tier_ffm = $tierFfm,
        tier_gfm = $tierGfm,
        tier_forest = $tierForest,
        tier_birla = $tierBirla,
        tier_pulp = $tierPulp,
        tier_spinner = $tierSpinner,
        tier_trader = $tierTrader,
        tier_integrated_player = $tierIntegratedPlayer,
        tier_buying_house = $tierBuyingHouse,
        tier_yarn_dyer = $tierYarnDyer,                
        tier_invoice_number_col = $tierInvoiceNumberCol,
        tier_MoT_col = $tierMotCol,
        tier_seller_country_col = $tierSellerCountryCol,
        tier_seller_state_col = $tierSellerStateCol,
        tier_seller_city_col = $tierSellerCityCol,
        tier_buyer_country_col = $tierBuyerCountryCol,
        tier_buyer_state_col = $tierBuyerStateCol,
        tier_buyer_city_col = $tierBuyerCityCol,
        tier_shipment_date_col = $tierShipmentDateCol,
        tier_received_date_col = $tierReceivedDateCol,
        tier_product_col = $tierProductCol,
        tier_unit_col = $tierUnitCol,
        tier_quantity_col = $tierQuantityCol,
        tier_description_col = $tierDescriptionCol,
        tier_buyer_po_col = $tierBuyerPOCol,
        tier_buyer_col = $tierBuyerCol,
        
        modified_by = $userId,
        modified_date = now()
        
        
WHERE company_key_id = $companyId AND is_deleted=0;`,
        {
            bind: value,
            type: QueryTypes.UPDATE
        });
    return 1;
}

const getCompanyIdByAssetsId = async (results) => {

    const res = await sequelize.query(`SELECT o.order_company_key_id as companyId    
    FROM orders o
		INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
		WHERE o.asset_id = $assetId 
			AND vwc.company_type_shortname = 'BR'
			AND o.is_deleted=0 AND vwc.is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: results
    });


    if (res.length > 0) {

        return res[0].companyid;
    } else {
        return 0;
    }



}

// Function to get all shipment data from the blockchain
const getAllShipmentDataFromBlockchain = async () => {
    const httpsAgent = new https.Agent({
        rejectUnauthorized: false
    });
    const response = await axios.get(`${BLOCKCHAIN_URL}/getquery`, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
        },
        httpsAgent: httpsAgent
    })
    return response;
}

// Function to get all audit trail data from the blockchain
const getAllAuditTrailDataFromBlockchain = async (assetId) => {
    console.log("ASSET ID IS ", assetId)
    const httpsAgent = new https.Agent({
        rejectUnauthorized: false
    });
    const response = await axios.post(`${BLOCKCHAIN_URL}/audittrail`,
        { asset_id: assetId }, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
        },
        httpsAgent: httpsAgent
    })
    console.log('Response from block is', response.data)
    return response.data;
}

// Function to register the shipment data on the Blockchain
const registerShipmentOnBlockchain = async (value) => {
    const httpsAgent = new https.Agent({
        rejectUnauthorized: false
    });

    try {
        const response = await axios.post(`${BLOCKCHAIN_URL}/registerShipment`,

            value,
            {

                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36',
                    'Content-Type': 'application/json'
                },
                httpsAgent: httpsAgent


            });
        return response;
    } catch (error) {
        console.log(error.response); // this is the main part. Use the response property from the error object

        return error.response;
    }

}

// Function to delete/remove shipment from the Blockchain
const deleteShipmentFromBlockchain = async () => {
    const httpsAgent = new https.Agent({
        rejectUnauthorized: false
    });
    const response = await axios.delete(`${BLOCKCHAIN_URL}/deletequery`, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
        },
        httpsAgent: httpsAgent
    })
    return response || 'Shipment Deleted Successfully!';
}

const getAuditDataFromBlockchain = async (results) => {
    // Call the necessary functions here and return the required response
    return `Response will be returned from here`
}

export default {
    getAuditListing,
    getAuditDisplay,
    getTotalrecordCount,
    getCompanyId,
    getAuditDisplayCount,
    updateAuditTrail,
    insertAuditTrail,
    getCompanyIdByAssetsId,
    getAuditDataFromBlockchain,
    getAllAuditTrailDataFromBlockchain,
    deleteShipmentFromBlockchain,
    registerShipmentOnBlockchain,
    getAllShipmentDataFromBlockchain
}