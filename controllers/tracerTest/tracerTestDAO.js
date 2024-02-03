import { QueryTypes } from "sequelize";
import sequelize from "../../config/config.js";

/*---------------------------DAO'S FOR FETCH---------------------------*/

//DAO to check if the document alreday exixts for a particular trf_id
const checkExistsTrfDoc = async (values) => {
  const idCount = await sequelize.query(
    `SELECT COUNT(*) FROM trf_image WHERE trf_id = $trfId AND document_name = $documentName AND is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return idCount;
};

//DAO to check if the TRF exixts
const checkExistTrf = async (values) => {
  const idCount = await sequelize.query(
    `SELECT COUNT(*) FROM tracer_trf WHERE trf_id = $trfId AND is_deleted=0;`,
    {
      type: QueryTypes.SELECT,
      bind: values,
    }
  );
  return idCount;
};

//DAO to check if the Brand Name exists
const checkExistsBrandName = async (values) => {
  const exisitCount = await sequelize.query(`SELECT COUNT(*) FROM tracer_trf 
  WHERE brand_name LIKE CONCAT('%', $brandName :: varchar , '%') and brand_name not LIKE CONCAT('%', 'Others' , '%'); `,
  {
    type:QueryTypes.SELECT,
    bind:values
  })
  return exisitCount;
};

//DAO to check if the Other-Brand Name exists
const checkExistsOtherBrandName = async (values) => {
  const exisitCount = await sequelize.query(`SELECT COUNT(*) FROM tracer_trf 
  WHERE other_brandname LIKE CONCAT('%', otherBrandName :: varchar, '%') and other_brandname is not null; `,
  {
    type:QueryTypes.SELECT,
    bind:values
  })
  return exisitCount;
};

//DAO to get Sanitized Brand Name for a particular Brand Name
const getSanitizedBrandName =  async (values) => {
  const sanitizedBrandName = await sequelize.query(`SELECT sanitized_brandame from tracer_trf where brand_name LIKE CONCAT('%', $brandName :: varchar, '%') limit 1 `,
  {
    type:QueryTypes.SELECT,
    bind:values
  })
  return sanitizedBrandName;
};

//DAO to get Sanitized Brand Name for a Other-Brand Name
const getSanitizedOtherBrandName = async (values) => {
  const sanitizedOtherBrandName = await sequelize.query(`SELECT sanitized_brandame from tracer_trf where other_brandname LIKE CONCAT('%', $otherBrandName :: varchar , '%') limit 1`,
  {
    type:QueryTypes.SELECT,
    bind:values
  })
  return sanitizedOtherBrandName;
}

//DAO to get the emails of the subscribers

const subsciberEmails = async(values) => {
  const resp = await sequelize.query(` SELECT (case when notify_users_email is not null then notify_users_email 
    else email end) as email
    FROM users WHERE is_deleted=0 and is_active= 1 AND company_key_id IN 
    (SELECT company_key_id FROM tracer_trf WHERE trf_id IN ($id))
    UNION 
    SELECT notify_users_email as email FROM tracer_trf WHERE trf_id IN ($id)
    UNION 
    SELECT email as email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com') ;`,
    {
      type:QueryTypes.SELECT,
      bind:values
    })
    return resp;
}

//DAO to get the emails of the marketing

const marketingEmails = async(values) => {
  const resp = await sequelize.query(`SELECT email FROM users WHERE is_marketing_tracer=1 and is_active= 1 and email not in ('tracer@marketing.com')
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com')
  ;`,
  {
    type:QueryTypes.SELECT,
    bind:{}
  })
  return resp;
}

//

