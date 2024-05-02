import { TAGS } from "../../helpers/commonStrings.js";
import { tagMessage, LoggerMessages } from "../../utils/Messages.js"
import tagValidator from "./tagValidator.js"
import tagService from "./tagService.js"
import TagEntityMapper from "../../utils/entitiesMappers/TagEntityMapper.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import path from 'path'

const filePath = fileURLToPath(import.meta.url);

const patchTags = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} patchTags`, { filepath: filePath })
    let reason;
    const tagId = req.params.tagId;
    const { action } = req.body;
    await tagValidator.patchTagsValidator.validateAsync({ action });
    await tagValidator.tagIdParamValidator.validateAsync({ tagId })
    switch (action) {
        case TAGS.ACKNOWLEDGE:
            const { dispatchId } = req.body;
            await tagValidator.acknowledgeTagValidator.validateAsync({ dispatchId });
            await tagService.acknowledgeTagRequest({ "dispatch_id": dispatchId })
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.tagAcknowledged
            })
            break;
        case TAGS.SHORTCLOSE:
            reason = req.body.reason;
            await tagValidator.validateReason.validateAsync({ reason });
            await tagService.shortCloseTagRequest({ "tag_id": tagId, reason })
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.tagShortClosed
            })
            break;
        // To save the Tag Image
        case TAGS.SAVE:
            const { livaId } = req.body;
            await tagValidator.saveTagValidator.validateAsync({ livaId });
            await tagService.saveTagImage({ "tag_id": tagId, "liva_id": livaId })
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.tagSaved
            })
            break;
        case TAGS.DECLINE:
            reason = req.body.reason;
            await tagValidator.validateReason.validateAsync({ reason });
            await tagService.declineTagRequest({ "tag_id": tagId, reason })
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.declineTag
            })
            break;
        case TAGS.TRACER_CERTIFICATE:
            const { tracerCertificateName } = req.body;
            await tagValidator.validateForTracerCertificateName.validateAsync({ tracerCertificateName });
            await tagService.updateTracerCertificateName({ tagId, tracerCertificateName });
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.UpdateSuccess,
            });
            case TAGS.FPT_GPT_REPORT:
            const { fptGptReportName } = req.body;
            await tagValidator.updateFptGptReportName.validateAsync({ fptGptReportName });
            await tagService.updateFptGptReportName({ tagId, fptGptReportName });
            res.send({
                success: tagMessage.successMessage.success,
                msg: tagMessage.successMessage.UpdateSuccess,
            });
    }
    logger.info(`${LoggerMessages.infoMessages.exited} patchTags`, { filepath: filePath })
}

const getTagDispatchDetails = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTagDispatchDetails`, { filepath: filePath })
    const tagId = req.params.tagId;
    await tagValidator.tagIdParamValidator.validateAsync({ tagId });
    const data = await tagService.getTagDispatchDetails({ "tag_id": tagId });
    res.send({
        success: tagMessage.successMessage.success,
        msg: tagMessage.successMessage.getTagDispatchDetails,
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getTagDispatchDetails`, { filepath: filePath })
}

const getTags = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTags`, { filepath: filePath })
    const { type, action, fromDate, toDate, searchText, pageSize, pageNumber } = req.query;
    if (type === TAGS.BRAND || type === TAGS.GARMENT) {
        const companyKeyId = req.user.companyId; // TODO: To be fetched from userDetails
        await tagValidator.getTags.validateAsync({ fromDate, toDate, searchText, pageSize, pageNumber });
        const [data, totalRecords] = await tagService.getTagsByCompany(companyKeyId, fromDate, toDate, searchText, pageSize, pageNumber);
        res.send({
            success: tagMessage.successMessage.success,
            msg: tagMessage.successMessage.getTagDispatchDetails,
            data: data,
            totalRecords: totalRecords
        })
    } else {
        await tagValidator.getTags.validateAsync({ fromDate, toDate, searchText, pageSize, pageNumber });
        const [data, totalRecords] = await tagService.getTags(action, fromDate, toDate, searchText, pageSize, pageNumber);
        res.send({
            success: tagMessage.successMessage.success,
            msg: tagMessage.successMessage.getTagDispatchDetails,
            data: data,
            totalRecords: totalRecords
        })
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getTags`, { filepath: filePath })
}

// const dispatchTag = async (req, res) => {
//     const { tagId } = req.params.tagId;
//     const { quantityToDisptach, dhlInfomation, tagWeight, contactPersonNumber, contactPersonName, dispatchDate, userId } = req.body;
//     const validationData = await tagValidator.dispatchTagValidator.validateAsync({ tagId, quantityToDisptach, dhlInfomation, tagWeight, contactPersonNumber, contactPersonName, dispatchDate, userId });
//     const data = await tagService.dispatchTag( validationData );
//     res.send({
//         success: tagMessage.successMessage.success,
//         msg: tagMessage.successMessage.getTagDispatchDetails,
//         data: data,
//         totalRecords: data?.length
//     })
// }

const postTags = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} postTags`, { filepath: filePath })
    const action = req.body.action;
    if (action === TAGS.DISPATCH) {
        const { tagId, quantityDispatched, courierService, tagWeight, dContactNo, dContactName, dispatchDate, livaId } = req.body;
        const userId = req.user.userId;
        const validationData = await tagValidator.dispatchTag.validateAsync({ livaId, tagId, quantityDispatched, courierService, tagWeight, dContactNo, dContactName, dispatchDate, userId });
        const data = await tagService.dispatchTag(validationData);
        res.send({
            success: tagMessage.successMessage.success,
            msg: tagMessage.successMessage.dispatchTag,
            data: data
        })
    } else {
        // const { companyKeyId, userId } = req.body; // need to be fetched from userDetails
        const companyKeyId = req.user.companyId;
        const userId = req.user.userId;
        // console.log("req.body",req.body)
        const { orderNumber, orderId, quantityRequested, label, styleNo, color, remarks, fibre, garmentType, gst, address, pincode, contactName, contactNo, email, tracerCertificateName, fptGptReportName } = req.body;
        const validationData = await tagValidator.createTagRequest.validateAsync({ orderNumber, orderId, quantityRequested, label, styleNo, color, remarks, fibre, garmentType, gst, address, pincode, contactName, contactNo, email, tracerCertificateName, fptGptReportName, companyKeyId, userId });
        const data = await tagService.createTagRequest(validationData);
        res.send({
            success: tagMessage.successMessage.success,
            msg: tagMessage.successMessage.createTagRequest,
            data: data
        })
    }
    logger.info(`${LoggerMessages.infoMessages.exited} postTags`, { filepath: filePath })
}

