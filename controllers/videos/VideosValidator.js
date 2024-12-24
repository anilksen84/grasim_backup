import Joi from 'joi';
// import JoiDate from'@joi/date';



const videoList = Joi.object().keys({
    companyKeyid : Joi.number().required(),
    companyTypeId : Joi.number().required(),
    videoLang: Joi.string().required(),
    videoSection: Joi.string().allow(''),    
    pageSize : Joi.number().required(),
    pageNumber: Joi.number().required(),
}).options({abortEarly: false});

const createVideo = Joi.object().keys({
    videoName : Joi.number().required(),
    videoMeta : Joi.number().required(),
    videoUrl: Joi.string().required(),
    videoSection: Joi.string().required(),    
    companyRolesIds: Joi.array().required(),
}).options({abortEarly: false});



export default {
    videoList,
    createVideo
}