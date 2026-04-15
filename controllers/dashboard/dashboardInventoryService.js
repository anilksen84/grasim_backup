import { APIError } from "../../utils/api-error.js"
import dashboardDAO from './dashboardDAO.js'
import httpStatus from 'http-status'
import sequelize from "../../config/config.js";


import dashboardInventoryDAO from "./dashboardInventoryDAO.js";
import { roundTo3 } from "../../helpers/commonFunctions.js";
//import { Console } from "winston/lib/winston/transports/index.js";



// the below function is used to fetch totalDispatched shipments, 
const getInventroyRecordsageingWise = async (results) => {
  if (results.childCompany != '') {
    results.companyId = results.childCompany
  }
  if (results?.blendPercentage == '') {
    results.blendPercentage = 0
  }
  if (results?.supplierStatus == '') {
    results.supplierStatus = 0
  }
  const getInventroyRecords = await dashboardInventoryDAO.getInventroyRecordsageingWiseKnitProduct(results)
 const getInventroyWovenRecords = await dashboardInventoryDAO.getInventroyRecordsageingWiseWovenProduct(results)
  console.log('getInventroyRecords',getInventroyRecords)
console.log('getInventroyRecords22',getInventroyWovenRecords)
  const fibresMap = {};
  let knitClass = 'knits'
  let wovenClass = 'Woven'
  getInventroyRecords.forEach(row => {
    const fibre = row.fibre_name;
    const bucket = row.aging_bucket;
    if (!fibresMap[fibre]) {
      fibresMap[fibre] = {
        fibreName: fibre,
        totalRemaining: 0,
        aging: {
          "0-30": { total: 0, items: [] },
          "30-60": { total: 0, items: [] },
          "60-90": { total: 0, items: [] },
          "90-180": { total: 0, items: [] },
          ">180": { total: 0, items: [] }
        }
      };
    } // Update totals 
    //const qty = roundTo3(Number(row.qty_remaining));
    const qty = Math.round(Number(row.qty_remaining) * 1000);
    //console.log('qty1111',qty)
    //const product_qty = Number(row.product_qty);

    if( row.fibre_name != 'Knit') {
      knitClass = row.product_classification
    }

    const product_qty =Math.round(Number(row.product_qty) * 1000);

    fibresMap[fibre].totalRemaining += qty/1000;
    fibresMap[fibre].aging[bucket].total +=  qty/1000; // product_qty/1000; // Add item 
    fibresMap[fibre].aging[bucket].items.push({
      productName: row.product_name,
      // total: row.product_qty, 
      fibreName: row.fibre_name,
      qty:parseFloat((qty/1000).toFixed(3)),
      receivedDate:row.received_date
    });

    fibresMap[fibre].totalRemaining = roundTo3(fibresMap[fibre].totalRemaining)
    fibresMap[fibre].aging[bucket].total = roundTo3(fibresMap[fibre].aging[bucket].total)
  }); // Convert map to array 

  const fibresArray = Object.values(fibresMap);

  //console.log('fibresArray',fibresArray)

  

  const fibresWovenMap = {};
  getInventroyWovenRecords.forEach(row => {
  const fibre = row.fibre_name;
  const bucket = row.aging_bucket;

  if (!fibresWovenMap[fibre]) {
    fibresWovenMap[fibre] = {
      fibreName: fibre,
      totalRemaining: 0,
      aging: {
        "0-30": { total: 0, items: [] },
        "30-60": { total: 0, items: [] },
        "60-90": { total: 0, items: [] },
        "90-180": { total: 0, items: [] },
        ">180": { total: 0, items: [] }
      }
    };
  }

 // const qty = Number(row.qty_remaining);
  const qty = Math.round(Number(row.qty_remaining) * 1000);
 // const product_qty = Number(row.product_qty);
  const product_qty =Math.round(Number(row.product_qty) * 1000);

  if( row.fibre_name != 'Woven') {
      wovenClass = row.product_classification
    }

  fibresWovenMap[fibre].totalRemaining += qty/1000;
  fibresWovenMap[fibre].aging[bucket].total += qty/1000;//roundTo3(product_qty);
  fibresWovenMap[fibre].aging[bucket].items.push({
    productName: row.product_name,
    fibreName: row.fibre_name,
    qty:parseFloat((qty/1000).toFixed(3)),
    receivedDate:row.received_date,
    blendPercentage:row.blend_percentage,
  });
  fibresMap[fibre].totalRemaining = roundTo3(fibresMap[fibre].totalRemaining)
  fibresMap[fibre].aging[bucket].total = roundTo3(fibresMap[fibre].aging[bucket].total)
});

  const fibresWovenArray = Object.values(fibresWovenMap);
  console.log('we here2',fibresWovenArray)
console.log('we here3',fibresArray)
let result = []
  if(fibresArray.length > 0 || fibresWovenArray.length > 0) {
   result = { [knitClass]: { unit: "Metric Ton", fibres: fibresArray },
                    [wovenClass]: { unit: "Meter", fibres: fibresWovenArray } };
  }

  //console.log('resultFinal', result)

  return {
    result
  };
}

