import express from 'express'
import bannerController from '../../controllers/banner/bannerController.js'

const banner = express.Router()

banner.get("/:id", bannerController.getBannerById)

banner.get("/", bannerController.getBanners)

banner.post("/", bannerController.addBanner)

banner.delete("/:id", bannerController.deleteBanner)

export default banner