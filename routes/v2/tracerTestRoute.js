import express from 'express';
import tracerTestController from '../../controllers/tracerTest/tracerTestController.js';
const tracerTests = express.Router();

/*---------------------------GET EndPoints---------------------------*/
// API ENDPOINT TO GET THE EMAILS OF THE TRF SUB - usp_get_trfsub_mailusers
tracerTests.get("/:pTrfId/subscibers-emails", tracerTestController.getTracerSubscribersEmails);

// API ENDPOINT TO GET THE EMAILS OF THE TRF MAR - usp_get_trfmar_mailusers
tracerTests.get("/:pTrfId/marketing-emails", tracerTestController.getTracerMarketingEmails);

// API ENDPOINT TO GET THE EMAILS OF THE TRF LAB REJECTED - usp_get_trflab_mailusers_rejected
tracerTests.get("/:pTrfId/rejected-lab-users-emails", tracerTestController.getRejectedLabUsersEmails);

//API ENDPOINT TO GET THE EMAILS OF THE TRF LAB - usp_get_trflab_mailusers
tracerTests.get("/:pTrfId/lab-users-emails",tracerTestController.getLabUsersEmails);

//API ENDPOINT TO GET AND DOWNLOAD THE TRF IN TAGGING TEAM
tracerTests.get("/tagging", tracerTestController.getTrfInTaggingTeam);   // needs to show to anil sir

//API ENDPOINT TO GET THE DOCUMENT DETAILS
tracerTests.get("/:id/documents", tracerTestController.getTrfDocuments);

//API ENDPOINT TO GET THE TRF BY COURIER ID
tracerTests.get("/:courierId/trf-courier-id", tracerTestController.getTrfByCourierId);

//API ENDPOINT TO GET THE TRF BY TRACER ID
tracerTests.get("/:trfId/trf", tracerTestController.getTrfByTracerId);

//API ENDPOINT TO GET ALL TRACER TRF COURIER
tracerTests.get("/courier", tracerTestController.getTrfCourierIds);

// API ENDPOINT TO DOWNLOAD ALL TRACER RECORDS FOR A PARTCULAR VCP
tracerTests.get("/vcp", tracerTestController.getDownloadTrfVcp);

// API ENDPOINT TO DOWNLOAD THE TRF
tracerTests.get("/download", tracerTestController.getDownloadTrf);

/*---------------------------POST EndPoints---------------------------*/

// API ENDPOINT TO CREATE TRF AND TRF DOCUMENTS
tracerTests.post("/",tracerTestController.createTracerTest);

/*---------------------------PUT EndPoints---------------------------*/

// API ENDPOINT TO EDIT TRF
tracerTests.put("/:id",tracerTestController.editTracerTest);

/*---------------------------PATCH EndPoints---------------------------*/
tracerTests.patch("/report-number", tracerTestController.updateReportNumber);  //not in use
tracerTests.patch("/verify", tracerTestController.verifyTrf);
tracerTests.patch("/certificate-name", tracerTestController.updateCertificateName);

/*---------------------------DELETE EndPoints---------------------------*/

// API ENDPOINT TO DELETE TRF
tracerTests.delete("/:id",tracerTestController.deleteTracerTest);


export default tracerTests;