const rejecteLabEmails = async(values) => {
  const resp = await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
  else email end) as email
  FROM users WHERE is_deleted=0 and is_active= 1 AND company_key_id IN 
  (SELECT company_key_id FROM tracer_trf WHERE trf_id=$pTrfId)
  UNION 
  SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$pTrfId
  UNION 
  SELECT email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com')
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and is_deleted=0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com')
  ;`,
  {
    type: QueryTypes.SELECT,
    bind: values
  })
  return resp;
}

//
const labEmails = async(values) => {
  const resp = await sequelize.query(`SELECT (case when notify_users_email is not null then concat(email, ',', notify_users_email) 
  else email end) as email
  FROM users WHERE is_deleted=0 and is_active= 1 AND company_key_id IN 
  (SELECT company_key_id FROM tracer_trf WHERE trf_id=$pTrfId)
  UNION 
  SELECT notify_users_email as email FROM tracer_trf WHERE trf_id=$pTrfId
  UNION 
  SELECT email FROM users WHERE is_marketing_tracer=1 and is_deleted=0 and is_active= 1 and email not in ('tracer@marketing.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com')
  UNION 
  SELECT email FROM users WHERE is_marketing_lab=1 and is_deleted=0 and is_active= 1 and email not in ('labindia@marketing.com','labchina@marketing.com','vinaya.ghodake@adityabirla.com','shweta.tandyekkal@adityabirla.com','jiang.fang@adityabirla.com')
  ;`,
  {
    bind: values,
    type: QueryTypes.SELECT
  })
  return resp;
}

//
const createTempSellerTable = async() => {
  const resp = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE is_deleted=0;`,
    {
      bind:{},
      type:QueryTypes.SELECT
    })
    return resp;
}

//


//
const createTempTracerStatusTable = async() => {
  const resp = await sequelize.query(`SELECT 
    courier_id,
            trf_id,
    (CASE 
      WHEN (is_shortlisted = 1 AND is_verified = 0 AND is_rejected = 0 AND is_reject_reason = 0) THEN 1 
      WHEN (is_shortlisted = 1 AND is_verified = 1 AND is_rejected = 0 AND is_reject_reason = 0) THEN 2 
      WHEN (is_shortlisted = 1 AND is_verified = 0 AND is_rejected = 1 AND is_reject_reason = 0) THEN 3 
                WHEN (is_submitted = 1   AND is_shortlisted = 0 AND is_verified = 0 AND is_rejected = 0 AND is_reject_reason = 0) THEN 4 
      WHEN (is_submitted = 1 AND is_reject_reason = 1) THEN 5
    END) AS status
FROM tracer_trf
WHERE courier_id is not null
GROUP BY trf_id,courier_id`,
{
  bind:{},
  type:QueryTypes.SELECT
}) 
return resp;
}

//


//
const createTempTracerTable = async (values) => {
  console.log('Values is ', values);

  const resp = await sequelize.query(
    `
    SELECT 	  
      tracer_trf.trf_id,
      tracer_trf.courier_id,
      tracer_trf.company_name,
      tracer_trf.invoice_number,
      tracer_trf.birla_fibre,
      tracer_trf.reference_courier_id,
      MAX(tracer_trf.created_date) as created_date
    FROM tracer_trf 
    INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id 
    WHERE tracer_trf.company_key_id IN (SELECT company_key_id FROM t_sellercompanykeyids)
      AND (
        vwc.company_name LIKE CONCAT('%', :searchText, '%')
        OR tracer_trf.courier_id LIKE CONCAT('%', :searchText, '%')
        OR tracer_trf.reference_courier_id LIKE CONCAT('%', :searchText, '%')
      )
      AND (
        tracer_trf.created_date >= CAST(:fromDate AS DATE) AND tracer_trf.created_date < DATE_ADD(CAST(:toDate AS DATE), INTERVAL '1 DAY')
      )
      AND (
        CASE 
          WHEN :pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) THEN
            tracer_trf.tracer_region = (SELECT country FROM company WHERE company_id = :pCompanyId)
          ELSE
            tracer_trf.tracer_region IS NOT NULL
        END
      )
    GROUP BY tracer_trf.courier_id, tracer_trf.company_name, tracer_trf.trf_id, tracer_trf.reference_courier_id;
    `,
    {
      replacements: values,
      type: QueryTypes.SELECT,
    }
  );

  return resp;
};


