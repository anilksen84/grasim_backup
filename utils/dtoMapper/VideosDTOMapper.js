import VideosDTO from "../../controllers/videos/VideosDTO.js";
import VideoLocalizeDTOMapper from "./VideoLocalizeDTOMapper.js"
import IDTOMapper from "./IDTOMapper.js";


class  VideosDTOMapper extends IDTOMapper{
    constructor() {
        super()
    }

    map(videosData){
        const videoDto = new VideosDTO()
        videoDto.videoId = videosData.video_id;
        videoDto.videoMeta = videosData.video_meta;
        videoDto.createdDate = videosData.created_date;
        videoDto.videoSection = videosData.video_section;
        videoDto.videoModule = videosData.video_module;
       
       if(videosData.video_localized_id != undefined){
                const videoArray = [ {video_localized_id:videosData.video_localized_id, video_name:videosData.video_name, video_url:videosData.video_url, video_language:videosData.video_language, video_desc:videosData.video_desc}]
                    videoDto.videoLocalized = videoArray.map((video) => new VideoLocalizeDTOMapper().map(video))
            } else {
                videoDto.videoLocalized = []
            }
        return videoDto;
    }
    
}

export default VideosDTOMapper