import forestDAO from "./forestDAO.js";
import { COMMON } from "../../helpers/commonStrings.js";
import ForestDTOMapper from "../../utils/dtoMapper/ForestDTOMapper.js";
import ForestEntityMapper from "../../utils/entityMapper/ForestEntityMapper.js";
import { checkDuplicate, checkIfSomethingExists2 } from "../../helpers/commonFunctions.js";
import { APIError } from "../../utils/api-error.js";
import httpStatus from "http-status";

const getForests = async (action, search, status, pageSize, pageNumber) => {
    if (action === COMMON.DOWNLOAD) {
        const totalRecords = await forestDAO.getTotalForests({ search, status });
        const forests = await forestDAO.getForests({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        const result = forests.map((forest) => new ForestDTOMapper().map(forest))
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await forestDAO.getTotalForests({ search, status });
        const forests = await forestDAO.getForests({ search, status, pageSize, recordStartCount });
        const result = forests.map((forest) => new ForestDTOMapper().map(forest))
        // console.log("TOTAL RECORDS IS", totalRecords)
        return [result, totalRecords]
    }
}

const createForest = async (value) => {
    const isExists = await checkIfSomethingExists2('forest', 'forest_name', value?.forestName)
    if (isExists) {
        throw new APIError(httpStatus.CONFLICT, "Forest already exists.")
    }
    const isDuplicate = await checkDuplicate('forest', 'latitude', 'longitude', value?.latitude, value?.longitude)
    if (isDuplicate) {
        throw new APIError(httpStatus.CONFLICT, "Forest already exists with same latitude and longitude.")
    }
    const forestEntity = new ForestEntityMapper().map(value);
    return await forestDAO.createForest(forestEntity);
}

const updateForestStatus = async (value) => {
    const forestEntity = new ForestEntityMapper().map(value);
    return await forestDAO.updateForestStatus(forestEntity);
}

const getForestPulpMappings = async (action, search, status, pageSize, pageNumber) => {
    if (action === COMMON.DOWNLOAD) {
        const totalRecords = await forestDAO.getTotalForestPulpMappings({ search, status });
        const result = await forestDAO.getForestPulpMappings({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await forestDAO.getTotalForestPulpMappings({ search, status });
        const result = await forestDAO.getForestPulpMappings({ search, status, pageSize, recordStartCount });
        return [result, totalRecords]
    }
}

const createForestPulpMapping = async (value) => {
    const isDuplicate = await checkDuplicate('forest_pulp_mapping', 'forest_id', 'pulp_id', value?.forestId, value?.pulpId)
    if (isDuplicate) {
        throw new APIError(httpStatus.CONFLICT, "Forest-pulp mapping already exists")
    }
    return await forestDAO.createForestPulpMapping(value);
}

const deleteForestPulpMapping = async (value) => {
    return await forestDAO.deleteForestPulpMapping(value);
}

export default {
    getForests,
    createForest,
    updateForestStatus,
    getForestPulpMappings,
    createForestPulpMapping,
    deleteForestPulpMapping
}