//


// 
const createSecondTempTracerTable = async() => {
  const resp = await sequelize.query(` 
    SELECT  
   -- SELECT DISTINCT
		tts.courier_id,
		tt.company_name,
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
    -- ttf.modified_date,
    ttf.modified_by,
	-- ttf.shortlist_date,
    -- ttf.tested_date,
    ttf.tested_by,
    ttf.test_reference_number,
   -- ttf.production_date,
    ttf.notify_users_email,
    ttf.tracer_region,
    ttf.reference_courier_id,
    tts.status,
    pt.product_type_name,
    ttf.is_reject_reason,
    ttf.reject_reason_text,
    ttf.reject_remark,
   cc.country,
   	ttf.warp_weft_blend,
   ttf.warp_weft_c,
   ttf.warp_weft_width,
   ttf.product_details,
 ttf.yarn_type, -- Shivani
    ttf.sanitized_brandame,
    ttf.created_date as created_date,
	ttf.shortlist_date as shortlist_date,
    ttf.tested_date as tested_date,
    ttf.modified_date as modified_date,
	ttf.production_date as production_date,
	
		(CASE
             WHEN status = 1 THEN 'Under Testing'
             WHEN status = 2 THEN 'Verified'
			 WHEN status = 3 THEN 'Not Verified'
		     WHEN status = 4 THEN 'Submitted'
             WHEN status = 5 THEN 'Rejected'
		END) as common_status
      --  tt.created_date
    FROM tracer_temp tt -- ,tracer_temp_status tts , tracer_trf ttf
	--  WHERE tts.trf_id=tt.trf_id AND tt.trf_id=ttf.trf_id
    Inner Join tracer_temp_status tts
    on tt.courier_id=tts.courier_id AND
       tt.trf_id=tts.trf_id
	Inner join tracer_trf ttf
    on tts.trf_id=ttf.trf_id AND
       tts.courier_id=ttf.courier_id 
	join product_type pt ON pt.product_type_id= ttf.product_type_id 
    join company cc ON cc.company_id= ttf.company_key_id
	-- GROUP BY tt.created_date,tts.courier_id
	 ORDER BY trf_id desc ; -- limit record_start_count,record_end_count;
`,
  {
    bind:{},
    type:QueryTypes.SELECT
  })
  return resp;
}

//

//
const fetchTotalRecordCount = async(values) => {
 const resp = await sequelize.query(`(
    SELECT COUNT(trf_id)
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
                OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
                OR tracer_trf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')    
                OR tracer_trf.invoice_number LIKE CONCAT('%', $searchText::varchar, '%')   
            )
            AND (
                $fromDate::date IS NULL
                OR (
                    tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
                    AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                )                
            )
)`,{
  bind: values,
  type:QueryTypes.SELECT
})
return resp.count;
}

//
const fetchAllRecordsFromSecondTempTracerTable = async() => {
  const resp = await sequelize.query(`SELECT * FROM tracer_temp_2`,
  {
    bind:{},
    type:QueryTypes.RAW
  })
  return resp[0];
}

//
const fetchTrfDocuments = async(values) => {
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
  td.trf_id = $trfId
  AND td.is_deleted = 0;`,
  {
    bind:values,
    type:QueryTypes.SELECT
  })
  return resp;
}

//
const getTrfByCourierId = async(values) => {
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
  product_type.product_type_name
FROM tracer_trf,product_type , company
      WHERE  courier_id = $courierId AND 
      company.company_id = tracer_trf.company_key_id
      AND tracer_trf.product_type_id = product_type.product_type_id
      AND tracer_trf.is_deleted=0;`,
  {
    bind:values,
    type:QueryTypes.UPDATE
  })
  return resp;
}

