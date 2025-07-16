import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const bannerIdValidator = Joi.object().keys({
    bannerId: Joi.number().required()
}).options({ abortEarly: false })

const addBannerValidator = Joi.object().keys({
    // bannerHeader: Joi.string().max(200).required().trim() ,
    bannerHeader: Joi.string().max(1200).allow("")?.trim(),
    bannerId: Joi.number().allow("").default(""),
    // bannerText: Joi.string().max(1200).required().trim() ,
    bannerText: Joi.string().max(1200).allow("")?.trim(),
    startTime: Joi.date().format('YYYY-MM-DD').raw().required().default(null),
    endTime: Joi.date().format('YYYY-MM-DD').raw().required().default(null),
    companyTypeId: Joi.array().items(Joi.number()).required(),
    isVisibleToAll: Joi.number().required(),
    bannerImagePath: Joi.string().required().trim(),
    bannerPriority: Joi.string().required().trim(),  // ADDED A FIELD OF PRIORITY
}).options({ abortEarly: false })

const deleteBannerValidator = Joi.object().keys({
    bannerId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false })

const getBannersValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().default("").allow('').trim(),
    bannerStatus: Joi.string().allow(''),
}).options({ abortEarly: false })

const updateBannerByBannerIdValidator = Joi.object().keys({
    bannerId: Joi.number().required(),
    // bannerHeader: Joi.string().max(200).required().trim()  ,
    bannerHeader: Joi.string().max(1200).allow("")?.trim(),
    // bannerText: Joi.string().max(1200).required().trim()  ,
    bannerText: Joi.string().max(1200).allow("")?.trim(),
    bannerImagePath: Joi.string().allow('').trim(),
    bannerPriority: Joi.string().required().trim(),
    companyTypeId: Joi.array().items(Joi.number()),
    startTime: Joi.date().format('YYYY-MM-DD').raw().required().default(null),
    endTime: Joi.date().format('YYYY-MM-DD').raw().required().default(null),
    isVisibleToAll: Joi.number().required()
}).options({ abortEarly: false })

export default {
    bannerIdValidator,
    addBannerValidator,
    deleteBannerValidator,
    getBannersValidator,
    updateBannerByBannerIdValidator
}