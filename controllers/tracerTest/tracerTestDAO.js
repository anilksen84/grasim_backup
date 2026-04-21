import { QueryTypes } from "sequelize";
import sequelize from "../../config/config.js";

/*---------------------------DAO'S FOR FETCH---------------------------*/

// DAO to check if the document already exists for a particular trf_id
const checkExistsTrfDoc = async (values) => {
  const idCount = await sequelize.query(
    `SELECT COUNT(*) FROM trf_image WHERE trf_id = $trf_id AND document_name = $document_name AND is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return idCount;
};

// DAO to check if the TRF exists
const checkExistTrf = async (values) => {
  const idCount = await sequelize.query(
    `SELECT COUNT(*) FROM tracer_trf WHERE trf_id = $trf_id AND is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return idCount;
};

//DAO to check if the TRF is submitted
const checkTrfSubmitted = async (values) => {
  const isTrfIdSubmitted = await sequelize.query(
    `SELECT is_submitted FROM tracer_trf WHERE trf_id = $trf_id AND is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return isTrfIdSubmitted;
};

//DAO to check if the Brand Name exists
const checkExistsBrandName = async (values) => {
  const exisitCount = await sequelize.query(
    `SELECT COUNT(*) FROM tracer_trf 
  WHERE brand_name LIKE CONCAT('%', $brand_name :: varchar , '%') and brand_name not LIKE CONCAT('%', 'Others' , '%'); `,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return exisitCount;
};

// DAO to check if the Other-Brand Name exists
const checkExistsOtherBrandName = async (values) => {
  const exisitCount = await sequelize.query(
    `SELECT COUNT(*) FROM tracer_trf 
  WHERE other_brandname LIKE CONCAT('%', $other_brandname :: varchar, '%') and other_brandname is not null; `,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return exisitCount;
};

//DAO to check if the TRF courier Id  already exists
const checkExistsTRFCourierId = async (values) => {
  const courierIdCount = await sequelize.query(
    `SELECT COUNT(*) FROM tracer_trf WHERE courier_id = $courierId AND is_deleted = 0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return courierIdCount;
};

//DAO to get Sanitized Brand Name for a particular Brand Name
const getSanitizedBrandName = async (values) => {
  const sanitizedBrandName = await sequelize.query(
    `SELECT sanitized_brandame from tracer_trf where brand_name LIKE CONCAT('%', $brandName :: varchar, '%') limit 1 `,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return sanitizedBrandName;
};

// DAO to get Sanitized Brand Name for an Other-Brand Name
const getSanitizedOtherBrandName = async (values) => {
  const sanitizedOtherBrandName = await sequelize.query(
    `SELECT sanitized_brandame from tracer_trf where other_brandname LIKE CONCAT('%', $other_brandname :: varchar , '%') limit 1`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return sanitizedOtherBrandName;
};

//DAO to get all Tracer TRF (Marketing and Lab Team)
const getAllTracerTRF = async (values) => {
  // console.log("hhhhhhhhhhhhhhhhhhhhhhhhhhhhhh", values)
  const allTracerTRFData = await sequelize.query(
    `
  SELECT
    tracer_trf.courier_id,
    tracer_trf.other_courier_name,
    tracer_trf.waybill_number,
    tracer_trf.company_name,
    tracer_trf.invoice_number,
    tracer_trf.birla_fibre,
    tracer_trf.claimed_composition,
  tracer_trf.claimed_composition1,
  tracer_trf.claimed_composition2,
  tracer_trf.claimed_composition3,
  tracer_trf.claimed_composition4,
  tracer_trf.claimed_composition_text1,
  tracer_trf.claimed_composition_text2,
  tracer_trf.claimed_composition_text3,
  tracer_trf.claimed_composition_text4,
  tracer_trf.other_claimed_composition_text1,
  tracer_trf.other_claimed_composition_text2,
  tracer_trf.other_claimed_composition_text3,
  tracer_trf.other_claimed_composition_text4,
    tracer_trf.trf_id,
    tracer_trf.company_address,
    tracer_trf.product_type_id,
    tracer_trf.fabric_order_number,
    tracer_trf.brand_name,
    tracer_trf.other_brandname,
    tracer_trf.sample_batch_no,
    tracer_trf.garmenter,
    tracer_trf.warp_weft_blend,
    tracer_trf.created_date,
    tracer_trf.other_garmentname,
    tracer_trf.finished_fabric_manufacturer,
    tracer_trf.other_ffmname,
    tracer_trf.greige_fabric_manufacturer,
    tracer_trf.other_gfmname,
    tracer_trf.spinner,
    tracer_trf.other_spinnername,
    tracer_trf.claimed_composition,
    tracer_trf.carpet_bottom_ground,
    tracer_trf.warp_weft_bottom_ground,
    tracer_trf.total_blend_composition_carpet_rugs,
    tracer_trf.warp_weft,
    tracer_trf.fabric_gsm,
    tracer_trf.warp_weft_width,
    tracer_trf.warp_weft_c,
    tracer_trf.is_verified,
    tracer_trf.is_shortlisted,
    tracer_trf.is_rejected,
    tracer_trf.is_cancelled_trf,
    tracer_trf.cancelled_trf_reason_text,
    tracer_trf.is_reject_reason,
    tracer_trf.reject_reason_text,
    tracer_trf.reject_remark,
    tracer_trf.remarks,
    tracer_trf.is_deleted,
    tracer_trf.is_submitted,
    tracer_trf.company_key_id,
    tracer_trf.created_by,
    tracer_trf.tested_by,
    tracer_trf.modified_date,
    tracer_trf.shortlist_date,
    tracer_trf.modified_by,
    tracer_trf.tested_date,
    tracer_trf.test_reference_number,
    tracer_trf.production_date,
    tracer_trf.notify_users_email,
    tracer_trf.tracer_region,
    tracer_trf.reference_courier_id,
    pt.product_type_name,
    tracer_trf.yarn_type,
    tracer_trf.not_verified_reason_text,
        tracer_trf.product_classification,
      tracer_trf.finish_fabric_quantity,
      tracer_trf.comments,
       tracer_trf.revert_reason,
       tracer_trf.is_revert,
    --bf.birla_fibre_id,
    (SELECT birla_fibre_id from birla_fibre_list WHERE fibre_name= tracer_trf.birla_fibre AND is_deleted = 0 limit 1) as birla_fibre_id,
    (CASE 
      WHEN (is_shortlisted = 1 AND is_verified = 0 AND is_rejected = 0 AND  is_reject_reason = 0 AND is_cancelled_trf = 0) THEN 'Shortlisted'
      WHEN (is_verified = 1 AND is_rejected = 0 AND  is_reject_reason = 0) THEN 'Verified'
      WHEN (is_verified = 0 AND is_rejected = 1 AND  is_reject_reason = 0) THEN 'Not Verified'
      WHEN (is_submitted = 1  AND  is_reject_reason = 1) THEN 'Rejected'
      WHEN (is_submitted = 1 AND is_cancelled_trf = 1 AND  is_shortlisted = 0 AND  is_verified = 0 AND  is_rejected = 0 AND  is_reject_reason = 0) THEN 'Cancelled'
      ELSE 'Not Shortlisted'
  END) AS status
  FROM tracer_trf 
  INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id 
  LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id
  left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
  WHERE  (tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) AND tracer_trf.is_deleted=0 AND courier_id is not null
            AND (   $searchText :: varchar is null OR $searchText :: varchar = ''
            OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    
            OR tracer_trf.invoice_number ILIKE concat('%', $searchText :: varchar, '%')   
            OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%')
            OR tracer_trf.company_name ILIKE concat('%', $searchText :: varchar, '%')
            )
            AND (    $trfStatus:: varchar is null OR $trfStatus:: varchar = ''          
                    OR $trfStatus:: varchar = 'Shortlisted' AND tracer_trf.is_shortlisted = 1  AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Not Shortlisted' AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
                    OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
                    OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1 
                    OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
            )
            AND (
            $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
              OR (tracer_trf.created_date >= CAST($fromDate :: varchar AS DATE)  )
              AND tracer_trf.created_date < DATE_ADD(CAST($toDate :: varchar AS DATE), INTERVAL '1 DAY')
            )
            AND
            (CASE 
                  WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
                  tracer_trf.tracer_region = (SELECT country FROM company WHERE company_id=$companyKeyId)
                  ELSE tracer_trf.tracer_region is not null            
              END))
               AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))


            AND ($blendPercent :: VARCHAR = '' OR $blendPercent :: VARCHAR IS NULL
          OR tracer_trf.claimed_composition = $blendPercent::varchar)


             AND ( $labLocation :: VARCHAR = '' OR  $labLocation :: VARCHAR IS NULL
            OR tracer_trf.tracer_region ILIKE  concat('%', $labLocation::varchar, '%'))
              ORDER BY tracer_trf.trf_id DESC LIMIT $pageSize OFFSET $recordStartCount
              
              ;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return allTracerTRFData;
};

//DAO to get record count of all Tracer TRF (Marketing and Lab Team)
const getRecordCountAllTracerTRF = async (values) => {
  const allTracerTRFCount = await sequelize.query(
    `SELECT count(*)     
  FROM tracer_trf 
  INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
  left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
  WHERE  (tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) AND tracer_trf.is_deleted=0 AND courier_id is not null
            AND (   $searchText :: varchar is null OR $searchText :: varchar = ''
            OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR tracer_trf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    
            OR tracer_trf.invoice_number ILIKE concat('%', $searchText :: varchar, '%')  
            OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%')  
            OR tracer_trf.company_name ILIKE concat('%', $searchText :: varchar, '%')
            )
            AND (    $trfStatus:: varchar is null OR $trfStatus:: varchar = ''          
                    OR $trfStatus:: varchar = 'Shortlisted' AND tracer_trf.is_shortlisted = 1  AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Not Shortlisted' AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                    OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
                    OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
                    OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1  
                    OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
            )
            AND (
            $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
              OR (tracer_trf.created_date >= CAST($fromDate :: varchar AS DATE)  )
              AND tracer_trf.created_date < DATE_ADD(CAST($toDate :: varchar AS DATE), INTERVAL '1 DAY')
            )
            AND
            (CASE 
                  WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
                  tracer_trf.tracer_region = (SELECT country FROM company WHERE company_id=$companyKeyId)
                  ELSE tracer_trf.tracer_region is not null            
              END))
               AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))

             AND ($blendPercent :: VARCHAR = '' OR $blendPercent :: VARCHAR IS NULL
          OR tracer_trf.claimed_composition = $blendPercent::varchar)

            AND ( $labLocation :: VARCHAR = '' OR  $labLocation :: VARCHAR IS NULL
            OR tracer_trf.tracer_region ILIKE  concat('%', $labLocation::varchar, '%'))

          
              ;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return allTracerTRFCount;
};

//DAO to get List of TRF and details by a company key Id (All VCP Other than Brand)
const getTracerTRFListForNonBrand = async (values) => {
  const trfListForNonBrand = await sequelize.query(
    `SELECT
      tracer_trf.trf_id,
      tracer_trf.company_name,
      tracer_trf.company_address,
      tracer_trf.reference_courier_id,
      tracer_trf.other_courier_name,
      tracer_trf.waybill_number,
      tracer_trf.invoice_number,
      tracer_trf.birla_fibre,
      tracer_trf.brand_name,
      tracer_trf.other_brandname,
      tracer_trf.other_garmentname,
      tracer_trf.other_ffmname,
      tracer_trf.other_gfmname,
      tracer_trf.other_spinnername,
      tracer_trf.sample_batch_no,
      tracer_trf.garmenter,
      tracer_trf.finished_fabric_manufacturer,
      tracer_trf.greige_fabric_manufacturer,
      tracer_trf.spinner,
      tracer_trf.claimed_composition,
      tracer_trf.carpet_bottom_ground,
      tracer_trf.warp_weft_bottom_ground,
      tracer_trf.total_blend_composition_carpet_rugs,
      tracer_trf.warp_weft,
      tracer_trf.fabric_gsm,
      tracer_trf.courier_id, 
      tracer_trf.is_verified,
      tracer_trf.is_shortlisted,
      tracer_trf.remarks,
      tracer_trf.is_deleted,
      tracer_trf.is_submitted, 
       tracer_trf.tested_date,
      tracer_trf.company_key_id,
      tracer_trf.created_date,
      tracer_trf.created_by,
      tracer_trf.modified_date,
      tracer_trf.modified_by,
      tracer_trf.test_reference_number,
      tracer_trf.is_rejected,
      tracer_trf.is_cancelled_trf,
      tracer_trf.cancelled_trf_reason_text,
      tracer_trf.tracer_region,
      tracer_trf.notify_users_email,
      tracer_trf.fabric_order_number,
      tracer_trf.production_date,
      tracer_trf.is_reject_reason,
      tracer_trf.reject_reason_text,
      tracer_trf.reject_remark,
      tracer_trf.not_verified_reason_text,
      tracer_trf.claimed_composition1,
      tracer_trf.claimed_composition2,
      tracer_trf.claimed_composition3,
      tracer_trf.claimed_composition4,  
      tracer_trf.claimed_composition_text1,
      tracer_trf.claimed_composition_text2,
      tracer_trf.claimed_composition_text3,
      tracer_trf.claimed_composition_text4,
      tracer_trf.other_claimed_composition_text1,
      tracer_trf.other_claimed_composition_text2,
      tracer_trf.other_claimed_composition_text3,
      tracer_trf.other_claimed_composition_text4,
      tracer_trf.warp_weft_blend,
      tracer_trf.warp_weft_c,
      tracer_trf.warp_weft_width,
      tracer_trf.product_details,
      tracer_trf.yarn_type,
      tracer_trf.from_date,
      tracer_trf.save_as_draft,
      pt.product_type_name,
      trf1.document_name,
      trf1.document_file_name,
      tracer_trf.product_classification,
      tracer_trf.finish_fabric_quantity,
      tracer_trf.comments,
      --bf.birla_fibre_id,
      (SELECT birla_fibre_id from birla_fibre_list WHERE fibre_name= tracer_trf.birla_fibre AND is_deleted = 0 limit 1) as birla_fibre_id,
      (CASE 
        WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Cancelled'
        WHEN ( tracer_trf.is_submitted = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Submitted'
        WHEN ( tracer_trf.is_submitted = 0 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Pending'
        WHEN ( tracer_trf.is_shortlisted = 1 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Under Testing'
        WHEN ( tracer_trf.is_verified = 1 AND  tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0) THEN 'Verified'
        WHEN  ( tracer_trf.is_rejected = 1 AND  tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0) THEN 'Not Verified'
        WHEN ( tracer_trf.is_submitted = 1 AND   tracer_trf.is_reject_reason = 1) THEN 'Rejected'
    END) as status
    FROM tracer_trf 
    LEFT JOIN trf_image trf1 ON trf1.trf_id = tracer_trf.trf_id
    INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id 
    left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
    WHERE  (tracer_trf.company_key_id = $companyKeyId and tracer_trf.is_deleted=0
    OR tracer_trf.company_key_id in (SELECT company_id FROM vw_companies WHERE parent_company_id = $companyKeyId)) -- Added this line to fetch tracer test of child company in parent company
        AND (   $searchText :: varchar is null OR $searchText :: varchar = ''
                OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')
                OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    
                OR tracer_trf.invoice_number ILIKE concat('%', $searchText :: varchar, '%')   
                OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
                )
                AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          
                OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
                OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0 
                OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1
                OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0

              )
          AND (
                $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
              OR (tracer_trf.created_date >= CAST($fromDate :: varchar AS DATE)  
                  AND tracer_trf.created_date < DATE_ADD(CAST($toDate :: varchar AS DATE), INTERVAL '1 DAY')
                  ))

              AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))

    ORDER BY tracer_trf.trf_id DESC LIMIT $pageSize OFFSET $recordStartCount ;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return trfListForNonBrand;
};

//DAO to get Count of TRF by a company key Id (All VCP Other than Brand)
const getTracerTRFCountForNonBrand = async (values) => {
  const trfCountForNonBrand = await sequelize.query(
    `SELECT COUNT(*)
    FROM tracer_trf 
    LEFT JOIN trf_image trf1 ON trf1.trf_id = tracer_trf.trf_id
    INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id 
    left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
    WHERE  (tracer_trf.company_key_id = $companyKeyId and tracer_trf.is_deleted=0
    OR tracer_trf.company_key_id in (SELECT company_id FROM vw_companies WHERE parent_company_id = $companyKeyId)) -- Added this line to fetch tracer test of child company in parent company
        AND (   $searchText :: varchar is null OR $searchText :: varchar = ''
                OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')
                OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    
                OR tracer_trf.invoice_number ILIKE concat('%', $searchText :: varchar, '%') 
                OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%')   
                )
                AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          
                  OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                  OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                  OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
                  OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
                  OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
                  OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1
                  OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
              )
          AND (
                $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
              OR (tracer_trf.created_date >= CAST($fromDate :: varchar AS DATE)  
                  AND tracer_trf.created_date < DATE_ADD(CAST($toDate :: varchar AS DATE), INTERVAL '1 DAY')
                  ))
                  AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
                  ; `,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return trfCountForNonBrand;
};

//DAO to Fetch details required to send Email when TRF is deleted
const getTrfEmailData = async (values) => {
  const trfRejectEmailData = await sequelize.query(
    `SELECT invoice_number,company_name,courier_id,brand_name,tracer_region,company_key_id, cancelled_trf_reason_text
      FROM tracer_trf 
      WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return trfRejectEmailData;
};

//DAO to get Tracer TRF Region By trf_id
const getTracerTRFRegion = async (values) => {
  const tracerRegion = await sequelize.query(
    `SELECT tracer_region from tracer_trf where trf_id = $trf_id and company_key_id = $company_key_id`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return tracerRegion;
};

//DAO to get TRF Refernce Number
const getTRFReferenceNumber = async (values) => {
  const referenceNumber = await sequelize.query(
    `SELECT reference_no from tracer_trf where trf_id = $trf_id and company_key_id = $company_key_id`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return referenceNumber;
};

// DAO to get the emails of the subscribers
const subscriberEmails = async (values) => {
  const resp = await sequelize.query(` SELECT (case when notify_users_email is not null then notify_users_email 
    else email end) as email
    FROM users WHERE is_deleted=0 and is_active= 1 and trf_notification = 0 AND company_key_id IN 
    (SELECT company_key_id FROM tracer_trf WHERE trf_id IN ($id))
    UNION 
    SELECT notify_users_email as email FROM tracer_trf WHERE trf_id IN ($id)
    UNION 
    SELECT email as email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and trf_notification = 0 and email not in ('tracer@marketing.com', 'admin@admin.com') ;`,
    {
      type: QueryTypes.SELECT,
      bind: values
    })
  return resp;
}

// DAO to get the emails of the marketing
const marketingEmails = async (values) => {
  const resp = await sequelize.query(`SELECT email FROM users WHERE is_marketing_tracer=1 and trf_notification = 0 and is_active= 1 and email not in ('tracer@marketing.com')
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and trf_notification = 0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com','wan.qiaoyin@adityabirla.com')
  ;`,
    {
      type: QueryTypes.SELECT,
      bind: values
    })
  return resp;
}

const getMarketingUsersEmail = async () => {
  return await sequelize.query(`SELECT email FROM users WHERE is_marketing_tracer=1 and trf_notification = 0 and is_active= 1 and email not in ('tracer@marketing.com') and trf_notification = 0
    UNION 
    SELECT email FROM users WHERE is_marketing_lab=1 and is_active= 1 and trf_notification = 0 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com') and trf_notification = 0`, {
    type: QueryTypes.SELECT
  })
}

const getLabUsersEmailForRejectCase = async (values) => {
  return await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
    else email end) as email
    FROM users WHERE is_deleted=0 and is_active= 1 and trf_notification = 0 AND company_key_id IN 
    (SELECT company_key_id FROM tracer_trf WHERE trf_id=$trf_id) 
    UNION 
    SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$trf_id
    UNION 
    SELECT email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com') and trf_notification = 0
    UNION 
    SELECT email FROM users WHERE is_marketing_lab=1 and is_deleted=0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','Livalab.Turkey@adityabirla.com','vinaya.ghodake@adityabirla.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com', 'wan.qiaoyin@adityabirla.com', 'zhang.qun@adityabirla.com') and trf_notification = 0
    ;`, {
    type: QueryTypes.SELECT,
    bind: values
  })
}

// DAO for emails of rejected labs
const rejectedLabEmails = async (values) => {
  const resp = await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
  else email end) as email
  FROM users WHERE is_deleted=0 and is_active= 1 and trf_notification = 0 AND company_key_id IN 
  (SELECT company_key_id FROM tracer_trf WHERE trf_id=$id) 
  UNION 
  SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$id
  UNION 
  SELECT email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com') and trf_notification = 0
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and is_deleted=0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com','wan.qiaoyin@adityabirla.com', 'zhang.qun@adityabirla.com') and trf_notification = 0
  ;`,
    {
      type: QueryTypes.SELECT,
      bind: values
    })
  return resp;
}

// DAO for lab emails
const labEmails = async (values) => {
  const resp = await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
  else email end) as email
  FROM users WHERE is_deleted=0 and is_active= 1 and trf_notification = 0 AND company_key_id IN 
  (SELECT company_key_id FROM tracer_trf WHERE trf_id=$id) 
  UNION 
  SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$id
  UNION 
  SELECT email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com') and trf_notification = 0
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and is_deleted=0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com', 'Livalab.Turkey@adityabirla.com', 'vinaya.ghodake@adityabirla.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com','wan.qiaoyin@adityabirla.com','zhang.qun@adityabirla.com') and trf_notification = 0
  ;`,
    {
      bind: values,
      type: QueryTypes.SELECT
    })
  return resp;
}

const getApplicantEmailsForTRF = async (values) => {
  const resp = await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
  else email end) as email
  FROM users WHERE is_deleted=0 and is_active= 1 and trf_notification = 0 AND company_key_id IN 
  (SELECT company_key_id FROM tracer_trf WHERE trf_id=$id)
  UNION 
  SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$id
  ;`,
    {
      bind: values,
      type: QueryTypes.SELECT
    })
  return resp;
}

