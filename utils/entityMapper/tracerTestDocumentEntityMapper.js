import TracerTestDocumentEntity from "../../controllers/tracerTest/tracerTestDocumentEntity.js";
import IEntityMapper from "./IEntityMapper.js";

class tracerTestDocumentEntityMapper extends IEntityMapper {
  constructor() {
    super();
  }
  map(data) {
    const tracerTestDocumentEntity = new TracerTestDocumentEntity();
    tracerTestDocumentEntity.trf_document_id = data.trfDocumentId;
    tracerTestDocumentEntity.trf_id = data.trfId;
    tracerTestDocumentEntity.document_name = data.documentName;
    tracerTestDocumentEntity.document_file_name = data.documentFileName;
    tracerTestDocumentEntity.is_deleted = data.isDeleted;
    tracerTestDocumentEntity.created_date = data.createdDate;
    tracerTestDocumentEntity.created_by = data.createdBy;
    tracerTestDocumentEntity.modified_date = data.modifiedDate;
    tracerTestDocumentEntity.modified_by = data.modifiedBy;
    return tracerTestDocumentEntity;
  }
}

export default tracerTestDocumentEntityMapper;
