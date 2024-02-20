import processLossService from "./processLossService.js"
import processLossValidator from "./processLossValidator.js"
import httpStatus from "http-status"
import { logger } from "../../config/logger.js"
import { LoggerMessages } from "../../utils/Messages.js"
import { fileURLToPath } from "url";
import { PROCESS_LOSS } from "../../helpers/commonStrings.js"
const filePath = fileURLToPath(import.meta.url);

const getProcessLoss = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getProcessLoss`, { filepath: filePath })
    const action = req.query
    var result
    if (PROCESS_LOSS.TYPE in action) {
        if (action.type == PROCESS_LOSS.ACTUAL) {
            logger.info(`${LoggerMessages.infoMessages.entered} getActualProcessLoss`, { filepath: filePath })
            const result = await processLossValidator.actualProcessLossValidator.validateAsync({ searchText: req.query.searchText, fromDate: req.query.fromDate, toDate: req.query.toDate, pageSize: req.query.pageSize, pageNumber: req.query.pageNumber })
            const [data, totalRecords] = await processLossService.getActualProcessLoss(result)
            res.status(httpStatus.OK).
                send(
                    {
                        success: true,
                        msg: PROCESS_LOSS.FETCHED_SUCCESS_MESSAGE,
                        data: data,
                        totalRecords: totalRecords
                    }
                );
            logger.info(`${LoggerMessages.infoMessages.exited} getActualProcessLoss`, { filepath: filePath })
        }
        if (action.type == PROCESS_LOSS.DEFINED) {
            logger.info(`${LoggerMessages.infoMessages.entered} getDefinedProcessLoss`, { filepath: filePath })
            const data = await processLossService.getDefinedProcessLoss()
            res.status(httpStatus.OK).
                send(
                    {
                        success: true,
                        msg: PROCESS_LOSS.FETCHED_SUCCESS_MESSAGE,
                        data: data,
                    }
                );
            logger.info(`${LoggerMessages.infoMessages.exited} getDefinedProcessLoss`, { filepath: filePath })
        }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getProcessLoss`, { filepath: filePath })
}

const updateProcessLossValue = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateProcessLossValue`, { filepath: filePath })
    const result = await processLossValidator.updateDefinedProcessLossValidator.validateAsync({ processLossId: req.params.processLossId, processLossValue: req.body.processLossValue })
    await processLossService.updateDefinedProcessLoss(result)
    res.send({
        success: true,
        msg: PROCESS_LOSS.UPDATED_SUCCESS_MESSAGE,
        data: PROCESS_LOSS.UPDATE_SUCCESS_CODE
    })
    logger.info(`${LoggerMessages.infoMessages.exited} updateProcessLossValue`, { filepath: filePath })
}

export default {
    getProcessLoss,
    updateProcessLossValue
}