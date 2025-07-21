import IEntityMapper from "./IEntityMapper.js";
import TracerTestEntity from "../../controllers/tracerTest/tracerTestEntity.js";

class tracerTestEntityMapper extends IEntityMapper {
  constructor() {
    super();
  }
  map(data) {
    const tracerTestEntity = new TracerTestEntity();
    tracerTestEntity.trf_id = data.trfId;
    tracerTestEntity.company_name = data.companyName;
    tracerTestEntity.company_address = data.companyAddress;
    tracerTestEntity.reference_courier_id = data.referenceCourierId;
    tracerTestEntity.invoice_number = data.invoiceNumber;
    tracerTestEntity.birla_fibre = data.birlaFibre;
    tracerTestEntity.product_type_id = data.productTypeId;
    tracerTestEntity.fabric_order_number = data.fabricOrderNumber;
    tracerTestEntity.brand_name = data.brandName;
    tracerTestEntity.sample_batch_no = data.sampleBatchNumber;
    tracerTestEntity.garmenter = data.garmenterName;
    tracerTestEntity.finished_fabric_manufacturer = data.finishedFabricManufacturerName;
    tracerTestEntity.greige_fabric_manufacturer = data.greigeFabricManufacturerName;
    tracerTestEntity.spinner = data.spinnerName;
    tracerTestEntity.claimed_composition = data.claimedComposition;
    tracerTestEntity.warp_weft = data.warpWeft;
    tracerTestEntity.fabric_gsm = data.fabricGsm;
    tracerTestEntity.courier_id = data.courierId;
    tracerTestEntity.sample_no = data.sampleBatchNumber;
    tracerTestEntity.is_rejected = data.isRejected;
    tracerTestEntity.is_shortlisted = data.isShortlisted;
    tracerTestEntity.remarks = data.remarks;
    tracerTestEntity.is_deleted = data.isDeleted;
    tracerTestEntity.is_submitted = data.isSubmitted;
    tracerTestEntity.is_verified = data.isVerified;
    tracerTestEntity.company_key_id = data.companyKeyId;
    tracerTestEntity.created_date = data.createdDate;
    tracerTestEntity.created_by = data.userId;
    tracerTestEntity.modified_date = data.modifiedDate;
    tracerTestEntity.modified_by = data.userId;
    tracerTestEntity.tested_date = data.testedDate;
    tracerTestEntity.test_reference_number = data.testReferenceNumber;
    tracerTestEntity.production_date = data.productionDate;
    tracerTestEntity.product_details = data.productDetails;
    tracerTestEntity.notify_users_email = data.notifyUsersEmail;
    tracerTestEntity.tracer_region = data.tracerRegion;
    tracerTestEntity.reference_no = data.referenceNumber;
    tracerTestEntity.tested_by = data.testedBy;
    tracerTestEntity.other_brandname = data.otherBrandName;
    tracerTestEntity.other_garmentname = data.otherGarmenterName;
    tracerTestEntity.other_ffmname = data.otherFinishedFabricManufacturerName;
    tracerTestEntity.other_gfmname = data.otherGreigeFabricManufacturerName;
    tracerTestEntity.other_spinnername = data.otherSpinnerName;
    tracerTestEntity.shortlist_date = data.shortlistDate;
    tracerTestEntity.courier_date = data.courierDate;
    tracerTestEntity.is_reject_reason = data.isRejectReason;
    tracerTestEntity.reject_reason_text = data.rejectReasonText;
    tracerTestEntity.reject_remark = data.rejectRemark;
    tracerTestEntity.not_verified_reason_text = data.notVerifiedReasonText;
    tracerTestEntity.sanitized_brandame = data.sanitizedBrandName;
    tracerTestEntity.claimed_composition1 = data.claimedComposition1;
    tracerTestEntity.claimed_composition2 = data.claimedComposition2;
    tracerTestEntity.claimed_composition3 = data.claimedComposition3;
    tracerTestEntity.claimed_composition4 = data.claimedComposition4;
    tracerTestEntity.claimed_composition_text1 = data.claimedCompositionText1;
    tracerTestEntity.claimed_composition_text2 = data.claimedCompositionText2;
    tracerTestEntity.claimed_composition_text3 = data.claimedCompositionText3;
    tracerTestEntity.claimed_composition_text4 = data.claimedCompositionText4;
    tracerTestEntity.other_claimed_composition_text1 = data.otherClaimedCompositionText1;
    tracerTestEntity.other_claimed_composition_text2 = data.otherClaimedCompositionText2;
    tracerTestEntity.other_claimed_composition_text3 = data.otherClaimedCompositionText3;
    tracerTestEntity.other_claimed_composition_text4 = data.otherClaimedCompositionText4;
    tracerTestEntity.warp_weft_blend = data.warpWeftBlend;
    tracerTestEntity.warp_weft_width = data.warpWeftWidth;
    tracerTestEntity.warp_weft_c = data.warpWeftConstruction;
    tracerTestEntity.yarn_type = data.yarnType;
    tracerTestEntity.from_date = data.fromDate;
    tracerTestEntity.save_as_draft = data.saveAsDraft;
    tracerTestEntity.product_classification = data.productClassification;
    tracerTestEntity.finish_fabric_quantity = data.finishFabricQuantity;
    tracerTestEntity.other_courier_name = data.otherCourierName;
    tracerTestEntity.waybill_number = data.waybillNumber;
    tracerTestEntity.is_in_transit = data.isInTransit;
    tracerTestEntity.is_acknowledged = data.isAcknowledged;
    tracerTestEntity.comments = data.comments;
    return tracerTestEntity;
  }
}

export default tracerTestEntityMapper;
