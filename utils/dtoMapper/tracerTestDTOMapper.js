
import tracerTestDTO from "../../controllers/tracerTest/tracerTestDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import tracerTestDocumentDTOMapper from "./tracerTestDocumentDTOMapper.js"

class tracerTestDTOMapper extends IDTOMapper {
  constructor() {
    super();
  }
  map(data,documentData) {
    const tracerTest = new tracerTestDTO()
    tracerTest.sno = data.sno;
    tracerTest.trfId = data.trf_id;
    tracerTest.companyName = data.company_name;
    tracerTest.companyAddress = data.company_address;
    tracerTest.referenceCourierId = data.reference_courier_id;
    tracerTest.invoiceNumber = data.invoice_number;
    tracerTest.birlaFibre = data.birla_fibre;
    tracerTest.productTypeId = data.product_type_id;
    tracerTest.fabricOrderNumber = data.fabric_order_number;
    tracerTest.brandName = data.brand_name;
    tracerTest.sampleBatchNumber = data.sample_batch_no;
    tracerTest.garmenterName = data.garmenter;
    tracerTest.finishedFabricManufacturerName = data.finished_fabric_manufacturer;
    tracerTest.greigeFabricManufacturerName = data.greige_fabric_manufacturer;
    tracerTest.spinnerName = data.spinner;
    tracerTest.claimedComposition = data.claimed_composition;
    tracerTest.warpWeft = data.warp_weft;
    tracerTest.fabricGsm = data.fabric_gsm;
    tracerTest.courierId = data.courier_id;
    tracerTest.sampleNumber = data.sample_no;
    tracerTest.isRejected = data.is_rejected;
    tracerTest.isShortlisted = data.is_shortlisted;
    tracerTest.remarks = data.remarks;
    tracerTest.isDeleted = data.is_deleted;
    tracerTest.isSubmitted = data.is_submitted;
    tracerTest.isVerified = data.is_verified;
    tracerTest.companyKeyId = data.company_key_id;
    tracerTest.createdDate = data.created_date;
    tracerTest.createdBy = data.created_by;
    tracerTest.modifiedDate = data.modified_date;
    tracerTest.modifiedBy = data.modified_by;
    tracerTest.testedDate = data.tested_date;
    tracerTest.testReferenceNumber = data.test_reference_number;
    tracerTest.productionDate = data.production_date;
    tracerTest.productDetails = data.product_details;
    tracerTest.notifyUsersEmail = data.notify_users_email;
    tracerTest.tracerRegion = data.tracer_region;
    tracerTest.referenceNumber = data.reference_no;
    tracerTest.testedBy = data.tested_by;
    tracerTest.otherBrandName = data.other_brandname;
    tracerTest.otherGarmenterName = data.other_garmentname;
    tracerTest.otherFinishedFabricManufacturerName = data.other_ffmname;
    tracerTest.otherGreigeFabricManufacturerName = data.other_gfmname;
    tracerTest.otherSpinnerName = data.other_spinnername;
    tracerTest.shortlistDate = data.shortlist_date;
    tracerTest.courierDate = data.courier_date;
    tracerTest.isRejectReason = data.is_reject_reason;
    tracerTest.rejectReasonText = data.reject_reason_text;
    tracerTest.rejectRemark = data.reject_remark;
    tracerTest.notVerifiedReasonText = data.not_verified_reason_text;
    tracerTest.cancelledTrfReasonText = data.cancelled_trf_reason_text;
    tracerTest.isCancelledTrf = data.is_cancelled_trf;
    tracerTest.sanitizedBrandName = data.sanitized_brandame;
    tracerTest.claimedComposition1 = data.claimed_composition1;
    tracerTest.claimedComposition2 = data.claimed_composition2;
    tracerTest.claimedComposition3 = data.claimed_composition3;
    tracerTest.claimedComposition4 = data.claimed_composition4;
    tracerTest.claimedCompositionText1 = data.claimed_composition_text1;
    tracerTest.claimedCompositionText2 = data.claimed_composition_text2;
    tracerTest.claimedCompositionText3 = data.claimed_composition_text3;
    tracerTest.claimedCompositionText4 = data.claimed_composition_text4;
    tracerTest.otherClaimedCompositionText1 = data.other_claimed_composition_text1;
    tracerTest.otherClaimedCompositionText2 = data.other_claimed_composition_text2;
    tracerTest.otherClaimedCompositionText3 = data.other_claimed_composition_text3;
    tracerTest.otherClaimedCompositionText4 = data.other_claimed_composition_text4;
    tracerTest.productClassification = data.product_classification;
    tracerTest.finishFabricQuantity = data.finish_fabric_quantity;
    tracerTest.comments = data.comments;
    tracerTest.revertReason = data.revert_reason;
    tracerTest.isRevert = data.is_revert;
    tracerTest.revertDate = data.revert_date;
    // tracerTest.warpWeftBlend = data.warp_weft_blend;
    tracerTest.totalBlendCompositionCarpetRugs = data.total_blend_composition_carpet_rugs;
    tracerTest.carpetBottomGround = data.carpet_bottom_ground;
    tracerTest.warpWeftBottomGround = data.warp_weft_bottom_ground;
    if(data.claimed_composition_text1 === null ){
      data.claimed_composition_text1= ''
    }
    if(data.claimed_composition_text2 === null ){
      data.claimed_composition_text2= ''
    }
    if(data.claimed_composition_text3 === null ){
      data.claimed_composition_text3= ''
    }
    if(data.claimed_composition_text4 === null ){
      data.claimed_composition_text4= ''
    }
    tracerTest.warpWeftBlend = `Birla Fibre is: ${data.claimed_composition}${data['claimed_composition_text1'] && `, ${data?.other_claimed_composition_text1 || data.claimed_composition_text1} : ${data.claimed_composition1}`}${data['claimed_composition_text2'] && `, ${data?.other_claimed_composition_text2 || data.claimed_composition_text2} : ${data.claimed_composition2}`}${data['claimed_composition_text3'] && `, ${data?.other_claimed_composition_text3 || data.claimed_composition_text3} : ${data.claimed_composition3}`}${data['claimed_composition_text4'] && `, ${data?.other_claimed_composition_text4 || data.claimed_composition_text4} : ${data.claimed_composition4}`}`;
    tracerTest.warpWeftWidth = data.warp_weft_width;
    tracerTest.warpWeftConstruction = data.warp_weft_c;
    tracerTest.yarnType = data.yarn_type;
    tracerTest.rejectReason1 = data.reject_reason_text1;
    tracerTest.rejectReason2 = data.reject_reason_text2;
    tracerTest.rejectReason3 = data.reject_reason_text3;
    tracerTest.fromDate = data.from_date!=undefined?data.from_date:'';
    tracerTest.trfDocumentId = data.trf_document_id;
    tracerTest.status=data.status;
    tracerTest.country=data.country;
    tracerTest.productTypeName = data.product_type_name;
    tracerTest.saveAsDraft = data.save_as_draft;
    tracerTest.otherCourierName = data.other_courier_name ? data.other_courier_name : '';
    tracerTest.waybillNumber = data.waybill_number ? data.waybill_number : '';
    tracerTest.isInTransit = data.is_in_transit;
    tracerTest.isAcknowledged = data.is_acknowledged;
    tracerTest.comments = data.comments ? data.comments : '';
    tracerTest.birlaFibreId = data.birla_fibre_id;
    tracerTest.productTypeId = data.product_type_id!=undefined?data.product_type_id:'';
    tracerTest.plantName = data.plant_name;
    tracerTest.applicantDummyAccount = data.is_dummy_applicant_trf;
    if(documentData != undefined){ // this condition is executed in the case of view Shipment
      tracerTest.tracerDocument = new tracerTestDocumentDTOMapper().map(documentData)

     // const productArray = [ {trf_document_id:data.trf_document_id, 
     //   document_name:data.document_name, 
      //  document_file_name:data.document_file_name}]
      //  tracerTest.tracerDocument = productArray.map((data) => new tracerTestDocumentDTOMapper().map(data))
  } else if(data.document_name != undefined){
    tracerTest.tracerDocument = data.document_name
    tracerTest.tracerDocumentFileName = data.document_file_name
  }
  else if(data.documentData != undefined){
    tracerTest.tracerDocument = new tracerTestDocumentDTOMapper().map(data.documentData)
  } 
  else { // this condition is executed in the case of Incoming Shipment

    tracerTest.tracerDocument = []
      }
  //  tracerTest.tracerDocument.documentName = data.document_name;
   // tracerTest.tracerDocument.documentFileName = data.document_file_name;
    return tracerTest;
  }
}
export default tracerTestDTOMapper;