//get trf by tracer id
const getTrfByTracerId = async(values) => {
  const resp = await sequelize.query(`SELECT  tracer_trf.trf_id,
  tracer_trf.company_name, 
  tracer_trf.company_address,
  tracer_trf.invoice_number,
  tracer_trf.birla_fibre,
   pt.product_type_name,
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
  tracer_trf.warp_weft,
  tracer_trf.fabric_gsm,
  tracer_trf.courier_id,
  tracer_trf.invoice_number,
  tracer_trf.is_verified,
  tracer_trf.is_shortlisted,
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
  tracer_trf.tracer_region, 
  tracer_trf.production_date, 
  tracer_trf.notify_users_email,
  tracer_trf.invoice_number,
  tracer_trf.tested_by,
  tracer_trf.warp_weft_blend,
  tracer_trf.warp_weft_c, 
  tracer_trf.warp_weft_width,
  tracer_trf.product_details,
  tracer_trf.yarn_type, -- Shivani
  tracer_trf.from_date, -- Shivani
  crm.company_role_id
FROM tracer_trf
inner join company_roles_mapping crm ON crm.company_key_id=tracer_trf.company_key_id
left join product_type pt ON pt.product_type_id= tracer_trf.product_type_id 
WHERE tracer_trf.trf_id = $trfId and tracer_trf.is_deleted=0;`,{
  bind:values,
  type:QueryTypes.SELECT
})

return resp;
}

// DAO for Download TRF in Tagging Team
const getTrfDetailsInTaggingTeam = async(values) => {
  const resp = await sequelize.query(`SELECT  
        ttf.courier_id,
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
            WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 1 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Verified'
            WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0) THEN 'Not Verified'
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
            OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
            OR ttf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')
            OR ttf.reference_courier_id LIKE CONCAT('%', $searchText::varchar, '%')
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
    ORDER BY ttf.trf_id DESC;

`,{
  bind:values,
  type:QueryTypes.SELECT
})
return resp;
}

//Get TRF courier
const getTrfCourier = async(values) => {
  const resp = await sequelize.query(`SELECT 
  tracer_trf.courier_id,
  tracer_trf.company_name,
      (CASE 
                  WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0) THEN 'Shortlisted'
                  WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 1 AND tracer_trf.is_rejected = 0) THEN 'Verified'
                  WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 1) THEN 'Not Verified'
                  ELSE 'Not Shortlisted'
              END) AS common_status,
              (tracer_trf.created_date) as created_date
      FROM tracer_trf 
INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id    
  WHERE   tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) 
  AND (  $searchText::varchar is null 
              OR vwc.company_name like concat('%', $searchText::varchar, '%')
              OR courier_id like concat('%', $searchText::varchar, '%')  
            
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
  ORDER BY tracer_trf.created_date DESC -- limit 10;`,{
    bind:values,
    type:QueryTypes.SELECT
  })
  return resp;
}

