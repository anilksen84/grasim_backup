import express from 'express'
import bannerController from '../../controllers/banner/bannerController.js'
import authHandler from '../../middlewares/authHandler.js'

const banner = express.Router()
banner.use(authHandler.checkTokenValidation)

banner.get("/:bannerId", authHandler.checkAdmin, bannerController.getBannerById)

banner.get("/", authHandler.checkAdmin, bannerController.getBanners)

banner.post("/", authHandler.checkAdmin, bannerController.addBanner)

banner.delete("/:bannerId", authHandler.checkAdmin, bannerController.deleteBanner)

banner.put('/:bannerId', authHandler.checkAdmin, bannerController.updateBannerByBannerId)

export default banner