// DAO to fetch total record count
const fetchTotalRecordCount = async (values) => {
  const resp = await sequelize.query(`(
    SELECT COUNT(*)
    FROM tracer_trf 
    INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    LEFT JOIN product_type pt ON pt.product_type_id = tracer_trf.product_type_id 
    WHERE  (
                tracer_trf.company_key_id = $companyKeyId 
                AND tracer_trf.is_deleted = 0
            )
            OR (
                tracer_trf.company_key_id IN (
                    SELECT company_id FROM vw_companies WHERE parent_company_id = $companyKeyId
                )
            )
            AND (
                $searchText::varchar IS NULL 
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR tracer_trf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')    
                OR tracer_trf.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')   
                OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
            )
            AND (
                $fromDate::date IS NULL
                OR (
                    tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
                    AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                )                
            )
)`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp[0];
}

// DAO to fetch TRF documents
const fetchTrfDocuments = async (values) => {
  const resp = await sequelize.query(`SELECT
  td.document_name,
  td.document_file_name,
  td.created_date,
  td.trf_document_id,
  td.modified_date
FROM
  trf_image td
  INNER JOIN tracer_trf tf ON tf.trf_id = td.trf_id
  AND tf.is_deleted = 0
WHERE
  td.trf_id = $id
  AND td.is_deleted = 0;`,
    {
      bind: values,
      type: QueryTypes.SELECT
    })
  return resp;
}

// DAO to get TRF by Courier Id
const getTrfByCourierId = async (values) => {
  const resp = await sequelize.query(`SELECT  DISTINCT tracer_trf.trf_id,
  tracer_trf.company_name,
  tracer_trf.company_address,
  tracer_trf.invoice_number,
  tracer_trf.birla_fibre,
  tracer_trf.product_type_id,
  tracer_trf.fabric_order_number,
  tracer_trf.brand_name,
  tracer_trf.sample_batch_no,
  tracer_trf.garmenter,
  tracer_trf.finished_fabric_manufacturer,
  tracer_trf.greige_fabric_manufacturer,
  tracer_trf.spinner,
  tracer_trf.claimed_composition,
  tracer_trf.warp_weft,
  tracer_trf.fabric_gsm,
  tracer_trf.invoice_number,
  tracer_trf.is_verified,
  tracer_trf.is_shortlisted,
  tracer_trf.is_rejected,
  tracer_trf.remarks,
  tracer_trf.is_deleted,
  tracer_trf.is_submitted,
  tracer_trf.company_key_id,
  tracer_trf.created_date,
  tracer_trf.created_by,
  tracer_trf.modified_date,
  tracer_trf.modified_by,
  tracer_trf.tested_date,
  tracer_trf.test_reference_number,
  tracer_trf.production_date,
  tracer_trf.notify_users_email,
  tracer_trf.tracer_region,
  tracer_trf.reference_courier_id,
  tracer_trf.other_courier_name,
  tracer_trf.waybill_number,
  product_type.product_type_name
FROM tracer_trf,product_type , company
      WHERE  courier_id = $courierId AND 
      company.company_id = tracer_trf.company_key_id
      AND tracer_trf.product_type_id = product_type.product_type_id
      AND tracer_trf.is_deleted=0;`,
    {
      bind: values,
      type: QueryTypes.UPDATE
    })
  return resp;
}

const getdocumentByTracerId = async (values) => {
  console.log(values)
  const resp = await sequelize.query(`SELECT  * FROM trf_image WHERE  trf_id = $id `,
    {
      bind: values,
      type: QueryTypes.SELECT
    })
  return resp;
}

// DAO to get TRF by Tracer Id
const getTrfByTracerId = async (values) => {
  const resp = await sequelize.query(`SELECT  tracer_trf.trf_id,
  tracer_trf.company_name, 
  tracer_trf.company_address,
  tracer_trf.invoice_number,
  tracer_trf.birla_fibre,
  tracer_trf.not_verified_reason_text,
   pt.product_type_name,
   pt.product_type_id,
   tracer_trf.reference_courier_id,
  tracer_trf.fabric_order_number,
  tracer_trf.brand_name,
  tracer_trf.other_brandname,
  tracer_trf.sample_batch_no,
  tracer_trf.garmenter,
  tracer_trf.other_garmentname,
  tracer_trf.finished_fabric_manufacturer,
  tracer_trf.other_ffmname,
  tracer_trf.greige_fabric_manufacturer,
  tracer_trf.other_gfmname,
  tracer_trf.spinner,
  tracer_trf.other_spinnername,
  tracer_trf.claimed_composition,
  tracer_trf.claimed_composition1,
  tracer_trf.claimed_composition2,
  tracer_trf.claimed_composition3,
  tracer_trf.claimed_composition4,
  tracer_trf.claimed_composition_text1,
  tracer_trf.claimed_composition_text2,
  tracer_trf.claimed_composition_text3,
  tracer_trf.claimed_composition_text4,
  tracer_trf.other_claimed_composition_text1,
  tracer_trf.other_claimed_composition_text2,
  tracer_trf.other_claimed_composition_text3,
  tracer_trf.other_claimed_composition_text4,
  tracer_trf.warp_weft,
  tracer_trf.fabric_gsm,
  tracer_trf.courier_id,
  tracer_trf.invoice_number,
  tracer_trf.is_verified,
  tracer_trf.is_shortlisted,
  tracer_trf.remarks,
  tracer_trf.is_deleted,
  tracer_trf.is_submitted,
  tracer_trf.is_rejected,
  tracer_trf.is_reject_reason,
  tracer_trf.company_key_id,
  tracer_trf.created_date,
  tracer_trf.created_by,
  tracer_trf.modified_date,
  tracer_trf.modified_by,
  tracer_trf.tested_date, 
  tracer_trf.test_reference_number, 
  tracer_trf.tracer_region, 
  tracer_trf.production_date, 
  tracer_trf.notify_users_email,
  tracer_trf.invoice_number,
  tracer_trf.tested_by,
  tracer_trf.warp_weft_blend,
  tracer_trf.carpet_bottom_ground,
  tracer_trf.warp_weft_bottom_ground,
  tracer_trf.total_blend_composition_carpet_rugs,
  tracer_trf.warp_weft_c, 
  tracer_trf.warp_weft_width, 
  tracer_trf.product_details,
  tracer_trf.yarn_type,
  tracer_trf.from_date, 
  tracer_trf.save_as_draft, 
  tracer_trf.product_classification,
  tracer_trf.finish_fabric_quantity,
  tracer_trf.comments,
  tracer_trf.other_courier_name,
  tracer_trf.waybill_number,
  crm.company_role_id,
  bf.birla_fibre_id,
   (CASE 
    WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Cancelled'
    WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Shortlisted'
    WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Verified'
    WHEN (tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 1 AND  tracer_trf.is_reject_reason = 0) THEN 'Not Verified'
    WHEN (tracer_trf.is_submitted = 1  AND  tracer_trf.is_reject_reason = 1) THEN 'Rejected'
    ELSE 'Not Shortlisted'
END) AS status
FROM tracer_trf
inner join company_roles_mapping crm ON crm.company_key_id=tracer_trf.company_key_id
left join product_type pt ON pt.product_type_id= tracer_trf.product_type_id  
left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
WHERE tracer_trf.trf_id = $id and tracer_trf.is_deleted=0;`, {
    bind: values,
    type: QueryTypes.SELECT
  })

  return resp;
}

// DAO for Download TRF in Tagging Team
const getTrfDetailsInTaggingTeam = async (values) => {
  const resp = await sequelize.query(`SELECT  
        ttf.courier_id,
        ttf.other_courier_name,
        ttf.waybill_number,
        ttf.company_name,
        ttf.invoice_number,
        ttf.birla_fibre,
        ttf.trf_id,
        ttf.company_address,
        ttf.product_type_id,
        ttf.fabric_order_number,
        ttf.brand_name,
        ttf.other_brandname,
        ttf.sample_batch_no,
        ttf.garmenter,
        ttf.other_garmentname,
        ttf.finished_fabric_manufacturer,
        ttf.other_ffmname,
        ttf.greige_fabric_manufacturer,
        ttf.other_gfmname,
        ttf.spinner,
        ttf.other_spinnername,
        ttf.claimed_composition,
        ttf.warp_weft,
        ttf.fabric_gsm,
        ttf.is_verified,
        ttf.is_shortlisted,
        ttf.is_rejected,
        ttf.remarks,
        ttf.is_deleted,
        ttf.is_submitted,
        ttf.company_key_id,
        ttf.created_by,
        ttf.modified_by,
        ttf.tested_by,
        ttf.test_reference_number,
        ttf.notify_users_email,
        ttf.tracer_region,
        ttf.reference_courier_id,
        pt.product_type_name,
        ttf.is_reject_reason,
        ttf.reject_reason_text,
        ttf.reject_remark,
        cc.country,
        ttf.warp_weft_blend,
        ttf.warp_weft_c,
        ttf.warp_weft_width,
        ttf.product_details,
        ttf.yarn_type,
        ttf.sanitized_brandame,
        bf.birla_fibre_id,
        to_char(ttf.created_date, 'dd-mm-YYYY') as created_date,
        to_char(ttf.shortlist_date, 'dd-mm-YYYY') as shortlist_date,
        to_char(ttf.tested_date, 'dd-mm-YYYY') as tested_date,
        to_char(ttf.modified_date, 'dd-mm-YYYY') as modified_date,
        to_char(ttf.production_date, 'dd-mm-YYYY') as production_date,
        CASE
            WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Under Testing'
            WHEN (ttf.is_verified = 1 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Verified'
            WHEN (ttf.is_verified = 0 AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0) THEN 'Not Verified'
            WHEN (ttf.is_submitted = 1 AND ttf.is_shortlisted = 0 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Submitted'
            WHEN (ttf.is_submitted = 1 AND ttf.is_reject_reason = 1) THEN 'Rejected'
        END as common_status
    FROM tracer_trf ttf
    INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
    LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
    LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
    left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
    WHERE ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
        AND (
            $searchText::varchar IS NULL 
            OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR ttf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')
            OR ttf.brand_name ILIKE CONCAT('%', $searchText::varchar, '%')
            OR ttf.reference_courier_id I
            
            
            ILIKE CONCAT('%', $searchText::varchar, '%')
        )
        AND (
            $fromDate::date IS NULL
            OR (
                ttf.created_date >= CAST($fromDate::date AS DATE)  
                AND ttf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
            ) 
        )
            AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
        AND (
            CASE 
                WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
                    ttf.tracer_region = (SELECT country FROM company WHERE company_id = $companyKeyId)
                ELSE ttf.tracer_region IS NOT NULL
            END
        )
    GROUP BY ttf.courier_id, ttf.company_name, ttf.trf_id, ttf.reference_courier_id, ttf.is_shortlisted, ttf.is_verified, ttf.is_rejected, ttf.is_reject_reason, pt.product_type_id, cc.country
    ORDER BY ttf.trf_id DESC;

`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}

//DAO for Get TRF courier
const getTrfCourier = async (values) => {
  const resp = await sequelize.query(`SELECT 
  tracer_trf.courier_id,
  tracer_trf.company_name,
      (CASE 
                  WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0) THEN 'Shortlisted'
                  WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Verified'
                  WHEN (tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0) THEN 'Not Verified'
                  ELSE 'Not Shortlisted'
              END) AS common_status,
              (tracer_trf.created_date) as created_date
      FROM tracer_trf 
INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id    
  WHERE   tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) 
  AND (  $searchText::varchar is null 
              OR vwc.company_name ilike concat('%', $searchText::varchar, '%')
              OR courier_id ilike concat('%', $searchText::varchar, '%')  
            
          )
      AND ( 
              $fromDate::date is null
               OR (
                      tracer_trf .created_date >= CAST($fromDate::date AS DATE)  
                      AND tracer_trf .created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                  ) 
          )   
  
  AND (CASE 
              WHEN $pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
              
                  tracer_trf.tracer_region = (SELECT country FROM company WHERE company_id=$pCompanyId)
                  
              ELSE tracer_trf.tracer_region is not null         
      END)
  AND tracer_trf.courier_id is not null   
  GROUP BY tracer_trf.created_date,tracer_trf.company_name, tracer_trf.courier_id, tracer_trf.is_shortlisted, tracer_trf.is_verified, tracer_trf.is_rejected -- tracer_trf.is_verified
  ORDER BY tracer_trf.created_date DESC -- limit 10;`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}

//DAO to Fetch Total Record Counts of the Courier Ids
const fetchRecordCountOfCourierIds = async (values) => {
  const resp = await sequelize.query(`SELECT COUNT(*)
      FROM tracer_trf 
INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id    
  WHERE   tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) 
  AND (  $searchText::varchar is null 
              OR vwc.company_name ilike concat('%', $searchText::varchar, '%')
              OR courier_id ilike concat('%', $searchText::varchar, '%')  
            
          )
      AND ( 
              $fromDate::date is null
               OR (
                      tracer_trf .created_date >= CAST($fromDate::date AS DATE)  
                      AND tracer_trf .created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                  ) 
          )   
  
  AND (CASE 
              WHEN $pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
              
                  tracer_trf.tracer_region = (SELECT country FROM company WHERE company_id=$pCompanyId)
                  
              ELSE tracer_trf.tracer_region is not null         
      END)
  AND tracer_trf.courier_id is not null
  `, {
    bind: values,
    type: QueryTypes.SELECT
  });

  return resp[0].count; // Access the count from the first result
}

//DAO to Fetch Total Records of Trf in Tagging Team
const fetchRecordCountOfTrfinTagging = async () => {
  const resp = await sequelize.query(` SELECT
  COUNT(*) OVER
  ttf.courier_id,
  ttf.other_courier_name,
  ttf.waybill_number,
  ttf.company_name,
  ttf.invoice_number,
  ttf.birla_fibre,
  ttf.trf_id,
  ttf.company_address,
  ttf.product_type_id,
  ttf.fabric_order_number,
  ttf.brand_name,
  ttf.other_brandname,
  ttf.sample_batch_no,
  ttf.garmenter,
  ttf.other_garmentname,
  ttf.finished_fabric_manufacturer,
  ttf.other_ffmname,
  ttf.greige_fabric_manufacturer,
  ttf.other_gfmname,
  ttf.spinner,
  ttf.other_spinnername,
  ttf.claimed_composition,
  ttf.warp_weft,
  ttf.fabric_gsm,
  ttf.is_verified,
  ttf.is_shortlisted,
  ttf.is_rejected,
  ttf.remarks,
  ttf.is_deleted,
  ttf.is_submitted,
  ttf.company_key_id,
  ttf.created_by,
  ttf.modified_by,
  ttf.tested_by,
  ttf.test_reference_number,
  ttf.notify_users_email,
  ttf.tracer_region,
  ttf.reference_courier_id,
  pt.product_type_name,
  ttf.is_reject_reason,
  ttf.reject_reason_text,
  ttf.reject_remark,
  cc.country,
  ttf.warp_weft_blend,
  ttf.warp_weft_c,
  ttf.warp_weft_width,
  ttf.product_details,
  ttf.yarn_type,
  ttf.sanitized_brandame,
  to_char(ttf.created_date, 'dd-mm-YYYY') as created_date,
  to_char(ttf.shortlist_date, 'dd-mm-YYYY') as shortlist_date,
  to_char(ttf.tested_date, 'dd-mm-YYYY') as tested_date,
  to_char(ttf.modified_date, 'dd-mm-YYYY') as modified_date,
  to_char(ttf.production_date, 'dd-mm-YYYY') as production_date,
  CASE
    WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Under Testing'
    WHEN (ttf.is_verified = 1 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Verified'
    WHEN (ttf.is_verified = 0 AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0) THEN 'Not Verified'
    WHEN (ttf.is_submitted = 1 AND ttf.is_shortlisted = 0 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Submitted'
    WHEN (ttf.is_submitted = 1 AND ttf.is_reject_reason = 1) THEN 'Rejected'
  END as common_status
FROM tracer_trf ttf
INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
WHERE ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
  AND (
    $searchText::varchar IS NULL
    OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR ttf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')
    OR ttf.reference_courier_id ILIKE CONCAT('%', $searchText::varchar, '%')
    OR ttf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
    OR ttf.waybill_number ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(ttf.reference_courier_id, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR ttf.brand_name ILIKE CONCAT('%', $searchText::varchar, '%')
  )
  AND (
    $fromDate::date IS NULL
    OR (
      ttf.created_date >= CAST($fromDate::date AS DATE)
      AND ttf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
    )
  )
  AND (
    CASE
      WHEN $pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
        ttf.tracer_region = (SELECT country FROM company WHERE company_id = $pCompanyId)
      ELSE ttf.tracer_region IS NOT NULL
    END
  )
GROUP BY ttf.courier_id, ttf.company_name, ttf.trf_id, ttf.reference_courier_id, ttf.is_shortlisted, ttf.is_verified, ttf.is_rejected, ttf.is_reject_reason, pt.product_type_id, cc.country
ORDER BY ttf.trf_id DESC;`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}
// removed tracer_img join because its not use 
// DAO to Download TRF for VCP
const uspGetDownloadTrfVcp = async (values) => {

  const resp = await sequelize.query(`SELECT 
    ROW_NUMBER() OVER (ORDER BY tracer_trf.trf_id DESC) AS sno,
        tracer_trf.trf_id,
        tracer_trf.company_name,
        tracer_trf.fabric_order_number,
        tracer_trf.test_reference_number,
        tracer_trf.tracer_region,
        tracer_trf.notify_users_email,
        tracer_trf.sanitized_brandame,
        tracer_trf.reject_reason_text,
        tracer_trf.reject_remark,
        tracer_trf.not_verified_reason_text,
        tracer_trf.company_address,
        tracer_trf.reference_courier_id,
        tracer_trf.invoice_number,
        tracer_trf.birla_fibre,
        tracer_trf.brand_name,
        tracer_trf.other_brandname,
        tracer_trf.other_garmentname,
        tracer_trf.other_ffmname,
        tracer_trf.other_gfmname,
        tracer_trf.other_spinnername,
        tracer_trf.sample_batch_no,
        tracer_trf.garmenter,
        tracer_trf.finished_fabric_manufacturer,
        tracer_trf.greige_fabric_manufacturer,
        tracer_trf.spinner,
        tracer_trf.claimed_composition,
        tracer_trf.warp_weft,
        tracer_trf.fabric_gsm,
        tracer_trf.courier_id, 
        tracer_trf.is_verified,
        tracer_trf.is_rejected,
        tracer_trf.is_shortlisted,
        tracer_trf.remarks,
        tracer_trf.is_deleted,
        tracer_trf.is_submitted, 
        tracer_trf.is_cancelled_trf,
        tracer_trf.cancelled_trf_reason_text,
        tracer_trf.company_key_id,
        TO_CHAR(tracer_trf.created_date, 'DD-MON-YYYY') as created_date,
       -- tracer_trf.created_date,
       --tracer_trf.shortlist_date,
        TO_CHAR(tracer_trf.shortlist_date, 'DD-MON-YYYY') as shortlist_date,
        --tracer_trf.tested_date,
        TO_CHAR(tracer_trf.tested_date, 'DD-MON-YYYY') as tested_date,
        --tracer_trf.modified_date,
        TO_CHAR(tracer_trf.modified_date, 'DD-MON-YYYY') as modified_date,
        --tracer_trf.production_date,
        TO_CHAR(tracer_trf.production_date, 'DD-MON-YYYY') as production_date,
        --tracer_trf.from_date,
        TO_CHAR(tracer_trf.from_date, 'DD-MON-YYYY') as from_date,
        tracer_trf.claimed_composition,
        tracer_trf.claimed_composition1,
        tracer_trf.claimed_composition2,
        tracer_trf.claimed_composition3,
        tracer_trf.claimed_composition4,
        tracer_trf.claimed_composition_text1,
        tracer_trf.claimed_composition_text2,
        tracer_trf.claimed_composition_text3,
        tracer_trf.claimed_composition_text4,
        tracer_trf.other_claimed_composition_text1,
        tracer_trf.other_claimed_composition_text2,
        tracer_trf.other_claimed_composition_text3,
        tracer_trf.other_claimed_composition_text4,
        tracer_trf.product_classification,
        tracer_trf.comments,
        tracer_trf.finish_fabric_quantity,
        pt.product_type_name,
        tracer_trf.warp_weft_blend,
        tracer_trf.warp_weft_c,
        tracer_trf.warp_weft_width,
        tracer_trf.product_details,
        tracer_trf.yarn_type,
        tracer_trf.other_courier_name,
        tracer_trf.waybill_number,
        tracer_trf.carpet_bottom_ground,
        tracer_trf.warp_weft_bottom_ground,
        tracer_trf.total_blend_composition_carpet_rugs,
         (CASE 
            WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Cancelled'
            WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Submitted'
            WHEN (tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Pending'
            WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Under Testing'
            WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0) THEN 'Verified'
            WHEN (tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0) THEN 'Not Verified'
            WHEN (tracer_trf.is_submitted = 1 AND  tracer_trf.is_reject_reason = 1) THEN 'Rejected'
        END) as status
    FROM tracer_trf
    
    -- INNER JOIN trf_image trf1 ON trf1.trf_id = tracer_trf.trf_id --and trf1.is_deleted = 0
    INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    LEFT JOIN product_type pt ON pt.product_type_id = tracer_trf.product_type_id 
    left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
   WHERE  (tracer_trf.company_key_id = $companyKeyId and tracer_trf.is_deleted=0

    OR tracer_trf.company_key_id in (SELECT company_id FROM vw_companies WHERE parent_company_id = $companyKeyId))
            AND (   $searchText :: varchar is null OR $searchText :: varchar = ''

                OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')

                OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
                OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')

                OR tracer_trf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    

                OR tracer_trf.invoice_number ILIKE concat('%', $searchText :: varchar, '%')   
                OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%')

                )

                AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          

                OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0

                OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0

                OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0

                OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0

                OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0

                OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1

                OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0

              )

          AND (

                $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''

              OR (tracer_trf.created_date >= CAST($fromDate :: varchar AS DATE)  

                  AND tracer_trf.created_date < DATE_ADD(CAST($toDate :: varchar AS DATE), INTERVAL '1 DAY')

                  ))

          AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
    ORDER BY tracer_trf.trf_id DESC`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}
// DAO to Download TRF VCP count
const uspGetDownloadTrfVcpCount = async (values) => {
  const resp = await sequelize.query(`SELECT count (*)
    FROM tracer_trf
    LEFT JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    LEFT JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
    LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id    
    LEFT JOIN product_type pt ON pt.product_type_id = tracer_trf.product_type_id 
    left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
    WHERE  (
                tracer_trf.company_key_id = $companyKeyId
                AND tracer_trf.is_deleted = 0
            )
            OR (
                tracer_trf.company_key_id IN (
                    SELECT company_id FROM vw_companies WHERE parent_company_id = $companyKeyId
                )
            )
            AND (
                $searchText::varchar IS NULL 
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR tracer_trf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')    
                OR tracer_trf.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')  
                OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
            )
            AND (
                $fromDate::date IS NULL
                OR (
                    tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
                    AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                )                
            )
            AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
    `, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}

const getTracerTRFListForBrand = async (values) => {
  return await sequelize.query(`SELECT 
	tracer_trf.trf_id,
    tracer_trf.company_name,
    tracer_trf.company_address,
    tracer_trf.reference_courier_id,
	  tracer_trf.invoice_number,
    tracer_trf.birla_fibre,
    tracer_trf.brand_name,
	  tracer_trf.other_brandname,
    tracer_trf.other_garmentname,
    tracer_trf.other_ffmname,
    tracer_trf.other_gfmname,
     tracer_trf.tested_date,
    tracer_trf.other_spinnername,
  tracer_trf.claimed_composition,
  tracer_trf.claimed_composition1,
  tracer_trf.claimed_composition2,
  tracer_trf.claimed_composition3,
  tracer_trf.claimed_composition4,
  tracer_trf.claimed_composition_text1,
  tracer_trf.claimed_composition_text2,
  tracer_trf.claimed_composition_text3,
  tracer_trf.claimed_composition_text4,
  tracer_trf.other_claimed_composition_text1,
  tracer_trf.other_claimed_composition_text2,
  tracer_trf.other_claimed_composition_text3,
  tracer_trf.other_claimed_composition_text4,
    tracer_trf.sample_batch_no,
    tracer_trf.garmenter,
    tracer_trf.finished_fabric_manufacturer,
    tracer_trf.greige_fabric_manufacturer,
    tracer_trf.spinner,
    tracer_trf.claimed_composition,
    tracer_trf.carpet_bottom_ground,
    tracer_trf.warp_weft_bottom_ground,
    tracer_trf.total_blend_composition_carpet_rugs,
    tracer_trf.warp_weft,
    tracer_trf.fabric_gsm,
    tracer_trf.courier_id, 
    tracer_trf.is_verified,
    tracer_trf.is_rejected,
    tracer_trf.is_shortlisted,
    tracer_trf.is_cancelled_trf,
    tracer_trf.cancelled_trf_reason_text,
    tracer_trf.remarks,
    tracer_trf.is_deleted,
	  tracer_trf.is_submitted, 
    tracer_trf.company_key_id,
    tracer_trf.created_by,
    tracer_trf.modified_by,
	  tracer_trf.test_reference_number,
	  tracer_trf.tracer_region,
	  tracer_trf.notify_users_email,
	  tracer_trf.fabric_order_number,
    pt.product_type_name,
    tracer_trf.is_reject_reason,
    tracer_trf.reject_reason_text,
    tracer_trf.reject_remark,
    tracer_trf.not_verified_reason_text, 
	  tracer_trf.warp_weft_blend,
	  tracer_trf.warp_weft_c,  
	  tracer_trf.warp_weft_width,
    tracer_trf.product_details,
	  tracer_trf.yarn_type,
    tracer_trf.created_date,
    tracer_trf.shortlist_date,
    tracer_trf.tested_date,
    tracer_trf.modified_date,
    tracer_trf.production_date,
    tracer_trf.from_date,
    tracer_trf.save_as_draft,
    tracer_trf.product_classification,
    tracer_trf.finish_fabric_quantity,
    tracer_trf.comments,
    tracer_trf.other_courier_name,
    tracer_trf.waybill_number,
    -- bf.birla_fibre_id,
    (SELECT birla_fibre_id from birla_fibre_list WHERE fibre_name= tracer_trf.birla_fibre AND is_deleted = 0 limit 1) as birla_fibre_id,
    (CASE 
    WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Cancelled'
		WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Submitted'
    WHEN (tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Pending'
		WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Under Testing'
		WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0) THEN 'Verified'
		WHEN  (tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0) THEN 'Not Verified'
    WHEN (tracer_trf.is_submitted = 1 AND  tracer_trf.is_reject_reason = 1) THEN 'Rejected'
		END) as status

	FROM tracer_trf
  INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id 
  LEFT JOIN company pc ON pc.company_id = vwc.parent_company_id    
LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id 
left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
WHERE  ((tracer_trf.company_key_id in (SELECT distinct(tracer_trf.company_key_id) as brand_company_id FROM tracer_trf
--INNER JOIN vw_companies  where tracer_trf.brand_name=  vw_companies.company_name
where tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) and tracer_trf.is_deleted=0 and tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) 
  OR tracer_trf.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyKeyId))-- Added this line to fetch tracer test of child brand company in parent brand company
  AND (
    $searchText::varchar IS NULL 
    OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')    
    OR tracer_trf.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')   
    OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
)
AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          
OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1
OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
              
)
  AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (
        tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
        AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
    )                
)

AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
  AND tracer_trf.is_save_as_draft_delete = 0
ORDER BY tracer_trf.trf_id DESC LIMIT $pageSize OFFSET $recordStartCount`, {
    bind: values,
    type: QueryTypes.SELECT
  })
}
// DAO For download BRAND TRFs
const downloadBrandTrf = async (values) => {
  return await sequelize.query(`SELECT 
    ROW_NUMBER() OVER (ORDER BY tracer_trf.trf_id DESC) AS sno,
	tracer_trf.trf_id,
    tracer_trf.company_name,
    tracer_trf.company_address,
    tracer_trf.reference_courier_id,
    tracer_trf.other_courier_name,
    tracer_trf.waybill_number,
	  tracer_trf.invoice_number,
    tracer_trf.birla_fibre,
    tracer_trf.brand_name,
    tracer_trf.sanitized_brandame,
	  tracer_trf.other_brandname,
    tracer_trf.other_garmentname,
    tracer_trf.other_ffmname,
    tracer_trf.other_gfmname,
    tracer_trf.other_spinnername,
  tracer_trf.claimed_composition,
  tracer_trf.claimed_composition1,
  tracer_trf.claimed_composition2,
  tracer_trf.claimed_composition3,
  tracer_trf.claimed_composition4,
  tracer_trf.claimed_composition_text1,
  tracer_trf.claimed_composition_text2,
  tracer_trf.claimed_composition_text3,
  tracer_trf.claimed_composition_text4,
  tracer_trf.other_claimed_composition_text1,
  tracer_trf.other_claimed_composition_text2,
  tracer_trf.other_claimed_composition_text3,
  tracer_trf.other_claimed_composition_text4,
    tracer_trf.sample_batch_no,
    tracer_trf.garmenter,
    tracer_trf.finished_fabric_manufacturer,
    tracer_trf.greige_fabric_manufacturer,
    tracer_trf.spinner,
    tracer_trf.claimed_composition,
    tracer_trf.warp_weft,
    tracer_trf.fabric_gsm,
    tracer_trf.courier_id, 
    tracer_trf.is_verified,
    tracer_trf.is_rejected,
    tracer_trf.is_shortlisted,
    tracer_trf.remarks,
    tracer_trf.is_deleted,
	  tracer_trf.is_submitted, 
    tracer_trf.company_key_id,
    tracer_trf.created_by,
    tracer_trf.modified_by,
	  tracer_trf.test_reference_number,
	  tracer_trf.tracer_region,
	  tracer_trf.notify_users_email,
	  tracer_trf.fabric_order_number,
    pt.product_type_name,
    tracer_trf.is_reject_reason,
    tracer_trf.reject_reason_text,
    tracer_trf.reject_remark,
    tracer_trf.not_verified_reason_text,
    tracer_trf.is_cancelled_trf,
    tracer_trf.cancelled_trf_reason_text,
	  tracer_trf.warp_weft_blend,
	  tracer_trf.warp_weft_c,  
	  tracer_trf.warp_weft_width,
    tracer_trf.product_details,
	  tracer_trf.yarn_type,
    tracer_trf.product_classification,
    tracer_trf.comments,
    tracer_trf.finish_fabric_quantity,
    tracer_trf.carpet_bottom_ground,
    tracer_trf.warp_weft_bottom_ground,
    tracer_trf.total_blend_composition_carpet_rugs,
    --tracer_trf.created_date,
    TO_CHAR(tracer_trf.created_date, 'DD-MON-YYYY') as created_date,
    --tracer_trf.shortlist_date,
        TO_CHAR(tracer_trf.shortlist_date, 'DD-MON-YYYY') as shortlist_date,
        TO_CHAR(tracer_trf.tested_date, 'DD-MON-YYYY') as tested_date,
        TO_CHAR(tracer_trf.modified_date, 'DD-MON-YYYY') as modified_date,
        TO_CHAR(tracer_trf.production_date, 'DD-MON-YYYY') as production_date,
        TO_CHAR(tracer_trf.from_date, 'DD-MON-YYYY') as from_date,
   -- tracer_trf.tested_date,
    --tracer_trf.modified_date,
    --tracer_trf.production_date,
   -- tracer_trf.from_date,
    (CASE 
    WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0) THEN 'Cancelled'
		WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Submitted'
    WHEN (tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Pending'
		WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Under Testing'
		WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0) THEN 'Verified'
		WHEN  (tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0) THEN 'Not Verified'
    WHEN (tracer_trf.is_submitted = 1 AND  tracer_trf.is_reject_reason = 1) THEN 'Rejected'
		END) as status

	FROM tracer_trf
  INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id 
  LEFT JOIN company pc ON pc.company_id = vwc.parent_company_id    
LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id 
left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
  
WHERE  ((tracer_trf.company_key_id in (SELECT distinct(tracer_trf.company_key_id) as brand_company_id FROM tracer_trf
--INNER JOIN vw_companies  where tracer_trf.brand_name=  vw_companies.company_name
where tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) and tracer_trf.is_deleted=0 and tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) 
  OR tracer_trf.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyKeyId))-- Added this line to fetch tracer test of child brand company in parent brand company
  AND (
    $searchText::varchar IS NULL 
    OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')    
    OR tracer_trf.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')   
    OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
)
AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          
OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1
OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
)
  AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (
        tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
        AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
    )                
)

    AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
    AND tracer_trf.is_save_as_draft_delete = 0
ORDER BY tracer_trf.trf_id DESC`, {
    bind: values,
    type: QueryTypes.SELECT
  })
}
// DAO for download Brand TRF's count 
const downloadBrandTrfCount = async (values) => {
  return await sequelize.query(`SELECT 
	count (*) FROM tracer_trf
  INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id 
  LEFT JOIN company pc ON pc.company_id = vwc.parent_company_id    
LEFT JOIN product_type pt ON pt.product_type_id= tracer_trf.product_type_id 

left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
  
WHERE  ((tracer_trf.company_key_id in (SELECT distinct(tracer_trf.company_key_id) as brand_company_id FROM tracer_trf
--INNER JOIN vw_companies  where tracer_trf.brand_name=  vw_companies.company_name
where tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) and tracer_trf.is_deleted=0 and tracer_trf.brand_name = (SELECT company_name FROM vw_companies WHERE company_key_id=$companyKeyId)) 
  OR tracer_trf.brand_name in (SELECT company_name FROM vw_companies WHERE parent_company_id = $companyKeyId))-- Added this line to fetch tracer test of child brand company in parent brand company
  AND (
    $searchText::varchar IS NULL 
    OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
    OR tracer_trf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.waybill_number ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR CONCAT(tracer_trf.reference_courier_id, ' - ', tracer_trf.other_courier_name, ' & ', tracer_trf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
    OR tracer_trf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')    
    OR tracer_trf.invoice_number ILIKE CONCAT('%', $searchText::varchar, '%')
    OR tracer_trf.brand_name ILIKE concat('%', $searchText :: varchar, '%')    
)
AND (    $trfStatus:: varchar is null OR  $trfStatus:: varchar = ''          
OR $trfStatus:: varchar = 'Submitted' AND tracer_trf.is_submitted = 1  AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Pending' AND tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Under Testing' AND tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_cancelled_trf = 0
OR $trfStatus:: varchar = 'Verified' AND tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_rejected = 0
OR $trfStatus:: varchar = 'Not Verified' AND tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0 AND tracer_trf.is_verified = 0
OR $trfStatus:: varchar = 'Rejected' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_reject_reason = 1 AND tracer_trf.is_verified = 0
OR $trfStatus:: varchar = 'Cancelled' AND tracer_trf.is_submitted = 1 AND tracer_trf.is_cancelled_trf = 1 AND  tracer_trf.is_shortlisted = 0 AND  tracer_trf.is_verified = 0 AND  tracer_trf.is_rejected = 0 AND  tracer_trf.is_reject_reason = 0
              
)
  AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
    OR (
        tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
        AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
    )                
)
    AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
    AND tracer_trf.is_save_as_draft_delete = 0`, {
    bind: values,
    type: QueryTypes.SELECT
  })
}
// DAO for Download TRF
const downloadTrf = async (values) => {
  // console.log("vvvvvvvvvvvvvvvvvvvvv", values)
  const resp = await sequelize.query(
    `SELECT
  ROW_NUMBER() OVER (ORDER BY ttf.trf_id DESC) AS sno,
  ttf.courier_id,
  ttf.other_courier_name,
  ttf.waybill_number,
  ttf.company_name,
  ttf.invoice_number,
  ttf.birla_fibre,
  ttf.trf_id,
  ttf.company_address,
  ttf.product_type_id,
  ttf.fabric_order_number,
  ttf.brand_name,
  ttf.other_brandname,
  ttf.sample_batch_no,
  ttf.garmenter,
  ttf.other_garmentname,
  ttf.finished_fabric_manufacturer,
  ttf.other_ffmname,
  ttf.greige_fabric_manufacturer,
  ttf.other_gfmname,
  ttf.spinner,
  ttf.other_spinnername,
  ttf.claimed_composition,
  ttf.warp_weft,
  ttf.fabric_gsm,
  ttf.is_verified,
  ttf.is_shortlisted,
  ttf.is_rejected,
  ttf.remarks,
  ttf.reject_reason_text,
  ttf.not_verified_reason_text,
  ttf.is_cancelled_trf,
  ttf.cancelled_trf_reason_text,
  ttf.sanitized_brandame,
  ttf.reject_remark,
  ttf.is_deleted,
  ttf.is_submitted,
  ttf.company_key_id,
  ttf.created_by,
  ttf.modified_by,
  ttf.tested_by,
  ttf.test_reference_number,
  ttf.notify_users_email,
  ttf.tracer_region,
  ttf.reference_courier_id,
  pt.product_type_name,
  vwc.country,
  ttf.warp_weft_blend,
  ttf.warp_weft_c,
  ttf.warp_weft_width,
  ttf.product_details,
  ttf.yarn_type,
  ttf.claimed_composition,
  ttf.claimed_composition1,
  ttf.claimed_composition2,
  ttf.claimed_composition3,
  ttf.claimed_composition4,
  ttf.claimed_composition_text1,
  ttf.claimed_composition_text2,
  ttf.claimed_composition_text3,
  ttf.claimed_composition_text4,
  ttf.other_claimed_composition_text1,
  ttf.other_claimed_composition_text2,
  ttf.other_claimed_composition_text3,
  ttf.other_claimed_composition_text4,
  ttf.product_classification,
  ttf.comments,
  ttf.carpet_bottom_ground,
  ttf.warp_weft_bottom_ground,
  ttf.total_blend_composition_carpet_rugs,
  ttf.finish_fabric_quantity,
  ttf.revert_reason,
  TO_CHAR(ttf.revert_date :: DATE, 'DD-MON-YYYY') as revert_date,
  --ttf.created_date,
  TO_CHAR(ttf.created_date, 'DD-MON-YYYY') as created_date,
  --ttf.shortlist_date,
  TO_CHAR(ttf.shortlist_date, 'DD-MON-YYYY') as shortlist_date,
  --ttf.tested_date,
  TO_CHAR(ttf.tested_date, 'DD-MON-YYYY') as tested_date,
  --ttf.modified_date,
  TO_CHAR(ttf.modified_date, 'DD-MON-YYYY') as modified_date,
  --ttf.production_date,
  TO_CHAR(ttf.production_date, 'DD-MON-YYYY') as production_date,
  ttf.reject_reason_text,
  --ttf.from_date,
  TO_CHAR(ttf.from_date, 'DD-MON-YYYY') as from_date,
  CASE WHEN u.is_dummy = 'Yes' THEN 'Yes' ELSE 'No' END AS is_dummy_applicant_trf,
  (CASE 
    WHEN (ttf.is_submitted = 1 AND ttf.is_cancelled_trf = 1 AND  ttf.is_shortlisted = 0 AND  ttf.is_verified = 0 AND  ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0) THEN 'Cancelled'
    WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0) THEN 'Shortlisted'
    WHEN (ttf.is_verified = 1 AND ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0) THEN 'Verified'
    WHEN (ttf.is_verified = 0 AND ttf.is_rejected = 1 AND  ttf.is_reject_reason = 0) THEN 'Not Verified'
    WHEN (ttf.is_submitted = 1  AND  ttf.is_reject_reason = 1) THEN 'Rejected'
    ELSE 'Not Shortlisted'
END) AS status

FROM tracer_trf ttf
INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
-- LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
left join birla_fibre_list bf ON bf.fibre_name = ttf.birla_fibre

LEFT JOIN users u ON u.user_id = ttf.created_by

WHERE
  ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0) AND ttf.is_deleted=0 AND courier_id is not null
 AND (   $searchText :: varchar is null OR $searchText :: varchar = ''
            OR vwc.company_name ILIKE concat('%', $searchText :: varchar, '%')
            OR ttf.reference_courier_id ILIKE concat('%', $searchText :: varchar, '%')
            OR ttf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
            OR ttf.waybill_number ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(ttf.reference_courier_id, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
            OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
            OR ttf.courier_id ILIKE concat('%', $searchText :: varchar, '%')    
            OR ttf.invoice_number ILIKE concat('%', $searchText :: varchar, '%')  
            OR ttf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
            )
    AND (    $status:: varchar is null OR $status:: varchar = ''          
                    OR $status:: varchar = 'Shortlisted' AND ttf.is_shortlisted = 1  AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0 AND ttf.is_cancelled_trf = 0
                    OR $status:: varchar = 'Not Shortlisted' AND ttf.is_shortlisted = 0 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0 AND ttf.is_cancelled_trf = 0
                    OR $status:: varchar = 'Under Testing' AND ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0 AND ttf.is_cancelled_trf = 0
                    OR $status:: varchar = 'Verified' AND ttf.is_verified = 1 AND ttf.is_reject_reason = 0 AND ttf.is_rejected = 0
                    OR $status:: varchar = 'Not Verified' AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0 AND ttf.is_verified = 0
                    OR $status:: varchar = 'Rejected' AND ttf.is_submitted = 1 AND ttf.is_reject_reason = 1               
                    OR $status:: varchar = 'Cancelled' AND ttf.is_submitted = 1 AND ttf.is_cancelled_trf = 1 AND  ttf.is_shortlisted = 0 AND  ttf.is_verified = 0 AND  ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0
            )
  AND (
      $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
      OR (ttf.created_date >= CAST($fromDate::varchar AS DATE)  
      AND ttf.created_date < DATE_ADD(CAST($toDate::varchar AS DATE), INTERVAL '1 DAY')
  ))
      AND
            (CASE 
                  WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
                  ttf.tracer_region = (SELECT country FROM company WHERE company_id=$companyKeyId)
                  ELSE ttf.tracer_region is not null            
              END)

  AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))


              AND ($blendPercent :: VARCHAR = '' OR $blendPercent :: VARCHAR IS NULL
          OR ttf.claimed_composition= $blendPercent::varchar)
            

             AND ( $labLocation :: VARCHAR = '' OR  $labLocation :: VARCHAR IS NULL
            OR ttf.tracer_region ILIKE  concat('%', $labLocation::varchar, '%'))
  
  AND (
    CASE 
        WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
            ttf.tracer_region = (SELECT country FROM company WHERE company_id = $companyKeyId)
        ELSE ttf.tracer_region IS NOT NULL
    END
)
     AND ttf.is_save_as_draft_delete = 0
ORDER BY ttf.trf_id DESC ;`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}

// DAO to get the count of the total Download TRFs
const fetchRecordCountOfDownloadTrf = async (values) => {
  // console.log("sssssssssssss", values)
  const totalCount = await sequelize.query(`SELECT COUNT(*)
  FROM tracer_trf ttf
  INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
  LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
  LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
  left join birla_fibre_list bf ON bf.fibre_name = ttf.birla_fibre

  WHERE
    ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0) AND ttf.is_deleted=0 AND courier_id is not null
    AND ($searchText::varchar IS NULL OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%'))
    OR ttf.brand_name ILIKE concat('%', $searchText :: varchar, '%') 
    AND (
      $fromDate :: varchar is null OR $toDate :: varchar is null OR $fromDate :: varchar = '' OR $toDate :: varchar = ''
      OR ttf.created_date >= CAST($fromDate::varchar AS DATE)  
      AND ttf.created_date < DATE_ADD(CAST($toDate::varchar AS DATE), INTERVAL '1 DAY')
  )
    AND (    $status:: varchar is null OR $status:: varchar = ''          
    OR $status:: varchar = 'Cancelled' AND ttf.is_submitted = 1 AND ttf.is_cancelled_trf = 1 AND  ttf.is_shortlisted = 0 AND  ttf.is_verified = 0 AND  ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0
    OR $status:: varchar = 'Shortlisted' AND ttf.is_shortlisted = 1  AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0
    OR $status:: varchar = 'Not Shortlisted' AND ttf.is_shortlisted = 0 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND  ttf.is_reject_reason = 0
    OR $status:: varchar = 'Verified' AND ttf.is_verified = 1 AND ttf.is_reject_reason = 0 AND ttf.is_rejected = 0
    OR $status:: varchar = 'Not Verified' AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0 AND ttf.is_verified = 0
    OR $status:: varchar = 'Rejected' AND ttf.is_submitted = 1 AND ttf.is_reject_reason = 1   
)
    AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))


            AND ($blendPercent :: VARCHAR = '' OR $blendPercent :: VARCHAR IS NULL
          OR ttf.claimed_composition = $blendPercent::varchar)

             AND ( $labLocation :: VARCHAR = '' OR  $labLocation :: VARCHAR IS NULL
            OR ttf.tracer_region ILIKE  concat('%', $labLocation::varchar, '%'))

AND (
  CASE 
      WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
          ttf.tracer_region = (SELECT country FROM company WHERE company_id = $companyKeyId)
      ELSE ttf.tracer_region IS NOT NULL
  END
)
  AND ttf.is_save_as_draft_delete = 0`, {
    bind: values,
    type: QueryTypes.SELECT
  })
  return totalCount;
}

// DAO to get the count of the total records of the TRF in Tagging
const fetchTotalRecordCountOfTrfInTagging = async (values) => {
  const resp = await sequelize.query(`
        SELECT COUNT(*)
        FROM tracer_trf ttf
        INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
        LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
        LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
        left join birla_fibre_list bf ON bf.fibre_name = tracer_trf.birla_fibre
        WHERE ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
            AND (
                $searchText::varchar IS NULL 
                OR vwc.company_name ILIKE CONCAT('%', $searchText::varchar, '%')
                OR ttf.courier_id ILIKE CONCAT('%', $searchText::varchar, '%')
                OR ttf.reference_courier_id ILIKE CONCAT('%', $searchText::varchar, '%')
                OR ttf.other_courier_name ILIKE CONCAT('%', $searchText, '%')
                OR ttf.waybill_number ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(ttf.reference_courier_id, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name) ILIKE CONCAT('%', $searchText, '%')
                OR CONCAT(ttf.reference_courier_id, ' - ', ttf.other_courier_name, ' & ', ttf.waybill_number) ILIKE CONCAT('%', $searchText, '%')
                OR ttf.brand_name ILIKE CONCAT('%', $searchText::varchar, '%')
            )
            AND (
                $fromDate::date IS NULL
                OR (
                    ttf.created_date >= CAST($fromDate::date AS DATE)  
                    AND ttf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                ) 
            )
            AND ( $birlaList :: VARCHAR = '' OR  $birlaList :: VARCHAR IS NULL
            OR bf.fibre_name ILIKE  concat('%', $birlaList::varchar, '%'))
            AND (
                CASE 
                    WHEN $userId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
                        ttf.tracer_region = (SELECT country FROM company WHERE company_id = $companyKeyId)
                    ELSE ttf.tracer_region IS NOT NULL
                END
            )
                AND ttf.is_save_as_draft_delete = 0
    `, {
    bind: values,
    type: QueryTypes.SELECT
  });
  return resp;
}

//DAO for Pagination - for adding limit Query
const recordPagination = async (pageSize, recordStartCount) => {
  return ` LIMIT ${pageSize} OFFSET ${recordStartCount}`
}


/*---------------------------DAO'S FOR CREATE---------------------------*/

//DAO to INSERT an new trf document
const createTRF = async (values) => {
  // removed courier_id
  await sequelize.query(
    `INSERT INTO tracer_trf 
  (trf_id,invoice_number,company_name,company_address,birla_fibre, product_type_id, fabric_order_number, brand_name,sanitized_brandame,other_brandname, sample_batch_no, garmenter, other_garmentname,finished_fabric_manufacturer,other_ffmname,
    greige_fabric_manufacturer,other_gfmname, spinner,other_spinnername, claimed_composition, warp_weft, fabric_gsm , company_key_id,created_by,tracer_region, production_date, product_details,notify_users_email,reference_no,claimed_composition1,
    claimed_composition2,claimed_composition3,claimed_composition4,claimed_composition_text1,claimed_composition_text2,claimed_composition_text3,claimed_composition_text4,other_claimed_composition_text1,other_claimed_composition_text2,other_claimed_composition_text3,
    other_claimed_composition_text4,warp_weft_blend,total_blend_composition_carpet_rugs,carpet_bottom_ground,warp_weft_bottom_ground,warp_weft_c,warp_weft_width,yarn_type,from_date, save_as_draft, product_classification,finish_fabric_quantity,comments)
  VALUES ($trf_id, $invoice_number, $company_name,  COALESCE($company_address,(SELECT company_address from company where company_id = $company_key_id)), $birla_fibre, $product_type_id , $fabric_order_number , $brand_name ,$sanitized_brandame, $other_brandname ,
    $sample_batch_no, $garmenter , $other_garmentname,$finished_fabric_manufacturer,$other_ffmname, $greige_fabric_manufacturer, $other_gfmname, $spinner ,$other_spinnername , $claimed_composition , $warp_weft , $fabric_gsm  , $company_key_id, $created_by,$tracer_region,$production_date,$product_details,$notify_users_email,$reference_no,
    $claimed_composition1,$claimed_composition2,$claimed_composition3,$claimed_composition4,$claimed_composition_text1,$claimed_composition_text2,$claimed_composition_text3,$claimed_composition_text4,
    $other_claimed_composition_text1,$other_claimed_composition_text2,$other_claimed_composition_text3,$other_claimed_composition_text4,$warp_weft_blend,$total_blend_composition_carpet_rugs,$carpet_bottom_ground,$warp_weft_bottom_ground,$warp_weft_c,$warp_weft_width,$yarn_type,$from_date, $save_as_draft, $product_classification,$finish_fabric_quantity,$comments);`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};

const createTRFDocument = async (values) => {
  console.log("value in doc", values);
  await sequelize.query(
    `INSERT INTO trf_image (trf_document_id,trf_id,document_name, document_file_name, created_by)
    VALUES ((SELECT MAX(trf_document_id) from trf_image)+1,$trf_id,$document_name,$document_file_name,$created_by);`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};

//DAO to Duplicate a TRF
const duplicateTrf = async (values) => {
  const response = await sequelize.query(
    `INSERT INTO tracer_trf (
      trf_id, company_name, company_address, reference_courier_id, invoice_number, birla_fibre, 
      product_type_id, fabric_order_number, brand_name, sample_batch_no, garmenter, 
      finished_fabric_manufacturer, greige_fabric_manufacturer, spinner, claimed_composition, warp_weft, 
      fabric_gsm, courier_id, sample_no, is_rejected, is_shortlisted, remarks, is_deleted, 
      is_submitted, is_verified, company_key_id, created_date, created_by, modified_date, modified_by, 
      tested_date, test_reference_number, production_date, product_details, notify_users_email, tracer_region, 
      reference_no, tested_by, other_brandname, other_garmentname, other_ffmname, other_gfmname, other_spinnername, 
      shortlist_date, courier_date, is_reject_reason, reject_reason_text, reject_remark, not_verified_reason_text, 
      sanitized_brandame, claimed_composition1, claimed_composition2, claimed_composition3, claimed_composition4, 
      claimed_composition_text1, claimed_composition_text2, claimed_composition_text3, claimed_composition_text4, 
      other_claimed_composition_text1, other_claimed_composition_text2, other_claimed_composition_text3, 
      other_claimed_composition_text4, warp_weft_blend, warp_weft_width, warp_weft_c, yarn_type, 
      from_date, save_as_draft, is_save_as_draft_delete, save_as_draft_delete_date, product_classification, finish_fabric_quantity, comments,
      carpet_bottom_ground, warp_weft_bottom_ground, total_blend_composition_carpet_rugs
    )
    SELECT 
      (SELECT MAX(trf_id) FROM tracer_trf) + 1, company_name, company_address, reference_courier_id, 
      invoice_number, birla_fibre, product_type_id, fabric_order_number, brand_name, sample_batch_no, 
      garmenter, finished_fabric_manufacturer, greige_fabric_manufacturer, spinner, claimed_composition, warp_weft, 
      fabric_gsm, NULL, sample_no, 0, 0, remarks, 0, 
      0, 0, company_key_id, now(), created_by, NULL, NULL, 
      NULL, NULL, production_date, product_details, notify_users_email, tracer_region, 
      $referenceNo, NULL, other_brandname, other_garmentname, other_ffmname, other_gfmname, other_spinnername, 
      NULL, NULL, 0, NULL, NULL, NULL, 
      sanitized_brandame, claimed_composition1, claimed_composition2, claimed_composition3, claimed_composition4, 
      claimed_composition_text1, claimed_composition_text2, claimed_composition_text3, claimed_composition_text4, 
      other_claimed_composition_text1, other_claimed_composition_text2, other_claimed_composition_text3, 
      other_claimed_composition_text4, warp_weft_blend, warp_weft_width, warp_weft_c, yarn_type, 
      NULL, 1, 0, NULL, product_classification, finish_fabric_quantity, comments, carpet_bottom_ground, warp_weft_bottom_ground, total_blend_composition_carpet_rugs
    FROM tracer_trf
    WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};


// the below stores the TRF id which it was duplicated
const captureDuplicateTRF = async(values) =>{
  await sequelize.query(
    `INSERT INTO duplicate_trf (trf_id, d_trf_id,created_date)
    VALUES ($trf_id, $d_trf_id,NOW());`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
}
/*---------------------------DAO'S FOR UPDATE---------------------------*/

//DAO to UPDATE a TRF details
const editTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf SET 
      invoice_number = $invoice_number,
      birla_fibre = $birla_fibre,
      company_address = $company_address,
      product_type_id = $product_type_id,
      fabric_order_number = $fabric_order_number,
      brand_name = $brand_name,
      other_brandname = $other_brandname,
      sample_batch_no = $sample_batch_no,
      garmenter = $garmenter,
      other_garmentname = $other_garmentname,	
      finished_fabric_manufacturer = $finished_fabric_manufacturer,
      other_ffmname = $other_ffmname,
      greige_fabric_manufacturer = $greige_fabric_manufacturer,
      other_gfmname = $other_gfmname,
      spinner = $spinner,
      other_spinnername = $other_spinnername,
      claimed_composition = $claimed_composition,
      warp_weft = $warp_weft,
      warp_weft_blend = $warp_weft_blend,
      warp_weft_c= $warp_weft_c,        
      warp_weft_width = $warp_weft_width,
      fabric_gsm = $fabric_gsm,
      company_key_id = $company_key_id,
      tracer_region = $tracer_region,
      production_date = $production_date,
      notify_users_email = $notify_users_email,
      claimed_composition1 = $claimed_composition1,
      claimed_composition2 = $claimed_composition2,
      claimed_composition3 = $claimed_composition3,
      claimed_composition4 = $claimed_composition4,
      claimed_composition_text1 = $claimed_composition_text1,
      claimed_composition_text2 = $claimed_composition_text2,
      claimed_composition_text3 = $claimed_composition_text3,
      claimed_composition_text4 = $claimed_composition_text4,
      other_claimed_composition_text1 = $other_claimed_composition_text1,
      other_claimed_composition_text2 = $other_claimed_composition_text2,
      other_claimed_composition_text3 = $other_claimed_composition_text3,
      other_claimed_composition_text4 = $other_claimed_composition_text4,
      product_details = $product_details, -- Add Product Details in case of Select Prod_Type = Fiber Product
      yarn_type = $yarn_type,
      from_date = $from_date,
      save_as_draft = $save_as_draft,
      modified_date = now(),
      sanitized_brandame = $sanitized_brandame,
      is_submitted = 0,
      product_classification = $product_classification,
      comments = $comments,
      finish_fabric_quantity = $finish_fabric_quantity,
      carpet_bottom_ground = $carpet_bottom_ground,
      warp_weft_bottom_ground = $warp_weft_bottom_ground,
      total_blend_composition_carpet_rugs = $total_blend_composition_carpet_rugs
    WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO to UPDATE a TRF Document
const editTRFDocument = async (values) => {
  await sequelize.query(
    `UPDATE trf_image
    SET document_name = $document_name,
      document_file_name = $document_file_name,
      modified_by = $modified_by
    WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for Reject TRF (Done by Lab Team)
const rejectTracerTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf 
      SET is_reject_reason = 1,
      reject_reason_text = $reject_reason_text,
      reject_remark = $reject_remark,
      modified_date = now(),
      tested_date = now(),
      modified_by = $modified_by
    WHERE trf_id = $trf_id and is_deleted = 0;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for Shortlist TRF (Done by Marketing Team)
const shortlistTracerTRF = async (values) => {
  await sequelize.query(
    ` UPDATE tracer_trf 
    SET is_shortlisted = 1,
        shortlist_date = now(),
        modified_by = $modified_by
    WHERE trf_id = $trf_id and is_deleted = 0;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for UnShortlist TRF (Done by Marketing Team)
const unshortlistTracerTRF = async (values) => {
  await sequelize.query(
    ` UPDATE tracer_trf 
    SET is_shortlisted = 0,
        shortlist_date = null,
        modified_by = $modified_by
    WHERE trf_id = $trf_id and is_deleted = 0;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for Submitting TRF (Done by VCP)
const submitTracerTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf 
  SET is_submitted = 1,
      courier_id = $courier_id,
      modified_date = now(),
      modified_by = $modified_by
  WHERE trf_id=$trf_id and is_deleted = 0 and courier_id is null;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for udating the reference courier Id of TRF (Done by VCP)
const upadteReferenceCourierId = async (values) => {
  try {
    await sequelize.query(
      ` UPDATE tracer_trf 
    SET reference_courier_id = $reference_courier_id,
        other_courier_name = $other_courier_name,
        waybill_number = $waybill_number,
        courier_date = now(),
        modified_by = $modified_by
    WHERE trf_id = $trf_id and is_deleted = 0;`,
      {
        type: QueryTypes.UPDATE,
        bind: values,
      }
    );
    return true;
  } catch (err) {
    // console.log("err err is",err)
    return false;
  }
};

//DAO for Marking TRF as Not Verified (Done by Lab Team)
const notVerifyTracerTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf
	  SET is_rejected = 1,
        not_verified_reason_text = $not_verified_reason_text,
        test_reference_number = $test_reference_number,
        tested_by = $tested_by :: varchar,
        tested_date = now(),
        is_shortlisted = 1,
        shortlist_date = now(),
        modified_by = $modified_by :: integer
	  WHERE trf_id=$trf_id and company_key_id = $company_key_id;`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

//DAO for Marking TRF as Cancelled (Done by VCP itself)
const cancelTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf
	  SET is_cancelled_trf = 1,
        cancelled_trf_reason_text = $cancelled_trf_reason_text,
        cancelled_trf_date = now(),
        modified_by = $modified_by :: integer
	  WHERE trf_id=$trf_id and company_key_id = $company_key_id`,
    {
      type: QueryTypes.UPDATE,
      bind: values,
    }
  );
};

/*---------------------------DAO'S FOR DELETE---------------------------*/

//DAO to DELETE a TRF
const deleteTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf SET is_deleted = 1,modified_date = now(),modified_by = $modified_by WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.DELETE,
      bind: values,
    }
  );
};


//DAO to DELETE a TRF
const deleteSaveAsDraftTRF = async (values) => {
  await sequelize.query(
    `UPDATE tracer_trf SET is_save_as_draft_delete = 1, is_deleted = 1, modified_date = now(), save_as_draft_delete_date = now(), modified_by = $modified_by WHERE trf_id = $trf_id;`,
    {
      type: QueryTypes.DELETE,
      bind: values,
    }
  );
};


/*---------------------------DAO'S FOR PATCH-----------------------------*/



// DAO for verify TRF
const verifyTrf = async (values) => {
  const resp = await sequelize.query(`UPDATE tracer_trf 
  SET is_verified = 1,
    modified_date = now(),
          modified_by = $userId,
          sample_no = $sampleNo,
          reference_no = $referenceNo
  WHERE trf_id = $trfId and is_deleted = 0;`,
    {
      bind: values,
      type: QueryTypes.UPDATE
    })
  return resp;
}

////////////////////////////////////////////

const getCourierIdByTrfId = async (value) => {
  return await sequelize.query(`SELECT courier_id from tracer_trf where trf_id = $trfId and company_key_id = $companyKeyId;`,
    {
      bind: value,
      type: QueryTypes.SELECT
    }
  );
}
const updateVerifiedByTrfId = async (value) => {
  return await sequelize.query(`
      UPDATE tracer_trf
      SET is_verified =1 , 
      tested_by = $testedBy,
      tested_date = now()
      WHERE  trf_id = $trfId and company_key_id = $companyKeyId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    })
}
const getIsVerified = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) FROM tracer_trf where courier_id= $courierId and company_key_id = $companyKeyId and is_verified=1;`,
    {
      bind: value,
      type: QueryTypes.SELECT
    }
  );
}
const getIsShortlisted = async (value) => {
  return await sequelize.query(`SELECT COUNT(*) FROM tracer_trf where courier_id= $courierId and company_key_id = $companyKeyId and is_shortlisted=1;`,
    {
      bind: value,
      type: QueryTypes.SELECT
    }
  );
}
const getTracerRegion = async (value) => {
  return await sequelize.query(`SELECT tracer_region from tracer_trf where trf_id = $trfId;`,
    {
      bind: value,
      type: QueryTypes.SELECT
    }
  );
}
const getReferenceNO = async (value) => {
  return await sequelize.query(`  SELECT reference_no from tracer_trf where trf_id = $trfId and company_key_id = $companyKeyId`, {
    bind: value,
    type: QueryTypes.SELECT
  });
}
const updateTestReferenceNo = async (value) => {
  return await sequelize.query(`
                  UPDATE tracer_trf
                  SET test_reference_number = $testReferenceNo, 
                  tested_date = now()
                  WHERE trf_id=$trfId;`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}
const updateShortlistedStatus = async (value) => {
  return await sequelize.query(`UPDATE tracer_trf
      SET is_verified=1 , is_shortlisted = 1 , tested_by = $testedBy, tested_date = now(),shortlist_date = now()
      WHERE courier_id=$courierId AND company_key_id = $companyKeyId AND trf_id = $trfId AND shortlist_date is null
      AND trf_id > 0;`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}

// DAO TO ACKNOWLEDGE THE TRF - FUNCTIONALITY PARKED FOR NOW.
const acknowledgeTracerTRF = async (value) => {
  return await sequelize.query(`UPDATE tracer_trf
      SET is_acknowledged = 1,
          comments = $comments
      WHERE trf_id = $trfId`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}


// DAO to get the Birla Fibre List 
const getBirlaFibreList = async (value) =>{
  return await sequelize.query(`Select * from birla_fibre_list where is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (   $status :: varchar is null OR $status :: varchar = ''
            OR ($status :: varchar = 'Active' AND is_active = 1)
            OR ($status :: varchar = 'Inactive' AND is_active = 0)
            )
            ORDER BY birla_fibre_id DESC LIMIT $pageSize OFFSET $recordStartCount`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to get the count of Birla Fibre List 
const getRecordCountBirlaFibreList = async (value) =>{
  
  return await sequelize.query(`Select count(*) from birla_fibre_list where is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (   $status :: varchar is null OR $status :: varchar = ''
            OR ($status :: varchar = 'Active' AND is_active = 1)
            OR ($status :: varchar = 'Inactive' AND is_active = 0)
            )`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}


// DAO to download the Birla Fibre List 
const downloadBirlaFibreList = async (value) =>{
  return await sequelize.query(`Select ROW_NUMBER() OVER (ORDER BY birla_fibre_id DESC) AS birla_fibre_id, fibre_name, is_deleted,
  (case when is_active = 1 then 'Active'
  else 'Inactive' end) as is_active  
  from birla_fibre_list where is_deleted = 0
  AND (   $search :: varchar is null OR $search :: varchar = ''
  OR fibre_name ILIKE concat('%', $search :: varchar, '%')
  )
  AND (   $status :: varchar is null OR $status :: varchar = ''
  OR ($status :: varchar = 'Active' AND is_active = 1)
  OR ($status :: varchar = 'Inactive' AND is_active = 0)
  )
  ORDER BY birla_fibre_id ASC `,
{
  bind: value,
  type: QueryTypes.SELECT
});
}
// DAO to get download count Birla Fibre List 
const downloadRecordCountBirlaFibreList = async (value) =>{
  return await sequelize.query(`Select count(*) from birla_fibre_list where is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            ${(value?.status && value.status < 2 ) ? " AND is_active=$status" : ""} `,
{
  bind: value,
  type: QueryTypes.SELECT
});
}
// DAO to get the plant name 
const getPlantName = async (value) =>{
  return await sequelize.query(`Select * from plant_name where is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR plant_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (   $status :: varchar is null OR $status :: varchar = ''
            OR ($status :: varchar = 'Active' AND is_active = 1)
            OR ($status :: varchar = 'Inactive' AND is_active = 0)
            )
            ORDER BY created_date DESC LIMIT $pageSize OFFSET $recordStartCount`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to get the RECORD COUNT plant name 
const getRecordCountPlantName = async (value) =>{
  
  return await sequelize.query(`Select count(*) from plant_name where is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR plant_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (   $status :: varchar is null OR $status :: varchar = ''
            OR ($status :: varchar = 'Active' AND is_active = 1)
            OR ($status :: varchar = 'Inactive' AND is_active = 0)
            )`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to download the plant name 
const downloadPlantName = async (value) =>{
  
  return await sequelize.query(` Select ROW_NUMBER() OVER (ORDER BY created_date DESC) AS plant_id,plant_name ,
  (case when is_active = 1 then 'Active'
  else 'Inactive' end) as is_active 
  from plant_name 
  where is_deleted = 0
  AND (   $search :: varchar is null OR $search :: varchar = ''
  OR plant_name ILIKE concat('%', $search :: varchar, '%')
  )
  AND (   $status :: varchar is null OR $status :: varchar = ''
  OR ($status :: varchar = 'Active' AND is_active = 1)
  OR ($status :: varchar = 'Inactive' AND is_active = 0)
  )
  ORDER BY created_date DESC`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to get the download count of plant name  
const downloadRecordCountPlantNamet = async (value) =>{
  return await sequelize.query(`Select count(*) from plant_name where is_deleted = 0
  AND (   $search :: varchar is null OR $search :: varchar = ''
  OR plant_name ILIKE concat('%', $search :: varchar, '%')
  )
  AND (   $status :: varchar is null OR $status :: varchar = ''
  OR ($status :: varchar = 'Active' AND is_active = 1)
  OR ($status :: varchar = 'Inactive' AND is_active = 0)
  )
  ORDER BY plant_name DESC `,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to insert into plant name table
const addBirlaFibre = async (values) => {
  await sequelize.query(
    `INSERT INTO birla_fibre_list (birla_fibre_id, fibre_name,created_date,is_deleted)
    VALUES ((Select max(birla_fibre_id)from birla_fibre_list)+1, $birlaFibre,NOW(),0);`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};
// DAO to insert into plant name table
const addPlantName = async (values) => {
  await sequelize.query(
    `INSERT INTO plant_name (plant_name,created_date)
    VALUES ($plantName,NOW());`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};

// DAO TO MARK THE PLANT NAME as INACTIVE
const editPlantName = async (value) => {
  return await sequelize.query(`UPDATE plant_name
      SET is_active = 0,
          modified_date = NOW() WHERE plant_id = $plant_id`,
          {
            bind: value,
            type: QueryTypes.UPDATE
          });
      }

// TO revert the TRF Status
const revertTracerTRF = async (value) => {
  return await sequelize.query(`
                  UPDATE tracer_trf
                  SET is_verified=0 , tested_date = null, revert_reason=$revert_reason,previous_status=$previous_status,is_revert=1,is_rejected=0,is_reject_reason = 0,
      reject_reason_text = null,reject_remark = null,not_verified_reason_text = null,
        test_reference_number = null, revert_date = now()
                  WHERE trf_id=$trf_id;`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}


// DAO to get the Fibre plant name 
const getFibrePlantMapping = async (value) =>{
  return await sequelize.query(` Select fpm.id as fibre_plant_id, pn.plant_name,bf.fibre_name, fpm.plant_id , fpm.is_active, TO_CHAR(fpm.start_date, 'DD-MON-YYYY') as start_date, TO_CHAR(fpm.end_date, 'DD-MON-YYYY') as end_date , fpm.visible_to 
  , CASE 
  WHEN  fpm.start_date - NOW() > INTERVAL '0 day' AND fpm.is_active = 1 THEN 'Upcoming'
when fpm.is_active = 1 then 'Active'
  ELSE 'Inactive'
END AS is_active
  from fibre_plant_mapping fpm 
  join plant_name pn on pn.plant_id = fpm.plant_id
  join birla_fibre_list bf on bf.birla_fibre_id = fpm.birla_fibre_id
  where fpm.is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR pn.plant_name ILIKE concat('%', $search :: varchar, '%')
            OR bf.fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (
              $fromDate::date IS NULL
              OR (
                  fpm.start_date >= CAST($fromDate::date AS DATE)  
                  AND fpm.start_date < DATE_ADD(CAST($fromDate::date AS DATE), INTERVAL '1 DAY')
              ) 
          )
          AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND fpm.is_active = 1 AND fpm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND fpm.is_active = 0
            )
            OR (
              $status :: varchar = 'Upcoming' AND fpm.is_active = 1 AND fpm.start_date > NOW()
            )
          )          
            GROUP BY fpm.created_date , fpm.id ,pn.plant_name,bf.fibre_name ,fpm.plant_id ,fpm.is_active, fpm.start_date , fpm.end_date , fpm.visible_to ORDER BY fpm.created_date desc LIMIT $pageSize OFFSET $recordStartCount`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}
// DAO to get the COUNT of Fibre plant name 
const getRecordCountFibrePlantMapping = async (value) =>{
  
  return await sequelize.query(` Select count(*) from fibre_plant_mapping fpm 
  join plant_name pn on pn.plant_id = fpm.plant_id
  join birla_fibre_list bf on bf.birla_fibre_id = fpm.birla_fibre_id
  where fpm.is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR pn.plant_name ILIKE concat('%', $search :: varchar, '%')
            OR bf.fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (
              $fromDate::date IS NULL
              OR (
                  fpm.start_date >= CAST($fromDate::date AS DATE)  
                  AND fpm.start_date < DATE_ADD(CAST($fromDate::date AS DATE), INTERVAL '1 DAY')
              ) 
          )
          AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND fpm.is_active = 1 AND fpm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND fpm.is_active = 0
            )
            OR (
              $status :: varchar = 'Upcoming' AND fpm.is_active = 1 AND fpm.start_date > NOW()
            )
          )
          `,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

// DAO to get the Fibre plant name 
const getFibrePlantMappingDownload = async (value) =>{
  return await sequelize.query(` Select ROW_NUMBER() OVER (ORDER BY  fpm.created_date DESC) AS fibre_plant_id, pn.plant_name,bf.fibre_name, fpm.plant_id , TO_CHAR(fpm.start_date, 'DD-MON-YYYY') as start_date, TO_CHAR(fpm.end_date, 'DD-MON-YYYY') as end_date , fpm.visible_to 
  , CASE 
  WHEN  fpm.start_date - NOW() > INTERVAL '0 day' AND fpm.is_active = 1 THEN 'Upcoming'
when fpm.is_active = 1 then 'Active'
  ELSE 'Inactive'
END AS is_active
  from fibre_plant_mapping fpm 
  join plant_name pn on pn.plant_id = fpm.plant_id
  join birla_fibre_list bf on bf.birla_fibre_id = fpm.birla_fibre_id
  where fpm.is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR pn.plant_name ILIKE concat('%', $search :: varchar, '%')
            OR bf.fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (
              $fromDate::date IS NULL
              OR (
                  fpm.start_date >= CAST($fromDate::date AS DATE)  
                  AND fpm.start_date < DATE_ADD(CAST($fromDate::date AS DATE), INTERVAL '1 DAY')
              ) 
          )
          AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND fpm.is_active = 1 AND fpm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND fpm.is_active = 0
            )
            OR (
              $status :: varchar = 'Upcoming' AND fpm.is_active = 1 AND fpm.start_date > NOW()
            )
          )
          
            GROUP BY fpm.created_date , fpm.id ,pn.plant_name,bf.fibre_name ,fpm.plant_id ,fpm.is_active, fpm.start_date , fpm.end_date , fpm.visible_to ORDER BY fpm.created_date DESC`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}
// DAO to get the Birla Fibre List 
const getFibrePlantMappingRecordCountDownload = async (value) =>{
  return await sequelize.query(`Select count(*) from fibre_plant_mapping fpm 
  join plant_name pn on pn.plant_id = fpm.plant_id
  join birla_fibre_list bf on bf.birla_fibre_id = fpm.birla_fibre_id
  where fpm.is_deleted = 0
            AND (   $search :: varchar is null OR $search :: varchar = ''
            OR pn.plant_name ILIKE concat('%', $search :: varchar, '%')
            OR bf.fibre_name ILIKE concat('%', $search :: varchar, '%')
            )
            AND (
              $fromDate::date IS NULL
              OR (
                  fpm.start_date >= CAST($fromDate::date AS DATE)  
                  AND fpm.start_date < DATE_ADD(CAST($fromDate::date AS DATE), INTERVAL '1 DAY')
              ) 
          )
          AND (
            $status :: varchar IS NULL OR $status :: varchar = ''
            OR (
              $status :: varchar = 'Active' AND fpm.is_active = 1 AND fpm.start_date <= NOW()
            )
            OR (
              $status :: varchar = 'Inactive' AND fpm.is_active = 0
            )
            OR (
              $status :: varchar = 'Upcoming' AND fpm.is_active = 1 AND fpm.start_date > NOW()
            )
          )
          `,
{
  bind: value,
  type: QueryTypes.SELECT
});
}
// DAO to insert into fiber plant mapping name table
const addFibrePlantMapping = async (values) => {
  await sequelize.query(
    `INSERT INTO fibre_plant_mapping (plant_id,birla_fibre_id,start_date,visible_to,created_date)
    VALUES ($plantName,$birlaFibre,$startDate,$visibleTo,NOW());`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};
// DAO to to check if the mapping exists
const checkFibrePlantMappingExists = async (values) => {
 return await sequelize.query(
    `SELECT count(*) from fibre_plant_mapping where plant_id=$plantName and birla_fibre_id=$birlaFibre and visible_to = $visibleTo and is_active=1`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
};
// DAO TO MARK THE PLANT NAME as INACTIVE
const plantFibreStatus = async (value) => {
  return await sequelize.query(`UPDATE fibre_plant_mapping
      SET is_active = $status, end_date = NOW(),
          modified_date = NOW() WHERE id = $id`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}

// DAO TO MARK THE PLANT NAME as INACTIVE
const birlaFibreStatus = async (value) => {
  return await sequelize.query(`UPDATE birla_fibre_list
      SET is_active = $status,
          modified_date = NOW() WHERE birla_fibre_id = $birlaFibreId`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}

// DAO TO MARK THE PLANT NAME as INACTIVE
const plantNameStatus = async (value) => {
  return await sequelize.query(`UPDATE plant_name
      SET is_active = $status,
          modified_date = NOW() WHERE plant_id = $plantId`,
    {
      bind: value,
      type: QueryTypes.UPDATE
    });
}

// DAO to to check if the birla fibre exist before inserting into the table
const checkBirlaFibreName = async (value) => {
 const res=  await sequelize.query(`Select count(fibre_name) from  birla_fibre_list where fibre_name = $birlaFibre and is_deleted = 0`,
    {
      bind: value,
      type: QueryTypes.SELECT
    });
    console.log("res", res)
if(res[0].count>0){
  return true
}
    else{
      return false
    }
}
// DAO to to check if the Plant name exist before inserting into the table
const checkPlanteName = async (value) => {
  const res=  await sequelize.query(`Select count(plant_name) from  plant_name where plant_name = $plantName and is_deleted = 0`,
     {
       bind: value,
       type: QueryTypes.SELECT
     });
     console.log("res", res)
 if(res[0].count>0){
   return true
 }
     else{
       return false
     }
 }

 // DAO to get fibre plant mapping
 const getMapping = async (value) =>{
  return await sequelize.query(`Select fpm.birla_fibre_id,fpm.plant_id,p.plant_name,fpm.start_date,fpm.end_date from fibre_plant_mapping fpm
  join plant_name p on fpm.plant_id=p.plant_id
  where fpm.birla_fibre_id = $birlaFibreId and fpm.visible_to = $brandType and (fpm.start_date <= $createdDate OR fpm.start_date <= $modifiedDate) AND (fpm.is_active = 1 OR fpm.end_date >= $createdDate OR fpm.end_date >= $modifiedDate) 
  AND fpm.is_deleted = 0 ORDER BY fpm.start_date desc limit 1`,
{
  bind: value,
  type: QueryTypes.SELECT
});
}

//Check BirlaFire Active or not
const checkIsBirlaFibreActive = async (value) =>{
 // console.log('checking', value)
  const res = await sequelize.query(`select fibre_name from birla_fibre_list where birla_fibre_id = $birlaFibreId and is_active = 1 and is_deleted = 0`,
{
  bind: value,
  type: QueryTypes.SELECT
});

return res.length;
}

export default {
  checkExistsTrfDoc,
  checkExistTrf,
  getMarketingUsersEmail,
  checkTrfSubmitted,
  checkExistsBrandName,
  checkExistsOtherBrandName,
  checkExistsTRFCourierId,
  getSanitizedBrandName,
  getSanitizedOtherBrandName,
  getAllTracerTRF,
  getRecordCountAllTracerTRF,
  getTrfEmailData,
  getTracerTRFListForNonBrand,
  getTracerTRFCountForNonBrand,
  getTracerTRFRegion,
  getTRFReferenceNumber,
  createTRF,
  createTRFDocument,
  editTRF,
  editTRFDocument,
  rejectTracerTRF,
  shortlistTracerTRF,
  unshortlistTracerTRF,
  submitTracerTRF,
  upadteReferenceCourierId,
  notVerifyTracerTRF,
  deleteTRF,
  subscriberEmails,
  marketingEmails,
  rejectedLabEmails,
  labEmails,
  fetchTotalRecordCount,
  fetchTrfDocuments,
  getTrfByCourierId,
  getTrfByTracerId,
  verifyTrf,
  getTrfDetailsInTaggingTeam,
  getTrfCourier,
  uspGetDownloadTrfVcp,
  fetchRecordCountOfCourierIds,
  fetchRecordCountOfTrfinTagging,
  downloadTrf,
  fetchRecordCountOfDownloadTrf,
  fetchTotalRecordCountOfTrfInTagging,
  recordPagination,
  getCourierIdByTrfId,
  updateVerifiedByTrfId,
  getIsVerified,
  getIsShortlisted,
  getTracerRegion,
  getReferenceNO,
  updateTestReferenceNo,
  updateShortlistedStatus,
  downloadBrandTrf,
  getdocumentByTracerId,
  getLabUsersEmailForRejectCase,
  downloadBrandTrfCount,
  uspGetDownloadTrfVcpCount,
  getTracerTRFListForBrand,
  deleteSaveAsDraftTRF,
  duplicateTrf,
  acknowledgeTracerTRF,
  getPlantName,
  getRecordCountPlantName,
  addPlantName,
  editPlantName,
  getFibrePlantMapping,
  getRecordCountFibrePlantMapping,
  addFibrePlantMapping,
  plantFibreStatus,
  getFibrePlantMappingDownload,
  getBirlaFibreList,
  getRecordCountBirlaFibreList,
  addBirlaFibre,
  downloadBirlaFibreList,
  downloadRecordCountBirlaFibreList,
  downloadPlantName,
  downloadRecordCountPlantNamet,
  birlaFibreStatus,
  plantNameStatus,
  getFibrePlantMappingRecordCountDownload,
  checkBirlaFibreName,
  checkPlanteName,
  checkFibrePlantMappingExists,
  getMapping,
  revertTracerTRF,
  checkIsBirlaFibreActive,
  captureDuplicateTRF,
  cancelTRF,
  getApplicantEmailsForTRF
};
