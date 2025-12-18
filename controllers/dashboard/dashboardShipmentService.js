import { APIError } from "../../utils/api-error.js"
import dashboardDAO from './dashboardDAO.js'
import dashboardNewDAO from "./dashboardNewDAO.js";
import dashboardOrdersDAO from "./dashboardOrdersDAO.js";
import httpStatus from 'http-status'
import sequelize from "../../config/config.js";
import orderStatusMapper from "../../utils/dtoMapper/dashboardOrderStatusDTOMapper.js"
import shipmentStatusMapper from "../../utils/dtoMapper/dashboardShipmentStatusDTOMapper.js"
import topBuyerSellerDTOMapper from '../../utils/dtoMapper/topBuyerSellerDTOMapper.js';
import birlaWiseCountMapper from "../../utils/dtoMapper/dashboardBirlaWiseCountDTOMapper.js"
import stockDTO from './stockDTO.js';
import stockDTOMapper from '../../utils/dtoMapper/stockDTOMapper.js';
import CompanyDTOMapper from '../../utils/dtoMapper/CompanyDTOMapper.js';
import GeoDashboardDTOMapper from "../../utils/dtoMapper/GeoDashoardDTOMapper.js";


// the below function is used to fetch totalDispatched shipments, 
const getDispatchedShipmentsRecords = async (results) => {
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    const getTotalDispatchedShipments = await dashboardDAO.getTotalDispatchedShipmentsStatus(results)
    const totalSellerCount = await dashboardDAO.uniqueSellerCount(results)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.getDispatchShipmentsknitsStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.getDispatchShipmentsWovenStatus(results)
    //const birlaWiseCount = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCountDispatchedShipments(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitCountDispatchedShipments(results)
    const totalNaStatus = await dashboardDAO.getDispatchShipmentsNaStatus(results)

    

    //console.log('birlawiseKnitsCount',birlawiseKnitsCount)
    //console.log('totalKnitsStatus',totalKnitsStatus)
    const obj7 = getTotalDispatchedShipments.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj1 = totalSellerCount.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj4 = birlaWiseCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj5 = birlawiseKnitsCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj6 = birlaWiseWovenCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj11 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    Object.keys(obj1).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj1[key] };
        } else {
            obj7[key] = obj1[key];
        }
    });

    Object.keys(obj2).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj2[key] };
        } else {
            obj7[key] = obj2[key];
        }
    });

    Object.keys(obj3).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj3[key] };
        } else {
            obj7[key] = obj3[key];
        }
    });

    Object.keys(obj11).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj11[key] };
        } else {
            obj7[key] = obj11[key];
        }
    });

  
//console.log('obj7',obj7)
    const shipmentDTO = Object.values(obj7).map(ship => new shipmentStatusMapper().map(ship));
   // const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
   // const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
  //  const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
    const shipmentStatusCount = shipmentDTO.reduce((acc, item) => {
        const [key, value] = Object.entries(item)[0];
        acc[key] = value;
        return acc;
      }, {});

    // const birlaStatusCount = birlaCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

    //   const birlaKnitStatusCount = birlaKnitCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

    //   const birlaWovenStatusCount = birlaWovenCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

      shipmentStatusCount['totalDispatchedShipments']['description'] = 'totalDispatchedShipments';
      shipmentStatusCount['acceptedShipments']['description'] = 'acceptedShipments';
      shipmentStatusCount['shippedShipments']['description'] = 'shippedShipments';
      shipmentStatusCount['cancelled']['description'] = 'cancelled';
      shipmentStatusCount['rejected']['description'] = 'rejected';


   
const transformedTotalDispatchedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'TotalDispatchedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedShippedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'ShippedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedAcceptedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'AcceptedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2TotalDispatchedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'TotalDispatchedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2AcceptedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'AcceptedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     // return acc;
    }
    return acc;
    }, {})
  ];

  const transformed2ShippedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'ShippedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      //return acc;
    }
    return acc;
    }, {})
  ];

const graphData = await dashboardDAO.getDispatchShipmentsGraphData(results)
console.log('wechecking',birlawiseKnitsCount[0].status)
const groupedData = {};