// To update certificate Name
const updateCertificateName = async (req, res, next) => {
    // Log entry
    logger.info(`${LoggerMessages.infoMessages.entered}updateCertificateName`, {
        errorContext: errorContext,
    });
    // Variable Declaration
    let data = "";
    let validatorResult = "";
    let successMessage = "";
    // Validate Data
    validatorResult = await tagValidator.validateForTracerCertificateName.validateAsync(req.body);
    // Service Call
    data = await tagService.updateTracerCertificateName(validatorResult);
    // Setting Success Message
    // successMessage = tracerTestMessage.success.editedTRFRecord;
    // Send Response
    res.send({
        error: 0,
        message: tagMessage.successMessage.UpdateSuccess,
        data: data
    });
    // Log exit
    logger.info(`${LoggerMessages.infoMessages.exited}updateCertificateName`, {
        errorContext: errorContext,
    });
};
const getTagLivaLogo = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTagLivaLogo`, { filepath: filePath })
    const tagId = req.params.tagId;
    const livaId = req.params.livaId;
    await tagValidator.saveTagValidator.validateAsync({ livaId });
    const data = await tagService.getTagLivaLogo({ "tag_id": tagId, "liva_id": livaId });
    res.send({
        success: tagMessage.successMessage.success,
        msg: tagMessage.successMessage,
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getTagLivaLogo`, { filepath: filePath })
}

const getPdfFileName = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getTagLivaLogo`, { filepath: filePath })
    let data;
    const tagId = req.params.tagId;
    const type = req.query.type;
    switch(type){
        case TAGS.FPT_GPT_REPORT:
                await tagValidator.tagIdParamValidator.validateAsync({ tagId });
                data = await tagService.getFptGptReportName({ "tag_id": tagId});
                res.send({
                    success: tagMessage.successMessage.success,
                    msg: tagMessage.successMessage,
                    data: data
                })
            break;
        case TAGS.TRACER_CERTIFICATE:
                await tagValidator.tagIdParamValidator.validateAsync({ tagId });
                data = await tagService.getTracerCertificateName({ "tag_id": tagId});
                res.send({
                    success: tagMessage.successMessage.success,
                    msg: tagMessage.successMessage,
                    data: data
                })
            break;
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getTagLivaLogo`, { filepath: filePath })
}

const downloadPdf = (req, res) => {
    let documentFileName = req.query.documentFileName;
    console.log(documentFileName,"REQQQQQQQQ");
  try {
    const __dirname = path.dirname(new URL(import.meta.url).pathname);
    const decodedDirname = decodeURIComponent(__dirname);
    let filePath = path.join(decodedDirname, "../../uploadFolder/") + documentFileName;
    if (filePath.charAt(0) === '\\') {
        filePath = filePath.substring(1);
    }

    // const filePath= 'C:\\Users\\Shivani Tyagi\\Documents\\Project\\grasim\\uploadFolder\\_USER_62_COMPANY_224_1713767063027transaction-certificate (14).pdf'
    console.log(filePath,"dirname",__dirname)
    /*console.log(filePath);*/
    res.status(200).download(filePath); // Set disposition and send it.
  } catch (err) {
    console.log(err);
  }
}

export default {
    patchTags, getTagDispatchDetails, getTags, postTags, updateCertificateName, getTagLivaLogo, getPdfFileName, downloadPdf
}