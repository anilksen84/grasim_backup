import BannerEntity from "../../controllers/banner/BannerEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class BannerEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data, userId) {
        const bannerEntity = new BannerEntity()
        bannerEntity.banner_header = data.bannerHeader
        bannerEntity.banner_text = data.bannerText
        bannerEntity.start_time = data.startTime
        bannerEntity.end_time = data.endTime
        bannerEntity.company_type_id = data.companyTypeId
        bannerEntity.is_visible_to_all = data.isVisibleToAll
        bannerEntity.banner_image_path = data.bannerImagePath
        bannerEntity.created_by = userId
        return bannerEntity
    }
}

export default BannerEntityMapper