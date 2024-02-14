import BannerDTO from "../../controllers/banner/BannerDTO";
import IDTOMapper from "./IDTOMapper";

class BannerDTOMapper extends IDTOMapper {

    constructor() {
        super()
    }
    // banner_id
    // banner_header
    // banner_text
    // banner_image_path
    // company_type_id
    // start_time
    // end_time
    // is_visible_to_all
    // is_deleted
    // created_date
    // created_by
    // modified_date
    // modified_by 

    map(data) {
        const bannerDTO = new BannerDTO()
        bannerDTO.bannerId = data.banner_id
        bannerDTO.bannerHeader = data.banner_header

    }

}