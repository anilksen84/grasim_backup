import BannerEntity from "../../controllers/banner/BannerEntity.js";
import IDTOMapper from "../dtoMapper/IDTOMapper.js";

class BannerEntityMapper extends IDTOMapper {
    constructor() {
        super()
    }

    map(data, userId) {
        const bannerEntity = new BannerEntity()
        bannerEntity.banner_id = data.bannerId
        bannerEntity.banner_header = data.bannerHeader
        bannerEntity.banner_text = data.bannerText
        bannerEntity.start_time = data.startTime
        bannerEntity.end_time = data.endTime
        bannerEntity.company_type_id = data.companyTypeId
        bannerEntity.is_visible_to_all = data.isVisibleToAll
        bannerEntity.banner_image_path = data.bannerImagePath
        bannerEntity.modified_by = userId
        bannerEntity.created_by = userId
        bannerEntity.banner_priority = data.bannerPriority
        return bannerEntity
    }
}

export default BannerEntityMapper