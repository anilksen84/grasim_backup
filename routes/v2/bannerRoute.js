import express from 'express'
import bannerController from '../../controllers/banner/bannerController.js'
import authHandler from '../../middlewares/authHandler.js'

const banner = express.Router()
banner.use(authHandler.checkTokenValidation)

banner.get("/:bannerId", bannerController.getBannerById)

banner.get("/", bannerController.getBanners)

banner.post("/", bannerController.addBanner)

banner.delete("/:bannerId", bannerController.deleteBanner)

banner.put('/:bannerId', bannerController.updateBannerByBannerId)

export default banner