import VideoLocalizeDTO from "../../controllers/videos/VideoLocalizeDTO.js";
import IDTOMapper from "./IDTOMapper.js";
import { qtyCheck } from "../../helpers/commonFunctions.js";
import 'dotenv'

const BLOB_ACCOUNT = process.env.BLOB_ACCOUNT
const BLOB_CONTAINER = process.env.BLOB_CONTAINER
const BLOB_SAS = process.env.BLOB_SAS

class  VideoLocalizeDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }
 
    map(data) {
        const videoLocalizeDto = new VideoLocalizeDTO()
        videoLocalizeDto.videoLocalizedId = data.video_localized_id
        videoLocalizeDto.videoName = data.video_name
        videoLocalizeDto.videoUrl = `https://${BLOB_ACCOUNT}.blob.core.windows.net/${BLOB_CONTAINER}/video/${data.video_url}?${BLOB_SAS}`
        videoLocalizeDto.videoLanguage = data.video_language
        videoLocalizeDto.videoDesc = data.video_desc
               
        return videoLocalizeDto
    }
    
}

export default VideoLocalizeDTOMapper ;