const fetchRecordCountOfCourierIds = async(values) => {
  const resp = await sequelize.query(`SELECT COUNT(*)
      FROM tracer_trf 
INNER JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id    
  WHERE   tracer_trf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted=0) 
  AND (  $searchText::varchar is null 
              OR vwc.company_name like concat('%', $searchText::varchar, '%')
              OR courier_id like concat('%', $searchText::varchar, '%')  
            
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

// Fetch Total Records of Trf in Tagging Team
const fetchRecordCountOfTrfinTagging = async() => {
  const resp = await sequelize.query(` SELECT
  COUNT(*) OVER
  ttf.courier_id,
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
    WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 1 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Verified'
    WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0) THEN 'Not Verified'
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
    OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
    OR ttf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')
    OR ttf.reference_courier_id LIKE CONCAT('%', $searchText::varchar, '%')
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
ORDER BY ttf.trf_id DESC;`,{
    bind:values,
    type:QueryTypes.SELECT
  })
  return resp;
}



// VCP
const uspGetDownloadTrfVcp = async(values) => {
  console.log('values inside dao is', values)
  const resp = await sequelize.query(`SELECT 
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
        tracer_trf.company_key_id,
        to_char(tracer_trf.created_date, 'dd-mm-YYYY') as created_date,
      	to_char(tracer_trf.shortlist_date, 'dd-mm-YYYY') as shortlist_date,
        to_char(tracer_trf.tested_date, 'dd-mm-YYYY') as tested_date,
        to_char(tracer_trf.modified_date, 'dd-mm-YYYY') as modified_date,
        to_char(tracer_trf.production_date, 'dd-mm-YYYY') as production_date,
        to_char(tracer_trf.from_date, 'dd-mm-YYYY') as from_date,
        pt.product_type_name,
        tracer_trf.warp_weft_blend,
        tracer_trf.warp_weft_c,
        tracer_trf.warp_weft_width,
        tracer_trf.product_details,
        tracer_trf.yarn_type,
         (CASE 
            WHEN (tracer_trf.is_submitted = 1 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Submitted'
            WHEN (tracer_trf.is_submitted = 0 AND tracer_trf.is_shortlisted = 0 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Pending'
            WHEN (tracer_trf.is_shortlisted = 1 AND tracer_trf.is_verified = 0 AND tracer_trf.is_rejected = 0 AND tracer_trf.is_reject_reason = 0) THEN 'Under Testing'
            WHEN (tracer_trf.is_verified = 1 AND tracer_trf.is_reject_reason = 0) THEN 'Verified'
            WHEN (tracer_trf.is_rejected = 1 AND tracer_trf.is_reject_reason = 0) THEN 'Not Verified'
            WHEN (tracer_trf.is_submitted = 1 AND  tracer_trf.is_reject_reason = 1) THEN 'Rejected'
        END) as status
    FROM tracer_trf
    LEFT JOIN vw_companies vwc ON vwc.company_key_id = tracer_trf.company_key_id
    LEFT JOIN vw_companies vwc1 ON vwc1.company_key_id = tracer_trf.company_key_id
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
                OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
                OR tracer_trf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')    
                OR tracer_trf.invoice_number LIKE CONCAT('%', $searchText::varchar, '%')   
            )
            AND (
                $fromDate::date IS NULL
                OR (
                    tracer_trf.created_date >= CAST($fromDate::date AS DATE)  
                    AND tracer_trf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
                )                
            )
    ORDER BY tracer_trf.trf_id DESC`,{
      bind:values,
      type:QueryTypes.SELECT
    })
    return resp;
}

// DAO for Download TRF
const downloadTrf = async(values) => {
  const resp = await sequelize.query(`SELECT
  ttf.courier_id,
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
  cc.country,
  ttf.warp_weft_blend,
  ttf.warp_weft_c,
  ttf.warp_weft_width,
  ttf.product_details,
  ttf.yarn_type,
  ttf.created_date,
  ttf.shortlist_date,
  ttf.tested_date,
  ttf.modified_date,
  ttf.production_date,
  CASE
      WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Under Testing'
      WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 1 AND ttf.is_rejected = 0 AND ttf.is_reject_reason = 0) THEN 'Verified'
      WHEN (ttf.is_shortlisted = 1 AND ttf.is_verified = 0 AND ttf.is_rejected = 1 AND ttf.is_reject_reason = 0) THEN 'Not Verified'
      WHEN (ttf.is_submitted = 1 AND ttf.is_reject_reason = 1) THEN 'Rejected'
  END AS common_status
FROM tracer_trf ttf
INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
WHERE
  ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
  AND ($searchText::varchar IS NULL OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%'))
  AND (
      $fromDate::date IS NULL
      OR ttf.created_date >= CAST($fromDate::date AS DATE)  
      AND ttf.created_date < DATE_ADD(CAST($toDate::date AS DATE), INTERVAL '1 DAY')
  )
  AND (
      $pUserId IN (SELECT user_id FROM users WHERE is_marketing_lab = 1) AND
      ttf.tracer_region = (SELECT country FROM company WHERE company_id = $pCompanyId)
      OR ttf.tracer_region IS NOT NULL
  )
ORDER BY ttf.trf_id DESC;`,{
  bind:values,
  type:QueryTypes.SELECT
})
return resp;
}

// DAO to get the count of the total Download TRFs
const fetchRecordCountOfDownloadTrf = async(values) => {
  const count = await sequelize.query(`SELECT COUNT(*) 
  FROM tracer_trf ttf
  INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
  WHERE ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
  AND (
      $searchText::varchar IS NULL
      OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
      OR ttf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')
      OR ttf.reference_courier_id LIKE CONCAT('%', $searchText::varchar, '%')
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
              ttf.tracer_region = (SELECT country FROM company WHERE company_id=$pCompanyId)
          ELSE ttf.tracer_region IS NOT NULL
      END
  )
  AND ttf.is_deleted = 0`,{
    bind:values,
    type:QueryTypes.SELECT
  })
  return count;
}

// DAO to get the count of the total records of the TRF in Tagging
const fetchTotalRecordCountOfTrfInTagging = async(values) => {
  const resp = await sequelize.query(`
        SELECT COUNT(*)
        FROM tracer_trf ttf
        INNER JOIN vw_companies vwc ON vwc.company_key_id = ttf.company_key_id
        LEFT JOIN product_type pt ON pt.product_type_id = ttf.product_type_id
        LEFT JOIN company cc ON cc.company_id = ttf.company_key_id
        WHERE ttf.company_key_id IN (SELECT company_key_id FROM vw_companies WHERE is_deleted = 0)
            AND (
                $searchText::varchar IS NULL 
                OR vwc.company_name LIKE CONCAT('%', $searchText::varchar, '%')
                OR ttf.courier_id LIKE CONCAT('%', $searchText::varchar, '%')
                OR ttf.reference_courier_id LIKE CONCAT('%', $searchText::varchar, '%')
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
    `, {
        bind: values,
        type: QueryTypes.SELECT
    });
    return resp;
}


/*---------------------------DAO'S FOR CREATE---------------------------*/

//DAO to INSERT an new trf document
const createTRFDocument = async (values) => {
  await sequelize.query(
    `INSERT INTO trf_image (trf_document_id,trf_id,document_name, document_file_name, created_by)
    VALUES ((SELECT MAX(trf_document_id) from trf_image)+1,$trfId,$documentName,$documentFileName,$userId);`,
    {
      type: QueryTypes.INSERT,
      bind: values,
    }
  );
};
/*---------------------------DAO'S FOR UDATE---------------------------*/

//DAO to UPDATE a TRF details
const editTRF = async (values) => {

  await sequelize.query(
    `UPDATE tracer_trf SET 
      invoice_number = $invoiceNumber,
      birla_fibre = $birlaFibre,
      company_address = $companyAddress,
      product_type_id = $productTypeId,
      fabric_order_number = $fabricOrderNumber,
      brand_name = $brandName,
      other_brandname = $otherBrandName,
      sample_batch_no = $sampleBatchNumber,
      garmenter = $garmenterName,
      other_garmentname = $otherGarmenter,	
      finished_fabric_manufacturer = $finishedFabricManufacturer,
      other_ffmname = $otherFinishedFabricManufacturer,
      greige_fabric_manufacturer = $greigeFabricManufacturer,
      other_gfmname = $otherGreigeFabricManufacturer,
      spinner = $spinnerName,
      other_spinnername = $otherSpinner,
      claimed_composition = $claimedComposition,
      warp_weft = $warpWeft,
      warp_weft_blend = $warpWeftBlend,
      warp_weft_c= $warpWeftConstruction,        
      warp_weft_width = $warpWeftWidth,
      fabric_gsm = $fabricGsm,
      company_key_id = $companyKeyId,
      tracer_region = $tracerRegion,
      production_date = $productionDate,
      notify_users_email = $notifyUsersEmail,
      claimed_composition1 = $claimedcomposition1,
      claimed_composition2 = $claimedcomposition2,
      claimed_composition3 = $claimedcomposition3,
      claimed_composition4 = $claimedcomposition4,
      claimed_composition_text1 = $claimedCompositionText1,
      claimed_composition_text2 = $claimedCompositionText2,
      claimed_composition_text3 = $claimedCompositionText3,
      claimed_composition_text4 = $claimedCompositionText4,
      other_claimed_composition_text1 = $otherClaimedCompositionText1,
      other_claimed_composition_text2 = $otherClaimedCompositionText2,
      other_claimed_composition_text3 = $otherClaimedCompositionText3,
      other_claimed_composition_text4 = $otherClaimedCompositionText4,
      product_details = $productDetails, -- Add Product Details in case of Select Prod_Type = Fiber Product
      yarn_type = $yarnType,
      from_date = $fromDate,
      sanitized_brandame = $sanitizedBrandName
    WHERE trf_id = $trfId;`,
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
    SET document_name = $documentName,
      document_file_name = $documentFileName,
      modified_by = $userId
    WHERE trf_id = $trfId;`,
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
    `UPDATE tracer_trf SET is_deleted = 1,modified_date = now(),modified_by = $userId WHERE trf_id = $trfId;`,
    {
      type: QueryTypes.DELETE,
      bind: values,
    }
  );
};


/*---------------------------DAO'S FOR PATCH-----------------------------*/
const updateReportNumber = async(values) => {
  console.log('Values inside DAO is ', values)
  // Needs to check with anil sir, test_report_number column doesnot exist in the table tracer_trf
  const resp = await sequelize.query(`
	UPDATE tracer_trf
		SET test_report_number = $testReportNumber
		WHERE trf_id = $trfId;`,
    {
      bind:values,
      type:QueryTypes.UPDATE
    })
    return resp;
}

// DAO for verify TRF
const verifyTrf = async(values) => {
  const resp = await sequelize.query(`UPDATE tracer_trf 
  SET is_verified = 1,
    modified_date = now(),
          modified_by = $userId,
          sample_no = $sampleNo,
          reference_no = $referenceNo
  WHERE trf_id = $trfId and is_deleted = 0;`,
  {
    bind:values,
    type:QueryTypes.UPDATE
  })
  return resp;
}

// DAo to update the Tracer certificate name in the tagging table
const updateTracerCertificateName = async(values) => {
  const resp = await sequelize.query(`UPDATE tagging_request 
  SET tracer_certifcate_name = $tracerCertificateName
  WHERE tag_id= $tagId`,{
    bind:values,
    type: QueryTypes.UPDATE
  })
  return resp;
}

export default {
  checkExistsTrfDoc,
  checkExistTrf,
  checkExistsBrandName,
  checkExistsOtherBrandName,
  getSanitizedBrandName,
  getSanitizedOtherBrandName,
  createTRFDocument,
  editTRF,
  editTRFDocument,
  deleteTRF,
  subsciberEmails,
  marketingEmails,
  rejecteLabEmails,
  labEmails,
  createTempSellerTable,
  createTempTracerStatusTable,
  createTempTracerTable,
  createSecondTempTracerTable,
  fetchTotalRecordCount,
  fetchAllRecordsFromSecondTempTracerTable,
  fetchTrfDocuments,
  updateReportNumber,
  getTrfByCourierId,
  getTrfByTracerId,
  verifyTrf,
  updateTracerCertificateName,
  getTrfDetailsInTaggingTeam,
  getTrfCourier,
  uspGetDownloadTrfVcp,
  fetchRecordCountOfCourierIds,
  fetchRecordCountOfTrfinTagging,
  downloadTrf,
  fetchRecordCountOfDownloadTrf,
  fetchTotalRecordCountOfTrfInTagging
};
