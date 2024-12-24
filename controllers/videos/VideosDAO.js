import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';
//import axios from "axios";
import https from 'https'


const getTotalrecordCount = async (results) => {

    if(results.companyTypeId == 9) {

        const res = await sequelize.query(`SELECT COUNT(*) from video_localized vl, video_company_access vca , video v
                    WHERE v.video_id = vl.video_id and vl.video_id = vca.video_id and vca.company_type_id = $companyTypeId and vl.video_language = $videoLang and v.video_section = $videoSection
                    and v.is_deleted = 0 and vl.is_deleted = 0 and vca.is_deleted = 0;`, {

            type: QueryTypes.SELECT,
            bind: results
        });
        return res[0].count;

}else{


        const res = await sequelize.query(`SELECT  COUNT(*) from video_localized vl, video_company_access vca , video v
                    WHERE v.video_id = vl.video_id and vl.video_id = vca.video_id and vca.company_type_id = $companyTypeId and vl.video_language = $videoLang and v.video_section = $videoSection
                    and v.is_deleted = 0 and vl.is_deleted = 0 and vca.is_deleted = 0
                    and vca.company_type_id in (select crm.company_role_id from company_roles_mapping crm where crm.company_key_id = $companyKeyid);`, {

            type: QueryTypes.SELECT,
            bind: results
        });
        return res[0].count;
        
}
    
}

const getVideosByCompany = async (results) => {

    if(results.companyTypeId == 9) {

            const res = await sequelize.query(`SELECT DISTINCT(vl.video_localized_id) , v.video_id ,vl.video_name, v.video_meta, v.video_module, vca.sort_num, vl.video_url, vl.video_language, vl.video_desc from video_localized vl, video_company_access vca , video v
                       WHERE v.video_id = vl.video_id and vl.video_id = vca.video_id and vca.company_type_id = $companyTypeId and vl.video_language = $videoLang and v.video_section = $videoSection
                        and v.is_deleted = 0 and vl.is_deleted = 0 and vca.is_deleted = 0
                        order by vca.sort_num asc
                                                LIMIT $pageSize OFFSET $recordStartCount ;`, {

                type: QueryTypes.SELECT,
                bind: results
            });
  
            return res
    }else{


            const res = await sequelize.query(`SELECT  DISTINCT(vl.video_localized_id) ,v.video_id ,vl.video_name, v.video_meta, v.video_module, vca.sort_num, vl.video_url, vl.video_language, vl.video_desc from video_localized vl, video_company_access vca , video v
                        WHERE v.video_id = vl.video_id and vl.video_id = vca.video_id and vca.company_type_id = $companyTypeId and vl.video_language = $videoLang and v.video_section = $videoSection
                        and v.is_deleted = 0 and vl.is_deleted = 0 and vca.is_deleted = 0
                        and vca.company_type_id in (select crm.company_role_id from company_roles_mapping crm where crm.company_key_id = $companyKeyid)
                        group by vl.video_localized_id,v.video_id,vca.sort_num order by vca.sort_num asc
                                                LIMIT $pageSize OFFSET $recordStartCount ;`, {

                type: QueryTypes.SELECT,
                bind: results
            });
    return res;
}
}



export default {
    getVideosByCompany,
    getTotalrecordCount
   
}