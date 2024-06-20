import { QueryTypes } from "sequelize";
import sequelize from "../../config/config.js";

const getRequestTagsEmailUsers = async(value) => {
    await sequelize.query(`SELECT (case when notify_users_email is not null then notify_users_email 
        else email end) as email
        FROM users WHERE is_deleted=0 and is_active= 1 AND company_key_id IN 
        (SELECT order_company_key_id FROM tagging_request WHERE order_id=$orderId)
        UNION 
        SELECT email as email FROM tagging_request WHERE order_id=$orderId
        UNION 
        SELECT notify_users_email as email FROM users WHERE is_tagging_team=1 and is_deleted=0 and is_active= 1;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

const getDispatchTagsEmailUsers = async(value) => {
    await sequelize.query(`SELECT (case when notify_users_email is not null then notify_users_email 
        else email end) as email
        FROM users WHERE is_deleted=0 and is_active= 1
        AND company_key_id IN 
        (SELECT order_company_key_id FROM tagging_request WHERE tag_id=p_tag_id)
        UNION 
        SELECT email as email FROM tagging_request WHERE tag_id=p_tag_id
        UNION 
        SELECT notify_users_email as email FROM users WHERE is_tagging_team=1 and is_deleted=0 and is_active= 1;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

const acknowledgeTagRequest = async(value) => {
    await sequelize.query(`UPDATE tagging_dispatch_info
    SET is_acknowledge = 1,
    is_receive = 1,
    receive_date = now()
    WHERE tagging_dispatch_info.dispatch_id= $dispatch_id;`,
    {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const shortCloseTagRequest = async(value) => {
    await sequelize.query(` UPDATE tagging_request 
    SET is_short_closed = 1, 
    short_closed_date = now(),
    short_closed_reason = $reason 
    WHERE tagging_request.tag_id= $tag_id;`,
    {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const saveTagImage = async(value) => {
    await sequelize.query(`UPDATE tagging_request 
    SET liva_id = $liva_id,
    is_approved = 1
    WHERE tag_id= $tag_id;`,
    {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const declineTagRequest = async(value) => {
    await sequelize.query(`UPDATE tagging_request 
    SET is_cancelled = 1, 
    cancellation_date = now(),
    cancellation_reason = $reason 
    WHERE tagging_request.tag_id= $tag_id;`,
    {
        bind: value,
        type: QueryTypes.UPDATE
    })
}

const getTagDispatchDetails = async(value) => {
    return await sequelize.query(`SELECT * FROM tagging_dispatch_info
    WHERE tag_id = $tag_id AND is_deleted != 1;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

// Returns the tag count for Tagging team
const getTotalTags = async(value) => {
    const totalrecords = await sequelize.query(`SELECT count(*) FROM tagging_request
    LEFT JOIN orders on orders.order_id = tagging_request.order_id
    INNER JOIN company on tagging_request.order_company_key_id = company.company_id
    LEFT JOIN tagging_dispatch_info on tagging_dispatch_info.tag_id = tagging_request.tag_id
    WHERE 
    tagging_request.is_deleted = 0 
    AND (	$searchText :: varchar = '' 
    OR orders.order_number like concat('%', $searchText, '%')                
)
AND (
    $fromDate :: varchar = '' OR $toDate :: varchar = '' 
    OR (
            tagging_request.created_date >= CAST($fromDate AS DATE)  
            AND tagging_request.created_date < DATE_ADD(CAST($toDate AS DATE), INTERVAL '1 DAY')
        )				
 )`,
{
    bind: value,
    type: QueryTypes.SELECT
})
    return totalrecords[0].count;
}

const getTags = async(value) => {
    // Need to check dateFilter, doesn't seems to be working here.
    return await sequelize.query(`SELECT tagging_request.tag_id,
    tagging_request.order_id,
    tagging_request.order_company_key_id,
    tagging_request.brand_company_key_id,
    tagging_request.asset_id,
    tagging_request.liva_id,
    tagging_request.label,
    tagging_request.style_no,
    tagging_request.color,
    tagging_request.remarks,
    tagging_request.fibre,
    tagging_request.garment_type,
    tagging_request.gst,
    tagging_request.address,
    tagging_request.pincode,
    tagging_request.contact_no,
    tagging_request.contact_name,
    tagging_request.quantity_requested,
    tagging_request.tracer_certifcate_name,
    tagging_request.fpt_gpt_report_name,
    tagging_request.is_approved,
    tagging_request.is_deleted,
    tagging_request.is_dispatched,
    -- tagging_request.is_acknowledged,
    tagging_dispatch_info.is_acknowledge,
    tagging_request.is_received,
    tagging_dispatch_info.is_receive,
    tagging_request.is_cancelled,
    tagging_request.is_short_closed,
    tagging_request.cancellation_reason,
    tagging_request.cancellation_date,
    tagging_request.short_closed_reason,
    tagging_request.short_closed_date,
    tagging_request.created_date,
    tagging_request.created_by,
    tagging_request.modified_date,
    tagging_request.modified_by,
     -- tagging_request.received_date,
     tagging_dispatch_info.receive_date,
    orders.order_number,
    company.company_name,
     tagging_dispatch_info.dispatch_date,
(SELECT sum(tagging_dispatch_info.quantity_dispatched) from tagging_dispatch_info where tagging_dispatch_info.tag_id = tagging_request.tag_id) 
AS total_dispatched  ,
 tagging_dispatch_info.quantity_dispatched
FROM tagging_request
LEFT JOIN orders on orders.order_id = tagging_request.order_id
INNER JOIN company on tagging_request.order_company_key_id = company.company_id
LEFT JOIN tagging_dispatch_info on tagging_dispatch_info.tag_id = tagging_request.tag_id

WHERE 
tagging_request.is_deleted = 0
AND (	$searchText :: varchar = '' 
        OR orders.order_number ILIKE concat($searchText, '%')                
    )
 AND (
    	$fromDate :: varchar = '' OR $toDate :: varchar = '' 
        OR (
        		tagging_request.created_date >= CAST($fromDate AS DATE)  
        		AND tagging_request.created_date < DATE_ADD(CAST($toDate AS DATE), INTERVAL '1 DAY')
        	)				
     )
ORDER BY tagging_request.tag_id DESC 
LIMIT $pageSize OFFSET $recordStartCount;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

const getTagsDownload = async(value) => {
    // Need to check dateFilter, doesn't seems to be working here.
    return await sequelize.query(`SELECT style_no,
    company.company_name,tagging_liva_images.document_name,
    (CASE 
		WHEN (is_cancelled = 1) THEN 'Cancelled'
		WHEN ( tagging_dispatch_info.is_acknowledge = 1 and tagging_request.is_short_closed = 1) THEN 'Short Closed Acknowledged'
        WHEN (tagging_dispatch_info.is_acknowledge = 1) THEN 'Acknowledged'
		WHEN (is_short_closed = 1) THEN 'Short Closed'
       
       WHEN ((SELECT sum(tagging_dispatch_info.quantity_dispatched) from tagging_dispatch_info where tagging_dispatch_info.tag_id = tagging_request.tag_id) 
        < quantity_requested and tagging_dispatch_info.is_acknowledge <> 1) THEN 'Partially Dispatched'
		WHEN (is_dispatched = 1) THEN 'Dispatched'
		ELSE 'Not Dispatched'
	END) AS status ,
    fibre,label,garment_type,color,remarks,quantity_requested,
    tagging_dispatch_info. quantity_dispatched,tagging_dispatch_info.courier_service,tagging_dispatch_info.d_contact_name,tagging_dispatch_info.d_contact_no,tagging_dispatch_info.dispatch_date,
        tagging_request.contact_name,
        tagging_request.contact_no,
        tagging_dispatch_info.receive_date,
        address,users.email, tagging_request.tag_id
    FROM 
    tagging_request
    LEFT JOIN company on tagging_request.order_company_key_id = company.company_id
    LEFT JOIN tagging_dispatch_info on tagging_request.tag_id = tagging_dispatch_info.tag_id
    LEFT JOIN tagging_liva_images on tagging_request.liva_id = tagging_liva_images.liva_id
    LEFT JOIN users on tagging_request.created_by = users.user_id 
    WHERE tagging_request.is_deleted = 0 
AND (	$searchText :: varchar = '' 
        OR style_no like concat('%', $searchText, '%')                
    )
 AND (
    	$fromDate :: varchar = '' OR $toDate :: varchar = '' 
        OR (
        		tagging_request.created_date >= CAST($fromDate AS DATE)  
        		AND tagging_request.created_date < DATE_ADD(CAST($toDate AS DATE), INTERVAL '1 DAY')
        	)				
     )
ORDER BY tagging_request.tag_id DESC 
LIMIT $pageSize OFFSET $recordStartCount;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

const getTagsByCompany = async(value) => {
    // Need to check dateFilter, doesn't seems to be working here.
    return await sequelize.query(`SELECT tagging_request.tag_id,
    tagging_request.order_id,
    tagging_request.order_company_key_id,
    tagging_request.brand_company_key_id,
    tagging_request.asset_id,
    tagging_request.liva_id,
    tagging_request.label,
    tagging_request.style_no,
    tagging_request.color,
    tagging_request.remarks,
    tagging_request.fibre,
    tagging_request.garment_type,
    tagging_request.gst,
    tagging_request.address,
    tagging_request.pincode,
    tagging_request.contact_no,
    tagging_request.contact_name,
    tagging_request.quantity_requested,
    tagging_request.tracer_certifcate_name,
    tagging_request.fpt_gpt_report_name,
    tagging_request.is_approved,
    tagging_request.is_deleted,
    tagging_request.is_dispatched,
    -- tagging_request.is_acknowledged,
    tagging_dispatch_info.is_acknowledge,
    tagging_request.is_received,
    tagging_dispatch_info.is_receive,
    tagging_request.is_cancelled,
    tagging_request.is_short_closed,
    tagging_request.cancellation_reason,
    tagging_request.cancellation_date,
    tagging_request.short_closed_reason,
    tagging_request.short_closed_date,
    tagging_request.created_date,
    tagging_request.created_by,
    tagging_request.modified_date,
    tagging_request.modified_by,
     -- tagging_request.received_date,
     tagging_dispatch_info.receive_date,
    orders.order_number,
    company.company_name,
     tagging_dispatch_info.dispatch_id,
     tagging_dispatch_info.dispatch_date,
(SELECT sum(tagging_dispatch_info.quantity_dispatched) from tagging_dispatch_info where tagging_dispatch_info.tag_id = tagging_request.tag_id) 
AS total_dispatched  ,
 tagging_dispatch_info.quantity_dispatched
FROM tagging_request
LEFT JOIN orders on orders.order_id = tagging_request.order_id
INNER JOIN company on tagging_request.order_company_key_id = company.company_id
LEFT JOIN tagging_dispatch_info on tagging_dispatch_info.tag_id = tagging_request.tag_id

WHERE 
tagging_request.is_deleted = 0
AND (	$searchText :: varchar = '' 
        OR orders.order_number ILIKE concat( $searchText, '%')                
    )
 AND (
    	$fromDate :: varchar = '' OR $toDate :: varchar = '' 
        OR (
        		tagging_request.created_date >= CAST($fromDate AS DATE)  
        		AND tagging_request.created_date < DATE_ADD(CAST($toDate AS DATE), INTERVAL '1 DAY')
        	)				
     )
     AND tagging_request.created_by = ANY($userIdList::int[])
ORDER BY tagging_request.tag_id DESC 
LIMIT $pageSize OFFSET $recordStartCount;`,
    {
        bind: value,
        type: QueryTypes.SELECT
    })
}

// Returns the tag count for Brand and Garment
const getTotalTagsByCompany = async(value) => {
    return await sequelize.query(`SELECT count(*)
FROM tagging_request
LEFT JOIN orders on orders.order_id = tagging_request.order_id
INNER JOIN company on tagging_request.order_company_key_id = company.company_id
LEFT JOIN tagging_dispatch_info on tagging_dispatch_info.tag_id = tagging_request.tag_id

WHERE 
tagging_request.is_deleted = 0
AND (	$searchText :: varchar = '' 
        OR orders.order_number ILIKE concat( $searchText, '%')                
    )
 AND (
    	$fromDate :: varchar = '' OR $toDate :: varchar = '' 
        OR (
        		tagging_request.created_date >= CAST($fromDate AS DATE)  
        		AND tagging_request.created_date < DATE_ADD(CAST($toDate AS DATE), INTERVAL '1 DAY')
        	)				
     )
     AND tagging_request.created_by = ANY($userIdList::int[])`,
     {
         bind: value,
         type: QueryTypes.SELECT
     })

}

const dispatchTag = async(value) => {
    // console.log("VALUEEEEEEEE is",value)
    await sequelize.transaction(async (t) => {
        await sequelize.query(`
        INSERT INTO tagging_dispatch_info (dispatch_id, tag_id, quantity_dispatched, courier_service, tag_weight, d_contact_name, d_contact_no, dispatch_date, created_by)
        VALUES ($dispatch_id, $tag_id, $quantity_dispatched, $courier_service, $tag_weight, $d_contact_name, $d_contact_no, $dispatch_date, $created_by );
        `, {
          bind: value,
          type: QueryTypes.INSERT,
          transaction: t
        });
    
        await sequelize.query(`
        UPDATE tagging_request 
		SET is_dispatched = 1,
        liva_id = $liva_id,
        is_approved = 1
	    WHERE tag_id = $tag_id; 
        `, {
          bind: value,
          type: QueryTypes.UPDATE,
          transaction: t
        });
      });
}

const createTagRequest = async(value) => {
    // console.log("VALUEEE", value);
    // TODO: to check for quantityRequested whether it'll be passed while calling the API from ui or we have to calculate it here as the sum of all the product quantities in that particular order
    await sequelize.query(`INSERT INTO tagging_request (tag_id, order_id, order_number, order_company_key_id, brand_company_key_id, 
                           asset_id, quantity_requested, label, style_no, fibre, color, remarks, garment_type, gst, address, pincode, 
                           tracer_certifcate_name, fpt_gpt_report_name, contact_no, contact_name, email, created_date, created_by )
	VALUES 
    ($tag_id, $order_id, $order_number , $order_company_key_id, $brand_company_key_id , $asset_id, $quantity_requested ,$label , 
    $style_no ,$fibre, $color, $remarks , $garment_type, $gst, $address, $pincode, $tracer_certifcate_name, 
    $fpt_gpt_report_name, $contact_no, $contact_name, $email, CURRENT_TIMESTAMP, $created_by );`, 
    {
        bind: value,
        type: QueryTypes.SELECT
    });
}

// DAo to update the fptGptReportName name in the tagging table
const updateFptGptReportName = async (values) => {
    await sequelize.query(`UPDATE tagging_request 
    SET fpt_gpt_report_name = $fptGptReportName
    WHERE tag_id= $tagId`, {
      bind: values,
      type: QueryTypes.UPDATE
    })
  }

// DAo to update the Tracer certificate name in the tagging table
const updateTracerCertificateName = async (values) => {
    const resp = await sequelize.query(`UPDATE tagging_request 
    SET tracer_certifcate_name = $tracerCertificateName
    WHERE tag_id= $tagId`, {
      bind: values,
      type: QueryTypes.UPDATE
    })
    return resp;
  }

// Return the path of selected liva logo for tag
const getTagLivaLogo = async(value) => {
    return await sequelize.query(`SELECT document_file_name
    FROM tagging_liva_images 
    WHERE liva_id = $liva_id AND is_deleted = 0 ;`,
     {
         bind: value,
         type: QueryTypes.SELECT
     })

}

// Return the path of FPT/GPT Report
const getFptGptReportName = async(value) => {
    return await sequelize.query(`SELECT fpt_gpt_report_name
    FROM tagging_request
    WHERE tag_id = $tag_id AND is_deleted = 0 ;`,
     {
         bind: value,
         type: QueryTypes.SELECT
     })

}

// Return the path of Tracer Certificate Name
const getTracerCertificateName = async(value) => {
    return await sequelize.query(`SELECT tracer_certifcate_name
    FROM tagging_request 
    WHERE tag_id = $tag_id AND is_deleted = 0 ;`,
     {
         bind: value,
         type: QueryTypes.SELECT
     })

}

export default {
    acknowledgeTagRequest, shortCloseTagRequest, saveTagImage, declineTagRequest, getTagDispatchDetails, getTags, getTagsDownload, getTagsByCompany, getTotalTags, getTotalTagsByCompany, getRequestTagsEmailUsers,
    getDispatchTagsEmailUsers, dispatchTag, createTagRequest, updateFptGptReportName, updateTracerCertificateName, getTagLivaLogo, getFptGptReportName, getTracerCertificateName
}