import birlaFibreDAO from "./birlaFibreDAO.js";
import { COMMON } from "../../helpers/commonStrings.js";
import BirlaFibreDTOMapper from "../../utils/dtoMapper/BirlaFibreDTOMapper.js";
import BirlaFibreEntityMapper from "../../utils/entityMapper/BirlaFibreEntityMapper.js";
import { getNextIdToInsert } from "../../helpers/commonFunctions.js";
import { checkIfSomethingExists2 } from "../../helpers/commonFunctions.js";

const getBirlaFibres = async (action, search, status, pageSize, pageNumber) => {
    if (action === COMMON.DOWNLOAD) {
        const totalRecords = await birlaFibreDAO.getTotalBirlaFibres({ search, status });
        const birlaFibres = await birlaFibreDAO.getBirlaFibres({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        const result = birlaFibres.map((birlaFibre) => new BirlaFibreDTOMapper().map(birlaFibre))
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await birlaFibreDAO.getTotalBirlaFibres({ search, status });
        const birlaFibres = await birlaFibreDAO.getBirlaFibres({ search, status, pageSize, recordStartCount });
        const result = birlaFibres.map((birlaFibre) => new BirlaFibreDTOMapper().map(birlaFibre))
        // console.log("TOTAL RECORDS IS", totalRecords)
        return [result, totalRecords]
    }
}

const createBirlaFibre = async (value) => {
    const isDuplicate = await checkIfSomethingExists2('birla_fibre_names', 'birla_fibre_name', value?.birlaFibreName)
    if (isDuplicate) {
        throw new APIError(httpStatus.CONFLICT, "Birla Fibre Name already exists")
    }
    const birlaFibreEntity = new BirlaFibreEntityMapper().map(value);
    birlaFibreEntity.id = await getNextIdToInsert("id", "birla_fibre_names");
    return await birlaFibreDAO.createBirlaFibre(birlaFibreEntity);
}

const updateBirlaFibreStatus = async (value) => {
    const birlaFibreEntity = new BirlaFibreEntityMapper().map(value);
    return await birlaFibreDAO.updateBirlaFibreStatus(birlaFibreEntity);
}

const getFibrePulpMappings = async (action, search, status, pageSize, pageNumber) => {
    if (action === COMMON.DOWNLOAD) {
        const totalRecords = await birlaFibreDAO.getTotalFibrePulpMappings({ search, status });
        const result = await birlaFibreDAO.getFibrePulpMappings({ search, status, "pageSize": totalRecords, "recordStartCount": 0 });
        return [result, totalRecords]
    } else {
        const recordEndCount = pageNumber * pageSize; // SETTING END COUNT
        const recordStartCount = recordEndCount - pageSize; // GETTING START COUNT FROM END COUNT
        const totalRecords = await birlaFibreDAO.getTotalFibrePulpMappings({ search, status });
        const result = await birlaFibreDAO.getFibrePulpMappings({ search, status, pageSize, recordStartCount });
        return [result, totalRecords]
    }
}

export default {
    getBirlaFibres,
    createBirlaFibre,
    updateBirlaFibreStatus,
    getFibrePulpMappings,
}