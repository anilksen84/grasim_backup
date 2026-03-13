import { APIError } from "../../utils/api-error.js"
import dashboardDAO from './dashboardDAO.js'
import httpStatus from 'http-status'
import sequelize from "../../config/config.js";


import dashboardInventoryDAO from "./dashboardInventoryDAO.js";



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

  const fibresMap = {};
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
    const qty = Number(row.qty_remaining);
    const product_qty = Number(row.product_qty);

    fibresMap[fibre].totalRemaining += qty;
    fibresMap[fibre].aging[bucket].total += product_qty; // Add item 
    fibresMap[fibre].aging[bucket].items.push({
      productName: row.product_name,
      // total: row.product_qty, 
      fibreName: row.fibre_name,
      qty:qty,
      receivedDate:row.received_date
    });
  }); // Convert map to array 

  const fibresArray = Object.values(fibresMap);

  const getInventroyWovenRecords = await dashboardInventoryDAO.getInventroyRecordsageingWiseWovenProduct(results)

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

  const qty = Number(row.qty_remaining);
  const product_qty = Number(row.product_qty);

  fibresWovenMap[fibre].totalRemaining += qty;
  fibresWovenMap[fibre].aging[bucket].total += product_qty;
  fibresWovenMap[fibre].aging[bucket].items.push({
    productName: row.product_name,
    fibreName: row.fibre_name,
    qty:qty,
    receivedDate:row.received_date,
    blendPercentage:row.blend_percentage,
  });
});

  const fibresWovenArray = Object.values(fibresWovenMap);
  const result = { knits: { unit: "Kg", fibres: fibresArray },
                    Woven: { unit: "Meter", fibres: fibresWovenArray } };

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


}