import tagDAO from "./tagDAO.js";
// import tagsDao from "./tagsDao.js";
import { TAGS } from "../../helpers/commonStrings.js"
import DispatchTagDTOMapper from "../../utils/dtoMappers/DispatchTagDTOMapper.js"
import TagEntityMapper from "../../utils/entitiesMappers/TagEntityMapper.js";
import { getNextIdToInsert, getIdFunc, getIdList } from "../../helpers/commonFunctions.js"
import DispatchTagEntityMapper from "../../utils/entitiesMappers/DispatchTagEntityMapper.js";
import TagDTOMapper from "../../utils/dtoMappers/TagDTOMapper.js";
//import { Logger } from "../../config/logger.js"

const getRequestTagsEmailUsers = async (value) => {
    value = { "orderId": 3124} // Not req. just added to test the API
    await tagDAO.getRequestTagsEmailUsers(value);
}

const getDispatchTagsEmailUsers = async (value) => {
    value = { "orderId": 3124} // Not req. just added to test the API
    await tagDAO.getDispatchTagsEmailUsers(value);
}

const acknowledgeTagRequest = async (value) => {
    await tagDAO.acknowledgeTagRequest(value);
}

const shortCloseTagRequest = async (value) => {
    await tagDAO.shortCloseTagRequest(value);
}

const saveTagImage = async (value) => {
    await tagDAO.saveTagImage(value);
}

const declineTagRequest = async (value) => {
    await tagDAO.declineTagRequest(value);
}

const getTagDispatchDetails = async (value) => {
    const tagDispatchDetails = await tagDAO.getTagDispatchDetails(value);
    const tagDispatchDetailsDTO = tagDispatchDetails.map((item) => new DispatchTagDTOMapper().map(item))
    return tagDispatchDetailsDTO;
}

const getTags = async ( action, fromDate = '', toDate = '', searchText ='', pageSize=12 , pageNumber=1 ) => {
    if( action === TAGS.DOWNLOAD) {
        const totalRecords = await tagDAO.getTotalTags({ searchText, fromDate, toDate });
        const tags = await tagDAO.getTagsDownload({ searchText, fromDate, toDate, "pageSize":totalRecords , "recordStartCount":0 });
        const result = tags.map((tag) => new TagDTOMapper().map(tag))
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await tagDAO.getTotalTags({ searchText, fromDate, toDate });
        const tags = await tagDAO.getTags({ searchText, fromDate, toDate, pageSize , recordStartCount });
        const result = tags.map((tag) => new TagDTOMapper().map(tag))
        // console.log("TOTAL RECORDS IS", totalRecords)
        return [result, totalRecords]
    }
}

const dispatchTag = async (value) => {
    value.dispatchId = await getNextIdToInsert("dispatch_id","tagging_dispatch_info");
    const dispatchTagEntity = new DispatchTagEntityMapper().map(value);
    dispatchTagEntity.liva_id = value.livaId;
     const orderId = await getIdFunc("order_id","tagging_request","tag_id",dispatchTagEntity.tag_id);
     const brandCompanyId = await getIdFunc("order_company_key_id","orders","order_id",orderId);
     const supplierCompanyId = await getIdFunc("supplier_company_key_id","orders","order_id",orderId);
     await tagDAO.dispatchTag(dispatchTagEntity);
     const supplierCompanyName = await getIdFunc("company_name","vw_companies","company_key_id",supplierCompanyId);
     const orderCompanyName = await getIdFunc("company_name","vw_companies","company_key_id",brandCompanyId);
     const purchaseOrder = await getIdFunc("order_number","tagging_request","tag_id",dispatchTagEntity.tag_id);
     const contactName = await getIdFunc("contact_name","tagging_request","tag_id",dispatchTagEntity.tag_id);
     return { dispatchId: value.dispatchId, supplierCompanyName, orderCompanyName, purchaseOrder, contactName }
}

const createTagRequest = async (value) => {
    value.tagId = await getNextIdToInsert("tag_id","tagging_request");
    value.brandCompanyKeyId = await getIdFunc("order_company_key_id","orders","order_id",value.orderId); 
    value.assetId = await getIdFunc("asset_id","orders","order_id",value.orderId); 
    const tagEntity = new TagEntityMapper().map(value); 
    console.log("TAGENTITY",tagEntity);
    await tagDAO.createTagRequest(tagEntity)
    const supplierCompanyId = await getIdFunc("supplier_company_key_id","orders","order_id",value.orderId); 
    const supplierCompanyName = await getIdFunc("company_name","vw_companies","company_key_id",supplierCompanyId); 
    const orderCompanyName = await getIdFunc("company_name","vw_companies","company_key_id",value.brandCompanyKeyId); 
    return { tagId: value.tagId, supplierCompanyId, supplierCompanyName, orderCompanyName }
}

const getTagsByCompany = async ( companyKeyId, fromDate = '', toDate = '', searchText ='', pageSize=12 , pageNumber=1 ) => {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const userIdList = await getIdList("user_id","users","company_key_id",companyKeyId)
        const result = await tagDAO.getTagsByCompany({ searchText, fromDate, toDate, pageSize , recordStartCount, userIdList });
        const totalRecords = await tagDAO.getTotalTagsByCompany({ searchText, fromDate, toDate, pageSize , recordStartCount, userIdList });
        // const result = tags.filter(tag => 
        //      userIdList.includes(tag.created_by));
        const tags = result.map((item) => new TagDTOMapper().map(item))
        return [tags, totalRecords[0].count]
}

// Service to update the FPT GPT Report name in the tagging table
const updateFptGptReportName = async (values) => {
    const resp = await tagDAO.updateFptGptReportName(values);
    return resp;
  }

// Service to update the Tracer Certificate name in the tagging table
const updateTracerCertificateName = async (values) => {
    const resp = await tagDAO.updateTracerCertificateName(values);
    return resp;
  }

const getTagLivaLogo = async (values) => {
    return await tagDAO.getTagLivaLogo(values);
}

const getFptGptReportName = async (values) => {
    return await tagDAO.getFptGptReportName(values);
}

const getTracerCertificateName = async (values) => {
    return await tagDAO.getTracerCertificateName(values);
}

export default {
    acknowledgeTagRequest, shortCloseTagRequest, saveTagImage, declineTagRequest, getTagDispatchDetails, getTags, getRequestTagsEmailUsers,
    getDispatchTagsEmailUsers, dispatchTag, createTagRequest, getTagsByCompany, updateFptGptReportName, updateTracerCertificateName, getTagLivaLogo,
    getFptGptReportName, getTracerCertificateName
}