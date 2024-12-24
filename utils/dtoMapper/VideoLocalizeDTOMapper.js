import VideoLocalizeDTO from "../../controllers/videos/VideoLocalizeDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";

class  VideoLocalizeDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
    map(data) {
        const videoLocalizeDto = new VideoLocalizeDTO()
        videoLocalizeDto.videoLocalizedId = data.video_localized_id
        videoLocalizeDto.videoName = data.video_name
        videoLocalizeDto.videoUrl = data.video_url
        videoLocalizeDto.videoLanguage = data.video_language
        videoLocalizeDto.videoDesc = data.video_desc
               
        return videoLocalizeDto
    }
    
}

export default VideoLocalizeDTOMapper ;