graphData.forEach(
  ({
    status,
    order_month,
    total_shipments,
    knit_count,
    knit_volume,
    woven_count,
    woven_volume,
    na_count,
    na_volume
  }) => {
    if (!groupedData[status]) {
      groupedData[status] = { years: {} };
    }

    groupedData[status].years[order_month] = {
      total_count: Number(total_shipments),
      total_knits: Number(knit_count),
      knits_volume: knit_volume,
      total_woven: Number(woven_count),
      woven_volume: woven_volume,
      total_na: Number(na_count),
      volume_na: na_volume
    };

            if (status === "TotalDispatchedShipments") {
              groupedData[status].birlaFibreKnitsVolume = transformedTotalDispatchedShipments[0];
              groupedData[status].birlaFibreWovenVolume = transformed2TotalDispatchedShipments[0]
            } 
            if (status === "ShippedShipments") {
                groupedData[status].birlaFibreKnitsVolume = transformedShippedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2ShippedShipments[0]
            }
            if (status === "AcceptedShipments") {
                groupedData[status].birlaFibreKnitsVolume = transformedAcceptedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2AcceptedShipments[0]
            }
           // if (order_status === "Cancelled") {
               // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
               // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
           // }
  }
);

const birlaWiseCountWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)

const groupedDataBirlaWise = {};

birlaWiseCountWithKintsWoven.forEach(({ product_classification,total_fibre_count, time_bucket,birla_fibre_name }) => {
  if (!groupedDataBirlaWise[product_classification]) {
    groupedDataBirlaWise[product_classification] = {};
  }

  groupedDataBirlaWise[product_classification][time_bucket] = {
    total_fibre_count: Number(total_fibre_count),
    birla_fibre_name: birla_fibre_name,
   
  };
});


// Merge birlaWiseCount into groupedData
Object.keys(groupedDataBirlaWise).forEach(order_status => {
    // skip if birlaWiseCount[order_status] is undefined
    if (!groupedDataBirlaWise[order_status]) return;
  
    // ensure status exists in groupedData
    if (!groupedData[order_status]) {
      groupedData[order_status] = { years: {} };
    }
  
    Object.keys(groupedDataBirlaWise[order_status]).forEach(year => {
      // ensure year exists in groupedData
      if (!groupedData[order_status].years[year]) {
        groupedData[order_status].years[year] = {};
      }
  
      // attach fibre counts
      groupedData[order_status].years[year].birlaFibreCounts =
      groupedDataBirlaWise[order_status][year];
    });
  });






    return {
        cardData:shipmentStatusCount,
        graphData:groupedData,
       // birlaWiseCount:birlaStatusCount,
       // birlawiseKnitsCount:birlaKnitStatusCount,
        //birlaWiseWovenCount:birlaWovenStatusCount,
      };
}


const getReceivedShipmentsRecords = async (results) => {
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    const getTotalDispatchedShipments = await dashboardDAO.getTotalDispatchedShipmentsStatus(results)
    const totalSellerCount = await dashboardDAO.uniqueSellerCount(results)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.getDispatchShipmentsknitsStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.getDispatchShipmentsWovenStatus(results)
    //const birlaWiseCount = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCountDispatchedShipments(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitCountDispatchedShipments(results)
    const totalNaStatus = await dashboardDAO.getDispatchShipmentsNaStatus(results)

    

    //console.log('birlawiseKnitsCount',birlawiseKnitsCount)
    //console.log('totalKnitsStatus',totalKnitsStatus)
    const obj7 = getTotalDispatchedShipments.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj1 = totalSellerCount.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj4 = birlaWiseCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj5 = birlawiseKnitsCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj6 = birlaWiseWovenCount.reduce((acc, curr) => {
        acc[curr.birla_fibre_name] = curr;
        return acc;
    }, {});

    const obj11 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    Object.keys(obj1).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj1[key] };
        } else {
            obj7[key] = obj1[key];
        }
    });

    Object.keys(obj2).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj2[key] };
        } else {
            obj7[key] = obj2[key];
        }
    });

    Object.keys(obj3).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj3[key] };
        } else {
            obj7[key] = obj3[key];
        }
    });

    Object.keys(obj11).forEach(key => {
        if (obj7[key]) {
            obj7[key] = { ...obj7[key], ...obj11[key] };
        } else {
            obj7[key] = obj11[key];
        }
    });

  
