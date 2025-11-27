import BannerDTO from "../../controllers/banner/BannerDTO.js";
import IDTOMapper from "./IDTOMapper.js";

class BannerDTOMapper extends IDTOMapper {

    constructor() {
        super()
    }

    map(data) {
        const bannerDTO = new BannerDTO()
        bannerDTO.bannerId = data.banner_id
        bannerDTO.bannerHeader = data.banner_header
        bannerDTO.bannerText = data.banner_text
        bannerDTO.bannerImagePath = data.banner_image_path
        bannerDTO.companyTypeId = data.company_types
        bannerDTO.startTime = data.start_time
        bannerDTO.endTime = data.end_time
        bannerDTO.isVisibleToAll = data.is_visible_to_all
        bannerDTO.isDeleted = data.is_deleted
        bannerDTO.createdDate = data.created_date
        bannerDTO.createdBy = data.created_by
        bannerDTO.modifiedDate = data.modified_date
        bannerDTO.modifiedBy = data.modified_by
        bannerDTO.bannerStatus = data.banner_status
        bannerDTO.bannerPriority = data.banner_priority
        return bannerDTO
    }

}

export default BannerDTOMapper