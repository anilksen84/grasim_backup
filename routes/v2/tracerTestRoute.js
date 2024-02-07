import express from 'express';
import tracerTestController from '../../controllers/tracerTest/tracerTestController.js';
import authHandler from '../../middlewares/authHandler.js';
const tracerTests = express.Router();
tracerTests.use(authHandler.checkTokenValidation)

/*---------------------------GET EndPoints---------------------------*/
// API ENDPOINT TO GET THE EMAILS OF THE TRF SUB - usp_get_trfsub_mailusers
tracerTests.get("/:id/subscibers-emails", tracerTestController.getTracerSubscribersEmails);

// API ENDPOINT TO GET THE EMAILS OF THE TRF MAR - usp_get_trfmar_mailusers
tracerTests.get("/:id/marketing-emails", tracerTestController.getTracerMarketingEmails);

// API ENDPOINT TO GET THE EMAILS OF THE TRF LAB REJECTED - usp_get_trflab_mailusers_rejected
tracerTests.get("/:pTrfId/rejected-lab-users-emails", tracerTestController.getRejectedLabUsersEmails);

//API ENDPOINT TO GET THE EMAILS OF THE TRF LAB - usp_get_trflab_mailusers
tracerTests.get("/:pTrfId/lab-users-emails",tracerTestController.getLabUsersEmails);

//API ENDPOINT TO DOWNLOAD THE TRF IN TAGGING TEAM usp_get_download_trf_tagging
tracerTests.get("/tagging", tracerTestController.getTrfInTaggingTeam);   // needs to show to anil sir

//API ENDPOINT TO GET THE DOCUMENT DETAILS usp_get_trf_documents_by_trfid
tracerTests.get("/:id/documents", tracerTestController.getTrfDocuments);

//API ENDPOINT TO GET THE TRF BY COURIER ID usp_get_tracer_trf_by_courier_id
tracerTests.get("/:courierId/trf-courier-id", tracerTestController.getTrfByCourierId);

//API ENDPOINT TO GET THE TRF BY TRACER ID usp_get_tracer_trf_by_tracer_id
tracerTests.get("/:trfId/trf", tracerTestController.getTrfByTracerId);

//API ENDPOINT TO GET ALL TRACER TRF COURIER usp_get_all_tracer_trf_courier
tracerTests.get("/courier", tracerTestController.getTrfCourierIds);

// API ENDPOINT TO DOWNLOAD ALL TRACER RECORDS FOR A PARTCULAR VCP usp_get_download_trf_vcp
tracerTests.get("/vcp", tracerTestController.getDownloadTrfVcp);    

// API ENDPOINT TO DOWNLOAD THE TRF usp_get_download_trf
tracerTests.get("/download", tracerTestController.getDownloadTrf);   

// API ENDPOINT TO GET TRF RECORDS
tracerTests.get("/",tracerTestController.getAllTracerTRF);

/*---------------------------POST EndPoints---------------------------*/

// API ENDPOINT TO CREATE TRF AND TRF DOCUMENTS
tracerTests.post("/",tracerTestController.createTracerTest);

/*---------------------------PUT EndPoints---------------------------*/

// API ENDPOINT TO EDIT TRF
tracerTests.put("/:id",tracerTestController.editTracerTest);

/*---------------------------PATCH EndPoints---------------------------*/
tracerTests.patch("/report-number", tracerTestController.updateReportNumber);  //not in use

// API ENDPOINT TO VERIFY TRF usp_verify_trf
tracerTests.patch("/verify", tracerTestController.verifyTrf);

// API ENDPOINT TO UPDATE TRACER CERTIFICATE NAME usp_update_tagging_tracer_certifcate_name
tracerTests.patch("/certificate-name", tracerTestController.updateCertificateName);

// API ENDPOINT TO UPDATE TRF STATUS
tracerTests.patch("/:id",tracerTestController.setTracerTestStatus);

/*---------------------------DELETE EndPoints---------------------------*/

// API ENDPOINT TO DELETE TRF
tracerTests.delete("/:id",tracerTestController.deleteTracerTest);


export default tracerTests;