//console.log('obj7',obj7)
    const shipmentDTO = Object.values(obj7).map(ship => new shipmentStatusMapper().map(ship));
   // const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
   // const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
  //  const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
    const shipmentStatusCount = shipmentDTO.reduce((acc, item) => {
        const [key, value] = Object.entries(item)[0];
        acc[key] = value;
        return acc;
      }, {});

    // const birlaStatusCount = birlaCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

    //   const birlaKnitStatusCount = birlaKnitCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

    //   const birlaWovenStatusCount = birlaWovenCountDTO.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

      shipmentStatusCount['totalDispatchedShipments']['description'] = 'totalDispatchedShipments';
      shipmentStatusCount['acceptedShipments']['description'] = 'acceptedShipments';
      shipmentStatusCount['shippedShipments']['description'] = 'shippedShipments';
      shipmentStatusCount['cancelled']['description'] = 'cancelled';
      shipmentStatusCount['rejected']['description'] = 'rejected';


   
const transformedTotalDispatchedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'TotalDispatchedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedShippedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'ShippedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedAcceptedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'AcceptedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2TotalDispatchedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'TotalDispatchedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2AcceptedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'AcceptedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     // return acc;
    }
    return acc;
    }, {})
  ];

  const transformed2ShippedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'ShippedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      //return acc;
    }
    return acc;
    }, {})
  ];

const graphData = await dashboardDAO.getDispatchShipmentsGraphData(results)
console.log('wechecking',birlawiseKnitsCount[0].status)
const groupedData = {};

graphData.forEach(
  ({
    status,
    order_month,
    total_shipments,
    knit_count,
    knit_volume,
    woven_count,
    woven_volume,
    na_count,
    na_volume
  }) => {
    if (!groupedData[status]) {
      groupedData[status] = { years: {} };
    }

    groupedData[status].years[order_month] = {
      total_count: Number(total_shipments),
      total_knits: Number(knit_count),
      knits_volume: knit_volume,
      total_woven: Number(woven_count),
      woven_volume: woven_volume,
      total_na: Number(na_count),
      volume_na: na_volume
    };

            if (status === "TotalDispatchedShipments") {
              groupedData[status].birlaFibreKnitsVolume = transformedTotalDispatchedShipments[0];
              groupedData[status].birlaFibreWovenVolume = transformed2TotalDispatchedShipments[0]
            } 
            if (status === "ShippedShipments") {
                groupedData[status].birlaFibreKnitsVolume = transformedShippedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2ShippedShipments[0]
            }
            if (status === "AcceptedShipments") {
                groupedData[status].birlaFibreKnitsVolume = transformedAcceptedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2AcceptedShipments[0]
            }
           // if (order_status === "Cancelled") {
               // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
               // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
           // }
  }
);

const birlaWiseCountWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)

const groupedDataBirlaWise = {};

birlaWiseCountWithKintsWoven.forEach(({ product_classification,total_fibre_count, time_bucket,birla_fibre_name }) => {
  if (!groupedDataBirlaWise[product_classification]) {
    groupedDataBirlaWise[product_classification] = {};
  }

  groupedDataBirlaWise[product_classification][time_bucket] = {
    total_fibre_count: Number(total_fibre_count),
    birla_fibre_name: birla_fibre_name,
   
  };
});


// Merge birlaWiseCount into groupedData
Object.keys(groupedDataBirlaWise).forEach(order_status => {
    // skip if birlaWiseCount[order_status] is undefined
    if (!groupedDataBirlaWise[order_status]) return;
  
    // ensure status exists in groupedData
    if (!groupedData[order_status]) {
      groupedData[order_status] = { years: {} };
    }
  
    Object.keys(groupedDataBirlaWise[order_status]).forEach(year => {
      // ensure year exists in groupedData
      if (!groupedData[order_status].years[year]) {
        groupedData[order_status].years[year] = {};
      }
  
      // attach fibre counts
      groupedData[order_status].years[year].birlaFibreCounts =
      groupedDataBirlaWise[order_status][year];
    });
  });






    return {
        cardData:shipmentStatusCount,
        graphData:groupedData,
       // birlaWiseCount:birlaStatusCount,
       // birlawiseKnitsCount:birlaKnitStatusCount,
        //birlaWiseWovenCount:birlaWovenStatusCount,
      };
}




export default {
   
    getDispatchedShipmentsRecords,
    getReceivedShipmentsRecords,
   
}