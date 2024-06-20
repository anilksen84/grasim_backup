
import tracerTestDocumentDTO from "../../controllers/tracerTest/tracerTestDocumentDTO.js";
import IDTOMapper from "./IDTOMapper.js";
//import tracerTestDocumentDTO from "../../controllers/tracerTest/tracerTestDocumentDTO.js"

class tracerTestDocumentDTOMapper extends IDTOMapper {
  constructor() {
    super();
  }
  map(data) {
    const tracerTest = new tracerTestDocumentDTO()
    tracerTest.trfDocumentId = data.trf_document_id;
    tracerTest.trfId = data.trf_id;
    tracerTest.documentName = data.document_name;
    tracerTest.documentFileName = data.document_file_name;
   
    return tracerTest;
  }
}
export default tracerTestDocumentDTOMapper;
