import { getNextIdToInsert } from "../../helpers/commonFunctions.js";
import bannerDAO from "./bannerDAO.js"
import sequelize from "../../config/config.js";
import companyDAO from "../company/companyDAO.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from "http-status"


const getBannerById = async (results) => {
    return bannerDAO.getBannerById(results.bannerId)
}

const getAllBanners = async (results) => {
    const recordEndCount = results.pageNumber * results.pageSize; // SETTING END COUNT
    const recordStartCount = recordEndCount - results.pageSize; // GETTING START COUNT FROM START COUNT
    const banners = await bannerDAO.getAllBanners(results.searchText, results.pageSize, recordStartCount, results.bannerStatus)
    const totalRecords = await bannerDAO.getTotalBannersCount(results.searchText, results.bannerStatus)
    return [banners, totalRecords[0].count]
}

const addBanner = async (results) => {
    const result = await sequelize.transaction(async (t) => {
        const id = await getNextIdToInsert("banner_id", "banner");
        results.banner_id = id;
        // PASSING IN TRANSACTION T
        await bannerDAO.addBanner(results, t)
        const companyTypes = results.company_type_id
        // 
        let id1 = await getNextIdToInsert("banner_company_type_map_id", 'banner_company_type_map')
        for (let i = 0; i < companyTypes.length; i++) {
            id1 += i
            await bannerDAO.insertBannerCompanyTypeMap({ banner_company_type_map_id: id1, banner_id: results.banner_id, company_type_id: companyTypes[i], created_by: results.created_by }, t)
        }
        return id;
    });

    return result
}

const deleteBanner = async (results) => {
    return bannerDAO.deleteBanner(results.bannerId, results.userId);
}

const getBannerByCompanyId = async (results) => {
    if (results.companyTypeId == 9) { // IP 
        return await bannerDAO.getBannersForIntegratedPlayer(results.companyId)
    } else {
        return await bannerDAO.getBannersByCompanyId(results.companyTypeId)
    }
}

// QUERY TO FIND BANNER WITH THE SAME PRIORITY AND HAVING END TIME GREATER THAN THE NEW BANNER START TIME
const getBannerWithSamePriorityAndEndDate = async (priority, startTime, endTime) => {
    const results = await bannerDAO.getBannerWithSamePriorityAndEndDate(priority, startTime, endTime)
    return results;
}

const updateBannerByBannerId = async (results) => {
    await sequelize.transaction(async (t) => {
        await bannerDAO.updateBannerByBannerId(results, t)
        const companyTypes = results.company_type_id
        let id = await getNextIdToInsert("banner_company_type_map_id", 'banner_company_type_map')
        for (let i = 0; i < companyTypes.length; i++) {
            id += i
            await bannerDAO.insertBannerCompanyTypeMap({ banner_company_type_map_id: id, banner_id: results.banner_id, company_type_id: companyTypes[i], created_by: results.created_by }, t)
        }
    });
}

export default {
    getBannerById,
    addBanner,
    deleteBanner,
    getAllBanners,
    getBannerByCompanyId,
    updateBannerByBannerId,
    getBannerWithSamePriorityAndEndDate
}