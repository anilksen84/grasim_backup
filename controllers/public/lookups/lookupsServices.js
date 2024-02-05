import lookupsDAO from './lookupsDAO.js';

const getAllTracerMarketingRegion = async () => {
    const tracerMarketingRegion = await lookupsDAO.getAllTracerMarketingRegion();
    return tracerMarketingRegion;
}

export default {
    getAllTracerMarketingRegion,
}
