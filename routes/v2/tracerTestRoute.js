import express from 'express';
import tracerTestController from '../../controllers/tracerTest/tracerTestController.js';
const tracerTests = express.Router();

/*---------------------------GET EndPoints---------------------------*/

/*---------------------------POST EndPoints---------------------------*/

// API ENDPOINT TO CREATE TRF AND TRF DOCUMENTS
tracerTests.post("/",tracerTestController.createTracerTest);

/*---------------------------PUT EndPoints---------------------------*/

// API ENDPOINT TO EDIT TRF
tracerTests.put("/:id",tracerTestController.editTracerTest);

/*---------------------------DELETE EndPoints---------------------------*/

// API ENDPOINT TO DELETE TRF
tracerTests.delete("/:id",tracerTestController.deleteTracerTest);


export default tracerTests;