const getInventroyRecords = async (results) => {
  if (results.childCompany != '') {
    results.companyId = results.childCompany
  }
  if (results?.blendPercentage == '') {
    results.blendPercentage = 0
  }
  if (results?.supplierStatus == '') {
    results.supplierStatus = 0
  }
  const inventoryTotalRecords = await dashboardInventoryDAO.getInventroyTotalRecordsVspWise(results)
  const inventoryFibreWiseRecord = await dashboardInventoryDAO.getInventroyRecordsBirlaFibreWise(results)

  console.log('inventoryTotalRecords',inventoryTotalRecords)
  console.log('inventoryFibreWiseRecord',inventoryFibreWiseRecord) 

  const getUnit = (classification) => {
  const value = classification.toLowerCase();
  return value === "knit"
    ? "Metric Ton"
    : value === "na"
    ? "Metric Ton"
    : "Meter";
};

// Build cumulative
let cumulative 
if(inventoryTotalRecords.length > 0 ){
 cumulative = inventoryTotalRecords.map(rec => ({
  fabricType: rec.product_classification,
  unit: getUnit(rec.product_classification),
  quantityReceived: roundTo3(rec.quantityreceived),
  quantityConsumed: roundTo3(rec.quantityconsumed),
  quantityRemaining: roundTo3(rec.quantityremaining)
}));

}else{
 cumulative = [{
  fabricType: results.companyType == 2 ? 'NA' : results.companyType == 3 ? 'NA' : 'Knit',
  unit: 'Metric Ton',
  quantityReceived: 0,
  quantityConsumed: 0,
  quantityRemaining: 0
}]

}

// Build fibreWise
const fibreWiseMap = {};
inventoryFibreWiseRecord.forEach(rec => {
  const fibreName = rec.fibre_name;
  if (!fibreWiseMap[fibreName]) {
    fibreWiseMap[fibreName] = [];
  }
  fibreWiseMap[fibreName].push({
    fabricType: rec.product_classification,
    unit: getUnit(rec.product_classification),
    quantityReceived: roundTo3(rec.quantityreceived),
    quantityConsumed: roundTo3(rec.quantityconsumed),
    quantityRemaining: roundTo3(rec.quantityremaining)
  });
});




let fibreWise = Object.entries(fibreWiseMap).map(([fibreName, rows]) => ({
  fibreName,
  rows
}));

if(fibreWise.length == 0){
 fibreWise =  {
                    "fibreName": "",
                    "rows": [
  {
    fibre_name: '',
    product_classification: '',
    quantityreceived: '0',
    quantityconsumed: '0',
    quantityremaining: '0'
  }
]
 }
}



// Final structure
const result = {
  cumulative,
  fibreWise
};


  //console.log('resultFinal', result)

  return {
    result
    // cardsData:reorderedSentOrderCount,
    //graphsData:reorderedSentOrderCount2,
    // birlaWiseCount:birlaStatusCount,
    // birlawiseKnitsCount:birlaKnitStatusCount,
    //birlaWiseWovenCount:birlaWovenStatusCount,
  };
}







export default {

  getInventroyRecordsageingWise,
  getInventroyRecords


}