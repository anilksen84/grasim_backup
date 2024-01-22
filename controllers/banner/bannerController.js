import bannerService from "./bannerService.js"
import bannerValidator from "./bannerValidator.js"
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import { BANNERS } from "../../helpers/commonStrings.js";
const filePath = fileURLToPath(import.meta.url);


const getBannerById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBannerById`, { filepath: filePath })
    const results = await bannerValidator.bannerIdValidator.validateAsync({ bannerId: req.params.id })
    const data = await bannerService.getBannerById(results)
    res.send({
        success: true,
        msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
        data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} getBannerById`, { filepath: filePath })
}

const getBanners = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getBanners`, { filepath: filePath })
    const action = req.query;
    if (action.type == 'company') {
        // TODO : EXTRACT COMPANY ID FROM LOGIN INFO
        const data = await bannerService.getBannerByCompanyId(req.body)
        res.send({
            success: true,
            msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
            data: data,
        })
    } else {
        const results = await bannerValidator.getBannersValidator.validateAsync(req.query)
        const [data, totalRecords] = await bannerService.getAllBanners(results)
        res.send({
            success: true,
            msg: BANNERS.FETCHED_SUCCESS_MESSAGE,
            data: data,
            totalRecords: totalRecords
        })
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getBanners`, { filepath: filePath })
}

const addBanner = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addBanner`, { filepath: filePath })
    const results = await bannerValidator.addBannerValidator.validateAsync(req.body);
    await bannerService.addBanner(results)
    res.send({
        success: true,
        msg: BANNERS.ADDED_SUCCESS_MESSAGE,
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} addBanner`, { filepath: filePath })
}

const deleteBanner = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteBanner`, { filepath: filePath })
    const results = await bannerValidator.deleteBannerValidator.validateAsync({ bannerId: req.params.id, userId: req.body.userId });
    await bannerService.deleteBanner(results)
    res.send({
        success: true,
        msg: BANNERS.DELETED_SUCCESS_MESSAGE,
        data: 1
    })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteBanner`, { filepath: filePath })
}

export default {
    getBannerById,
    addBanner,
    deleteBanner,
    getBanners
}
