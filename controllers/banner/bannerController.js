import bannerService from "./bannerService.js"
import bannerValidator from "./bannerValidator.js"
import { logger } from "../../config/logger.js";
import { LoggerMessages } from "../../utils/Messages.js";
import { fileURLToPath } from "url";
import { BANNERS } from "../../helpers/commonStrings.js";
import BannerDTOMapper from "../../utils/dtoMapper/BannerDTOMapper.js";
import BannerEntityMapper from "../../utils/entityMapper/BannerEntityMapper.js";
const filePath = fileURLToPath(import.meta.url);


const getBannerById = async (req, res) => {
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

const updateBannerByBannerId = async(req, res) => {
        const results = await bannerValidator.updateBannerByBannerIdValidator.validateAsync({bannerId: req.params.bannerId, bannerHeader: req.body.bannerHeader, bannerText: req.body.bannerText, bannerImagePath: req.body.bannerImagePath,companyTypeId: req.body.companyTypeId, startTime: req.body.startTime, endTime: req.body.endTime, isVisibleToAll: req.body.isVisibleToAll})
        console.log("result", results)
        const banner = new BannerEntityMapper().map(results, req.user.userId)
        await bannerService.updateBannerByBannerId(banner);
        res.send(
                {
                    success: true,
                    msg: BANNERS.UPDATED_SUCCESS_MESSAGE,
                    data: 1
                }
            );
}

export default {
    getBannerById,
    addBanner,
    deleteBanner,
    getBanners,
    updateBannerByBannerId
}
