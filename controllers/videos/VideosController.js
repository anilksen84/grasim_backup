import httpStatus from "http-status";
import videosValidator from "./videosValidator.js";
import { LoggerMessages } from '../../utils/Messages.js';
import { AUDIT } from "../../helpers/commonStrings.js";
import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import VideosService from "./VideosService.js";
import { query } from "express";
import VideosDTOMapper from "../../utils/dtoMapper/VideosDTOMapper.js";
const filePath = fileURLToPath(import.meta.url);




const getVideosByCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} videos`, { filepath: filePath });
    //const companyId = 0
    const { companyId, companyTypeId, userId } = req.user
    const videoSection = req.query.videoSection
    const videoLang = req.query.lang
    const pageSize = req.query.pageSize
    const pageNumber = req.query.pageNumber
    const results = await videosValidator.videoList.validateAsync({ companyKeyid: companyId,companyTypeId:companyTypeId,videoSection:videoSection,videoLang:videoLang,pageNumber:pageNumber,pageSize:pageSize });

    const[data, totalRecords] = await VideosService.getVideosByCompany(results);

    //console.log('data',data)

    const respData = data.map((result) => new VideosDTOMapper().map(result))
    //send response
    res.send({
        error: 0,
        msg: AUDIT.FETCHED_SUCCESS_MESSAGE,
        data: respData,
        totalRecords: totalRecords
    })
    logger.info(`${LoggerMessages.infoMessages.exited} videos`, { filepath: filePath });
}





export default {
    getVideosByCompany
    
}