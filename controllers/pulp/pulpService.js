import pulpDAO from "./pulpDAO.js";
import { COMMON } from "../../helpers/commonStrings.js";
import PulpDTOMapper from "../../utils/dtoMapper/PulpDTOMapper.js";
import PulpEntityMapper from "../../utils/entityMapper/PulpEntityMapper.js";
import httpStatus from "http-status";
import { checkDuplicate, checkIfSomethingExists2 } from "../../helpers/commonFunctions.js";
import { APIError } from "../../utils/api-error.js";

const getPulps = async (action, search, status, pageSize, pageNumber, entityType) => {
    if (action === COMMON.DOWNLOAD && entityType === COMMON.PULP) {
        const totalRecords = await pulpDAO.getTotalPulps({ search, status });
        const pulps = await pulpDAO.getActivePulps({ search, entityType, "pageSize": totalRecords, "recordStartCount": 0 });
        const result = pulps.map((pulp) => new PulpDTOMapper().map(pulp))
        return [result, totalRecords]
    } else if (action === COMMON.DOWNLOAD) {
        const totalRecords = await pulpDAO.getTotalPulps({ search, status });
        const pulps = await pulpDAO.getPulps({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        const result = pulps.map((pulp) => new PulpDTOMapper().map(pulp))
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await pulpDAO.getTotalPulps({ search, status });
        const pulps = await pulpDAO.getPulps({ search, status, pageSize, recordStartCount });
        const result = pulps.map((pulp) => new PulpDTOMapper().map(pulp))
        // console.log("TOTAL RECORDS IS", totalRecords)
        return [result, totalRecords]
    }
}

const createPulp = async (value) => {
    const isExists = await checkIfSomethingExists2('pulp', 'pulp_name', value?.pulpName);
    if (isExists) {
        throw new APIError(httpStatus.CONFLICT, "Pulp already exists")
    }
    const isDuplicate = await checkDuplicate('pulp', 'latitude', 'longitude', value?.latitude, value?.longitude);
    if (isDuplicate) {
        throw new APIError(httpStatus.CONFLICT, "Pulp already exists with same latitude and longitude.")
    }
    const pulpEntity = new PulpEntityMapper().map(value);
    return await pulpDAO.createPulp(pulpEntity);
}

const updatePulpStatus = async (value) => {
    const pulpEntity = new PulpEntityMapper().map(value);
    return await pulpDAO.updatePulpStatus(pulpEntity);
}

const getPulpFibreMappings = async (action, search, status, pageSize, pageNumber) => {
    if (action === COMMON.DOWNLOAD) {
        const totalRecords = await pulpDAO.getTotalPulpFibreMappings({ search, status });
        const result = await pulpDAO.getPulpFibreMappings({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await pulpDAO.getTotalPulpFibreMappings({ search, status });
        const result = await pulpDAO.getPulpFibreMappings({ search, status, pageSize, recordStartCount });
        return [result, totalRecords]
    }
}

const createPulpFibreMapping = async (value) => {
    const isDuplicate = await checkDuplicate('pulp_fibre_mapping', 'pulp_id', 'fibre_id', value?.pulpId, value?.fibreId)
    if (isDuplicate) {
        throw new APIError(httpStatus.CONFLICT, "Pulp-fibre mapping already exists")
    }
    return await pulpDAO.createPulpFibreMapping(value);
}

const deletePulpFibreMapping = async (value) => {
    return await pulpDAO.deletePulpFibreMapping(value);
}

export default {
    getPulps,
    createPulp,
    updatePulpStatus,
    getPulpFibreMappings,
    createPulpFibreMapping,
    deletePulpFibreMapping
}