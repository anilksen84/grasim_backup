import express from 'express';
import tracerTestController from '../../controllers/tracerTest/tracerTestController.js';
import authHandler from '../../middlewares/authHandler.js';
const tracerTests = express.Router();
tracerTests.use(authHandler.checkTokenValidation)

/*---------------------------GET EndPoints---------------------------*/
// API ENDPOINT TO GET TRF RECORDS
tracerTests.get("/", tracerTestController.getAllTracerTRF);

tracerTests.get("/:id", tracerTestController.getAllTracerTRFById);

/*---------------------------POST EndPoints---------------------------*/

// API ENDPOINT TO CREATE TRF AND TRF DOCUMENTS
tracerTests.post("/", tracerTestController.createTracerTest);

// API ENDPOINT TO DUPLICATE TRF
tracerTests.post("/duplicate-trf/:id", tracerTestController.duplicateTracerTest);

/*---------------------------PUT EndPoints---------------------------*/

// API ENDPOINT TO EDIT TRF
tracerTests.put("/:id", tracerTestController.editTracerTest);

/*---------------------------PATCH EndPoints---------------------------*/


// API ENDPOINT TO UPDATE TRF STATUS
tracerTests.patch("/:id", tracerTestController.setTracerTestStatus);

/*---------------------------DELETE EndPoints---------------------------*/

// API ENDPOINT TO DELETE TRF
tracerTests.delete("/:id", tracerTestController.deleteTracerTest);

// tracerTests.post("/send-email", tracerTestController.sendDummyMail)


// API ENDPOINT TO DELETE THE SAVE AS DRAFT TRF
tracerTests.delete("/deleteDraft/:id", tracerTestController.deleteSaveAsDraftTRF);

// to add the birlaFibre
tracerTests.post("/add-tracertrf-config",tracerTestController.addBirlaFibre)


export default tracerTests;