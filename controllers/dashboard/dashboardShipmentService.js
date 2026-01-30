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

import GeoDashboardDTOMapper from "../../utils/dtoMapper/GeoDashoardDTOMapper.js";

import dashboardShipmentDAO from "./dashboardShipmentDAO.js";


// the below function is used to fetch totalDispatched shipments, 
const getDispatchedShipmentsRecords = async (results) => {
  if(results.childCompany!= ''){
      results.companyId = results.childCompany
    }
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    const getTotalDispatchedShipments = await dashboardShipmentDAO.getTotalDispatchedShipmentsStatus(results)
    const totalSellerCount = await dashboardShipmentDAO.uniqueSellerCount(results)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardShipmentDAO.getDispatchShipmentsknitsStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardShipmentDAO.getDispatchShipmentsWovenStatus(results)
    //const birlaWiseCount = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardShipmentDAO.birlaFibreWiseWovenCountDispatchedShipments(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardShipmentDAO.birlaFibreWiseKnitCountDispatchedShipments(results)
    const totalNaStatus = await dashboardDAO.getDispatchShipmentsNaStatus(results)
    const spnrKgMtrCount = (results?.companyTypeId == 2) ? await dashboardShipmentDAO.getDispatchShipmentSpinnerKgMeterCount(results) : []
    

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

    // const obj4 = birlaWiseCount.reduce((acc, curr) => {
    //     acc[curr.birla_fibre_name] = curr;
    //     return acc;
    // }, {});

    // const obj5 = birlawiseKnitsCount.reduce((acc, curr) => {
    //     acc[curr.birla_fibre_name] = curr;
    //     return acc;
    // }, {});

    // const obj6 = birlaWiseWovenCount.reduce((acc, curr) => {
    //     acc[curr.birla_fibre_name] = curr;
    //     return acc;
    // }, {});

    const obj11 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj75 = spnrKgMtrCount.reduce((acc, curr) => {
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



    Object.keys(obj75).forEach(key => {
      if (obj7[key]) {
          obj7[key] = { ...obj7[key], ...obj75[key] };
      } else {
          obj7[key] = obj75[key];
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

    //console.log('shipmentStatusCount',shipmentStatusCount)

      shipmentStatusCount['Total Dispatched']['description'] = 'totalDispatchedShipments';
      shipmentStatusCount['Accepted']['description'] = 'acceptedShipments';
      shipmentStatusCount['Shipped']['description'] = 'shippedShipments';
      shipmentStatusCount['Cancelled']['description'] = 'cancelled';
     // shipmentStatusCount['rejected']['description'] = 'rejected';


   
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

const graphData = (results?.companyTypeId == 2) ? await dashboardShipmentDAO.getDispatchShipmentsKgMtrGraphData(results) : await dashboardShipmentDAO.getDispatchShipmentsGraphData(results)
console.log('wechecking',graphData)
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

            if (status === "Total Dispatched") {
              groupedData[status].birlaFibreKnitsVolume = transformedTotalDispatchedShipments[0];
              groupedData[status].birlaFibreWovenVolume = transformed2TotalDispatchedShipments[0]
            } 
            if (status === "Shipped") {
                groupedData[status].birlaFibreKnitsVolume = transformedShippedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2ShippedShipments[0]
            }
            if (status === "Accepted") {
                groupedData[status].birlaFibreKnitsVolume = transformedAcceptedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2AcceptedShipments[0]
            }
           // if (order_status === "Cancelled") {
               // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
               // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
           // }
  }
);

 const birlaWiseCountWithKintsWoven  = await dashboardShipmentDAO.getBirlaWiseCountDispatchShipment(results)

// console.log('birlaWiseCountWithKintsWoven',birlaWiseCountWithKintsWoven)

const groupedDataBirlaWise = {};
    
birlaWiseCountWithKintsWoven.forEach(item => {
    const { status, time_bucket, birla_fibre_name, total_fibre_count } = item;
  
    // Ensure status object exists
    if (!groupedDataBirlaWise[status]) {
      groupedDataBirlaWise[status] = {};
    }
  
    // Ensure time bucket object exists
    if (!groupedDataBirlaWise[status][time_bucket]) {
      groupedDataBirlaWise[status][time_bucket] = {};
    }
  
    // Assign fibre counts keyed by fibre name
    groupedDataBirlaWise[status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
  });


// // Merge birlaWiseCount into groupedData
Object.keys(groupedDataBirlaWise).forEach(status => {
    // skip if birlaWiseCount[order_status] is undefined
    if (!groupedDataBirlaWise[status]) return;
  
    // ensure status exists in groupedData
    if (!groupedData[status]) {
      groupedData[status] = { years: {} };
    }
  
    Object.keys(groupedDataBirlaWise[status]).forEach(year => {
      // ensure year exists in groupedData
      if (!groupedData[status].years[year]) {
        groupedData[status].years[year] = {};
      }
  
      // attach fibre counts
      groupedData[status].years[year].birlaFibreCounts =
      groupedDataBirlaWise[status][year];
    });
  });


  const orderedKeys = ["Total Dispatched", "Accepted", "Shipped", "Cancelled"];
 
  const reorderedSentOrderCount = {};
  orderedKeys.forEach(key => {
    reorderedSentOrderCount[key] = shipmentStatusCount[key];
  });

  const reorderedSentOrderCount2 = {};
  orderedKeys.forEach(key => {
    reorderedSentOrderCount2[key] = groupedData[key];
  });



    return {
        cardsData:reorderedSentOrderCount,
        graphsData:reorderedSentOrderCount2,
       // birlaWiseCount:birlaStatusCount,
       // birlawiseKnitsCount:birlaKnitStatusCount,
        //birlaWiseWovenCount:birlaWovenStatusCount,
      };
}


const getReceivedShipmentsRecords = async (results) => {
  if(results.childCompany!= ''){
      results.companyId = results.childCompany
    }
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    const getTotalDispatchedShipments = await dashboardShipmentDAO.getTotalReceivedShipmentsStatus(results)
    //const totalSellerCount = await dashboardDAO.uniqueBuyerCount(results)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardShipmentDAO.getReceivedShipmentsknitsStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardShipmentDAO.getReceivedShipmentsWovenStatus(results)
    //const birlaWiseCount = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardShipmentDAO.birlaFibreWiseWovenCountReceivedShipments(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardShipmentDAO.birlaFibreWiseKnitCountReceivedShipments(results)
    const totalNaStatus = await dashboardShipmentDAO.getReceivedShipmentsNaStatus(results)
    const spnrKgMtrCount = (results?.companyTypeId == 2 || results?.companyTypeId == 3) ? await dashboardShipmentDAO.getReceivedShipmentSpinnerKgMeterCount(results) : []

    

    //console.log('birlawiseKnitsCount',birlawiseKnitsCount)
    //console.log('totalKnitsStatus',totalKnitsStatus)
    const obj7 = getTotalDispatchedShipments.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    // const obj1 = totalSellerCount.reduce((acc, curr) => {
    //     acc[curr.status] = curr;
    //     return acc;
    // }, {});

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

      

    const obj11 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.status] = curr;
        return acc;
    }, {});

    const obj75 = spnrKgMtrCount.reduce((acc, curr) => {
      acc[curr.status] = curr;
      return acc;
  }, {});

    // Object.keys(obj1).forEach(key => {
    //     if (obj7[key]) {
    //         obj7[key] = { ...obj7[key], ...obj1[key] };
    //     } else {
    //         obj7[key] = obj1[key];
    //     }
    // });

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

    Object.keys(obj75).forEach(key => {
      if (obj7[key]) {
          obj7[key] = { ...obj7[key], ...obj75[key] };
      } else {
          obj7[key] = obj75[key];
      }
  });

 // console.log('obj7',obj75)
//console.log('obj75',obj7)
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

    //console.log('shipmentStatusCount',shipmentStatusCount)

      shipmentStatusCount['Total Incoming']['description'] = 'totalDispatchedShipments';
      shipmentStatusCount['Received']['description'] = 'acceptedShipments';
      shipmentStatusCount['To Be Received']['description'] = 'shippedShipments';
     // shipmentStatusCount['Cancelled']['description'] = 'cancelled';
      shipmentStatusCount['Rejected']['description'] = 'rejected';

    if(results.productClassification) {
        results.knitProdClass = 'Knit';
        results.wovenProdClass = 'Woven';
    } else if(results.productClassification == "Knit") {
        results.knitProdClass = 'Knit';
        results.wovenProdClass = '';
    } else {
        results.knitProdClass = 'Knit';
        results.wovenProdClass = 'Woven';
    }
   
const transformedTotalDispatchedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'TotalIncomingShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedShippedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'TobeReceivedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      
    }
    return acc;
    }, {})
  ];

  const transformedAcceptedShipments = [
    birlawiseKnitsCount.reduce((acc, item) => {  
    if(item.status == 'ReceivedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2TotalDispatchedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'TotalIncomingShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     
    }
    return acc;
    }, {})
  ];

  const transformed2AcceptedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'ReceivedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
     // return acc;
    }
    return acc;
    }, {})
  ];

  const transformed2ShippedShipments = [
    birlaWiseWovenCount.reduce((acc, item) => {
    if(item.status == 'TobeReceivedShipments') {
      acc[item.birla_fibre_name] = item.total_fibre_count;
      //return acc;
    }
    return acc;
    }, {})
  ];

