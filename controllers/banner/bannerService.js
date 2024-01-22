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
    const banners = await bannerDAO.getAllBanners(results.searchText, results.pageSize, recordStartCount)
    const totalRecords = await bannerDAO.getTotalBannersCount(results.searchText)
    return [banners, totalRecords[0].count]
}

const addBanner = async (results) => {
    const result = await sequelize.transaction(async (t) => {
        const id = await getNextIdToInsert("banner_id", "banner");
        results.bannerId = id;
        // PASSING IN TRANSACTION T
        await bannerDAO.addBanner(results, t)
        const companyTypes = results.companyTypeId.split(",")
        for (var i = 0; i < companyTypes.length; i++) {
            // UPDATING THE COMPANY PRODUCT MAP FROM STRING COMPANY_ROLES
            await bannerDAO.updateBannerCompanyProductMap(results.bannerId, companyTypes[i], results.userId, t)
        }
        return id;
    });

    return result
}

const deleteBanner = async (results) => {
    return bannerDAO.deleteBanner(results.bannerId, results.userId);
}

const getBannerByCompanyId = async (results) => {
    const banners = []
    const companyTypeId = await companyDAO.getCompanyTypeIdFromCompanyId(results.companyId)
    if (companyTypeId == null) {
        return new APIError(httpStatus.NOT_FOUND, "NO COMPANY TYPE ID FOUND FOR THE GIVEN COMPANY ID")
    }
    if (companyTypeId == 9) { // IP 
        banners.push(await bannerDAO.getBannersForIntegratedPlayer(results.companyId))
    } else {
        banners.push(await bannerDAO.getBannersByCompanyId(results.companyId))
    }
    return banners;

}

export default {
    getBannerById,
    addBanner,
    deleteBanner,
    getAllBanners,
    getBannerByCompanyId
}