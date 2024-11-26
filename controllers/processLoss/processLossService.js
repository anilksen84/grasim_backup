import processLossDAO from "./processLossDAO.js"
// TODO : USE ENTITY AND DTO

const getActualProcessLoss = async (result) => {
    // SETTING OFFSET AND PAGE NUMBER
    if(result.pageSize != 0){ 
        const recordEndCount = result.pageNumber * result.pageSize;
        const recordStartCount = recordEndCount - result.pageSize;
        if (result.fromDate == '') {
            // ASSIGNING DATE AS NULL IF EMPTY
            result.fromDate = null
        }
        if (result.toDate == '') {
            result.toDate = null
        }
        const processLoss = await processLossDAO.getActualProcessLoss(result.searchText, result.fromDate, result.toDate, result.pageSize, recordStartCount)
        const totalRecords = await processLossDAO.getTotalCountActualProcessLoss(result.searchText, result.fromDate, result.toDate)
        return [processLoss, totalRecords[0].count]
    }else{
        if (result.fromDate == '') {
            // ASSIGNING DATE AS NULL IF EMPTY
            result.fromDate = null
        }
        if (result.toDate == '') {
            result.toDate = null
        }
        const processLoss = await processLossDAO.getActualProcessLoss(result.searchText, result.fromDate, result.toDate,10000000,1)
        return [processLoss, processLoss.length]
    }
}

const getDefinedProcessLoss = async () => {
    return await processLossDAO.getDefinedProcessLoss()
}

const updateDefinedProcessLoss = async (results) => {
    return await processLossDAO.updateDefinedProcessLoss(results)
}

export default {
    getActualProcessLoss,
    getDefinedProcessLoss,
    updateDefinedProcessLoss
}