const graphData =  (results?.companyTypeId == 2 || results?.companyTypeId == 3) ? await dashboardShipmentDAO.getReceivedShipmentsKgMtrGraphData(results) : await dashboardShipmentDAO.getReceivedShipmentsGraphData(results)
//console.log('graphData34',graphData)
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

            if (status === "Total Incoming") {
              groupedData[status].birlaFibreKnitsVolume = transformedTotalDispatchedShipments[0];
              groupedData[status].birlaFibreWovenVolume = transformed2TotalDispatchedShipments[0]
            } 
            if (status === "Received") {
                groupedData[status].birlaFibreKnitsVolume = transformedShippedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2ShippedShipments[0]
            }
            if (status === "To Be Received") {
                groupedData[status].birlaFibreKnitsVolume = transformedAcceptedShipments[0];
                groupedData[status].birlaFibreWovenVolume = transformed2AcceptedShipments[0]
            }
           // if (order_status === "Cancelled") {
               // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
               // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
           // }
  }
);



const birlaWiseCountWithKintsWoven  = await dashboardShipmentDAO.getBirlaWiseCountReceivedShipment(results)

const groupedDataBirlaWise = {};
    
birlaWiseCountWithKintsWoven.forEach(item => {
    const { status, time_bucket, birla_fibre_name, total_fibre_count } = item;
  
    // Ensure status object exists
    if (!groupedDataBirlaWise[status]) {
      groupedDataBirlaWise[status] = {};
    }
  
    // Ensure time bucket object exists
    if (!groupedDataBirlaWise[status][time_bucket]) {
      groupedDataBirlaWise[status][time_bucket] = {};
    }
  
    // Assign fibre counts keyed by fibre name
    groupedDataBirlaWise[status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
  });


// // Merge birlaWiseCount into groupedData
Object.keys(groupedDataBirlaWise).forEach(status => {
    // skip if birlaWiseCount[order_status] is undefined
    if (!groupedDataBirlaWise[status]) return;
  
    // ensure status exists in groupedData
    if (!groupedData[status]) {
      groupedData[status] = { years: {} };
    }
  
    Object.keys(groupedDataBirlaWise[status]).forEach(year => {
      // ensure year exists in groupedData
      if (!groupedData[status].years[year]) {
        groupedData[status].years[year] = {};
      }
  
      // attach fibre counts
      groupedData[status].years[year].birlaFibreCounts =
      groupedDataBirlaWise[status][year];
    });
  });


  const orderedKeys = ["Total Incoming", "Received", "To Be Received", "Rejected"];
 
  const reorderedSentOrderCount = {};
  orderedKeys.forEach(key => {
    reorderedSentOrderCount[key] = shipmentStatusCount[key];
  });

  const reorderedSentOrderCount2 = {};
  orderedKeys.forEach(key => {
    reorderedSentOrderCount2[key] = groupedData[key];
  });


    return {
      cardsData:reorderedSentOrderCount,
      graphsData:reorderedSentOrderCount2,
      };
}




export default {
   
    getDispatchedShipmentsRecords,
    getReceivedShipmentsRecords,
   
}