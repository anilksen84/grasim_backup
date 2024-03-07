import CertificateDTO from "../../controllers/company/CertificateDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class CertificateDTOMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data) {
        const certificate = new CertificateDTO()
        certificate.certificateId = data.certificate_id == undefined ? data.certificate_id : data.certificate_id
        certificate.certificateListId = data.certificate_list_id
        certificate.certificateName = data.certificate_name == undefined ? data.certificate_name : data.certificate_name
        certificate.certificateIssuingBodyName = data.certificate_issuing_body_name == undefined ? data.certificate_issuing_body_name : data.certificate_issuing_body_name
        certificate.certificateIssuingBodyId = data.certificate_issuing_body_id
        certificate.dateOfIssue = data.date_of_issue
        certificate.dateOfExpiry = data.date_of_expiry
        certificate.credentialsId = data.credentials_id
        certificate.credentialsUrl = data.credentials_url
        certificate.certificateDoesNotExpireYn = data.certificate_does_not_expire_yn
        certificate.certificatePath = data.certificate_path
        certificate.otherCertName = data.other_cert_name
        certificate.companyKeyId = data.company_key_id
        certificate.createdDate = data.created_date
        certificate.modifiedDate = data.modified_date
        certificate.isDeleted = data.is_deleted
        certificate.isActive = data.is_active
        return certificate
    }
}

export default CertificateDTOMapper