import bannerService from "./bannerService.js"
import bannerValidator from "./bannerValidator.js"
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import { BANNER_PRIORITY, BANNERS } from "../../helpers/commonStrings.js";
import BannerDTOMapper from "../../utils/dtoMapper/BannerDTOMapper.js";
import BannerEntityMapper from "../../utils/entityMapper/BannerEntityMapper.js";
import httpStatus from "http-status";
const filePath = fileURLToPath(import.meta.url);


const getBannerById = async (req, res) => {
    // 1) ADDED FIELD OF PRIORITY
    logger.info(`${LoggerMessages.infoMessages.entered} getBannerById`, { filepath: filePath })
    const results = await bannerValidator.bannerIdValidator.validateAsync({ bannerId: req.params.bannerId })
    const data = await bannerService.getBannerById(results)
    const banners = data.map((banner) => new BannerDTOMapper().map(banner))
    res.send({
        success: true,
        msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
        data: banners
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBannerById`, { filepath: filePath })
}

const getBanners = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBanners`, { filepath: filePath })
    const action = req.query;
    if (action.type == 'company') {

        // LIST THE LIVE BANNERS FOR THE LOGGED IN USERS ACCORDING TO THE COMPANY-TYPE-ID
        // ADDED A CONDITION TO SEND THE BANNERS ON THE BASIS OF PRIORITY
        logger.info(`${LoggerMessages.infoMessages.entered} getBannersByCompanyId`, { filepath: filePath })
        const data = await bannerService.getBannerByCompanyId(req.user)
        const banners = data.map((banner) => new BannerDTOMapper().map(banner))
        res.send({
            success: true,
            msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
            data: banners,
        })
        logger.info(`${LoggerMessages.infoMessages.exited} getBannersByCompanyId`, { filepath: filePath })
    } else {
        const results = await bannerValidator.getBannersValidator.validateAsync(req.query)

        // ALL BANNER FUNCTION TO LIST ALL THE BANNERS FOR THE ADMIN USERS
        // ADDED A FIELD OF PRIORITY TO DISPLAY ON THE CARDS/TABLE.
        const [data, totalRecords] = await bannerService.getAllBanners(results)
        const banners = data.map((banner) => new BannerDTOMapper().map(banner))
        res.send({
            success: true,
            msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
            data: banners,
            totalRecords: totalRecords
        })
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getBanners`, { filepath: filePath })
}

const addBanner = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addBanner`, { filepath: filePath })
    const results = await bannerValidator.addBannerValidator.validateAsync(req.body);
    const banner = new BannerEntityMapper().map(results, req.user.userId)
    console.log("Banner ", banner)
    // TODO : FUNCTION TO ADD/ CREATE A BANNER
    //  FUNCTION TO CHECK IF THERE EXIST ANY BANNER WITH THE SAME PRIORITY AND END DATE GREATER THAN THE NEW BANNERS START DATE.
    //  IN CASE BANNER IS FOUND RETURN 412 ERROR AND THE CONFLICTING BANNER
    const checkBannerExist = await bannerService.getBannerWithSamePriorityAndEndDate(banner.banner_priority, banner.start_time, banner.end_time)
    const bannersDTO = checkBannerExist.map((b) => new BannerDTOMapper().map(b))
    if (checkBannerExist.length > 0) {
        res.status(412).send({
            success: false,
            msg: BANNERS.ALREADY_EXIST,
            data: bannersDTO
        })
        return
    }
    await bannerService.addBanner(banner)
    res.send({
        success: true,
        msg: BANNERS.ADDED_SUCCESS_MESSAGE,
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} addBanner`, { filepath: filePath })
}

const deleteBanner = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteBanner`, { filepath: filePath })
    const results = await bannerValidator.deleteBannerValidator.validateAsync({ bannerId: req.params.bannerId, userId: req.user.userId });
    await bannerService.deleteBanner(results)
    res.send({
        success: true,
        msg: BANNERS.DELETED_SUCCESS_MESSAGE,
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteBanner`, { filepath: filePath })
}

const updateBannerByBannerId = async (req, res) => {
    console.log("req.body ", req.body.bannerPriority)
    const results = await bannerValidator.updateBannerByBannerIdValidator.validateAsync({ bannerId: req.params.bannerId, bannerHeader: req.body.bannerHeader, bannerText: req.body.bannerText, bannerImagePath: req.body.bannerImagePath, companyTypeId: req.body.companyTypeId, startTime: req.body.startTime, endTime: req.body.endTime, isVisibleToAll: req.body.isVisibleToAll, bannerPriority: req.body.bannerPriority })
    const banner = new BannerEntityMapper().map(results, req.user.userId)
    //  FUNCTION TO ADD/ CREATE A BANNER
    //  FUNCTION TO CHECK IF THERE EXIST ANY BANNER WITH THE SAME PRIORITY AND END DATE GREATER THAN THE NEW BANNERS START DATE.
    //  IN CASE BANNER IS FOUND RETURN 412 ERROR AND THE CONFLICTING BANNER
    const checkBannerExist = await bannerService.getBannerWithSamePriorityAndEndDate(banner.banner_priority, banner.start_time, banner.end_time)
    const bannersDTO = checkBannerExist.map((b) => new BannerDTOMapper().map(b))
    if (checkBannerExist.length > 0 && checkBannerExist[0].banner_id != banner.banner_id) {
        res.status(412).send({
            success: false,
            msg: BANNERS.ALREADY_EXIST,
            data: bannersDTO
        })
        return
    }
    await bannerService.updateBannerByBannerId(banner);
    res.send(
        {
            success: true,
            msg: BANNERS.UPDATED_SUCCESS_MESSAGE,
            data: 1
        }
    );
}

// GETTING THE LIST OF PRIORITY FROM A CONSTANT FILE OR CONSTANT ARRAY
const getBannerPriorityList = async (req, res) => {
    res.send({
        success: true,
        msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
        data: BANNER_PRIORITY
    })
}

export default {
    getBannerById,
    addBanner,
    deleteBanner,
    getBanners,
    updateBannerByBannerId,
    getBannerPriorityList
}
