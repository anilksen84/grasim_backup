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
};
