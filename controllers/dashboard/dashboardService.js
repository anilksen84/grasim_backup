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



const getSentOrdersRecords = async (results) => {
    console.log('results',results)
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    // if(results?.supplierName == ''){
    //     results.supplierName = 0
    // }
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCount(results)
    //console.log('totalOrdersStatus',totalOrdersStatus)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.getSentOrderknitsStatus(results)
    const getSentOrderknitsPPStatus = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.getSentOrderknitsPPStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.getSentOrderWovenStatus(results)
    const getSentOrderWovenPPStatus = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.getSentOrderWovenPPStatus(results)
    const totalNaStatus =  (results?.productClassification == 'Knit' || results?.productClassification == 'Woven') ? [] :await dashboardDAO.getSentOrderNaStatus(results)
    const getSentOrderNaPPStatus =  (results?.productClassification == 'Knit' || results?.productClassification == 'Woven') ? [] :await dashboardDAO.getSentOrderNaPPStatus(results)
    //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountSentOrders(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsCountSentOrders(results)
    const birlawiseFulfilledKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsFulfilledCountSentOrders(results)
    const birlawisePPKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsppCountSentOrders(results)
  //  const birlawiseCancelledKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsCancelledCountSentOrders(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCountSentOrders(results)
    const birlaWiseFullfilledWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenFulfilledCountSentOrders(results)
    const birlaWisePPWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenppCountSentOrders(results)

    const spnrKgMtrCount = (results?.companyTypeId == 2) ? await dashboardOrdersDAO.spinnerKgMeterCountSentOrders(results) : []
    const spnrKgMtrPPCount = (results?.companyTypeId == 2) ? await dashboardOrdersDAO.spinnerKgMeterVolumnPPSentOrders(results) : []
   // const birlaWiseCancelledWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCancelledCountSentOrders(results)
   // const getTopBuyerNames = await dashboardDAO.getTopBuyerNames(results)
   // const getTopSupplierNames = await dashboardDAO.getTopSupplierNames(results)

    const obj1 = totalOrdersStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

   

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj71 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj72 = getSentOrderknitsPPStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj73 = getSentOrderWovenPPStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj74 = getSentOrderNaPPStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj75 = spnrKgMtrCount.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj76 = spnrKgMtrPPCount.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});



    console.log('weHere',obj71)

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
    
    Object.keys(obj2).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj2[key] };
        } else {
            obj1[key] = obj2[key];
        }
    });

    Object.keys(obj3).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj3[key] };
        } else {
            obj1[key] = obj3[key];
        }
    });

    Object.keys(obj71).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj71[key] };
        } else {
            obj1[key] = obj71[key];
        }
    });

    console.log('obj75', obj75)
   // console.log('obj73', obj73)
   // console.log('obj74-73', obj73)
    // console.log('obj74-2', obj73.pp_status.pending_qty)
    const keyName = "Partially Fulfilled";
     obj1["Pending"] = {
        order_status: "Pending",
        total_orders: parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0) + parseInt((obj1.Placed && obj1.Placed.total_orders)?obj1.Placed.total_orders:0),
 
        unique_supplier_count: (parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0) + parseInt((obj1.Placed && obj1.Placed.unique_supplier_count)?obj1.Placed.unique_supplier_count:0)),
 
        total_knits: (parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0) + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0)),
 
       // knits_volume: (parseInt((obj72.pp_status && obj72.pp_status.pending_qty)?obj72.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)),

        knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)) - (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj72.pp_status && obj72.pp_status.total_received_qty)?obj72.pp_status.total_received_qty:0)),
 
        total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0) + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0)),
 
       // woven_volume: (parseInt((obj73.pp_status && obj73.pp_status.pending_qty)?obj73.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ),

       woven_volume:  (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ) - (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj73.pp_status && obj73.pp_status.total_received_qty)?obj73.pp_status.total_received_qty:0) ),
 
        total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  +  parseInt((obj1.Placed && obj1.Placed.total_na)?obj1.Placed.total_na:0)),
 
        volume_na: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na)?obj1.Placed.volume_na:0)),

        volume_na_kg: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_kg)?obj1.Placed.volume_na_kg:0)),

        volume_na_meter: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_meter)?obj1.Placed.volume_na_meter:0)),

        volume_na_pieces: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_pieces)?obj1.Placed.volume_na_pieces:0)),

        volume_na_null: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_null)?obj1.Placed.volume_na_null:0)),

        total_kg_spg: (parseInt((obj76[keyName] && obj76[keyName].kg_count)?obj76[keyName].kg_count:0) + parseInt((obj75.Placed && obj75.Placed.kg_count)?obj75.Placed.kg_count:0)),

        total_mtr_spg: (parseInt((obj76[keyName] && obj76[keyName].mtr_count)?obj76[keyName].mtr_count:0) + parseInt((obj75.Placed && obj75.Placed.mtr_count)?obj75.Placed.mtr_count:0)),
        
        total_pcs_spg: (parseInt((obj76[keyName] && obj76[keyName].pcs_count)?obj76[keyName].pcs_count:0) + parseInt((obj75.Placed && obj75.Placed.pcs_count)?obj75.Placed.pcs_count:0)),

        total_kg_volume_spg: (parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0) + parseInt((obj75.Placed && obj75.Placed.kg_volume)?obj75.Placed.kg_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_kg)?obj76[keyName].received_qty_kg:0)),

        total_mtr_volume_spg:(parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0) + parseInt((obj75.Placed && obj75.Placed.mtr_volume)?obj75.Placed.mtr_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_mtr)?obj76[keyName].received_qty_mtr:0)),

        total_mtr_volume_spg: (parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0) + parseInt((obj75.Placed && obj75.Placed.pcs_volume)?obj75.Placed.pcs_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_pcs)?obj76[keyName].received_qty_pcs:0)),

        description:'Pending Orders'
    };

    //console.log('hhhhhhh',obj1)

    obj1["TotalFulfilled"] = {
        order_status: "fulfilled & Partially Fulfilled",
        total_orders: parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0),
        unique_supplier_count: (parseInt((obj1.Fulfilled && obj1.Fulfilled.unique_supplier_count)?obj1.Fulfilled.unique_supplier_count:0)  + parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0)),
        total_knits: (parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0)  + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0)),
        knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj72.pp_status && obj72.pp_status.total_received_qty)?obj72.pp_status.total_received_qty:0)),
        total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0)),
        woven_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj73.pp_status && obj73.pp_status.total_received_qty)?obj73.pp_status.total_received_qty:0) ),
        total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_na)?obj1.Fulfilled.total_na:0)),
        volume_na: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na)?obj1.Fulfilled.volume_na:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),

        volume_na_kg: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_kg)?obj1.Fulfilled.volume_na_kg:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),

        volume_na_meter: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_meter)?obj1.Fulfilled.volume_na_meter:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),

        volume_na_pieces: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_pieces)?obj1.Fulfilled.volume_na_pieces:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),

        volume_na_null: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_null)?obj1.Fulfilled.volume_na_null:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),
       // kg_count_spg:(parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj73.pp_status && obj73.pp_status.total_received_qty)?obj73.pp_status.total_received_qty:0) )
       
       total_kg_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_count)?obj75.Fulfilled.kg_count:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_count)?obj75[keyName].kg_count:0) + parseInt((obj75.Placed && obj75.Placed.kg_count)?obj75.Placed.kg_count:0)),

       total_mtr_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_count)?obj75.Fulfilled.mtr_count:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_count)?obj75[keyName].mtr_count:0) + parseInt((obj75.Placed && obj75.Placed.mtr_count)?obj75.Placed.mtr_count:0)),
       
       total_pcs_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_count)?obj75.Fulfilled.pcs_count:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_count)?obj75[keyName].pcs_count:0) + parseInt((obj75.Placed && obj75.Placed.pcs_count)?obj75.Placed.pcs_count:0)),

       total_kg_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0) + parseInt((obj75.Placed && obj75.Placed.kg_volume)?obj75.Placed.kg_volume:0)),

       total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0) + parseInt((obj75.Placed && obj75.Placed.mtr_volume)?obj75.Placed.mtr_volume:0)),

       total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0) + parseInt((obj75.Placed && obj75.Placed.pcs_volume)?obj75.Placed.pcs_volume:0)),

       description:'fulfilled & Partially Fulfilled'
    };

    obj1["TotalPlaced"] = {
        order_status: "TotalPlaced",
        total_orders: parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0) + parseInt((obj1.Placed && obj1.Placed.total_orders)?obj1.Placed.total_orders:0),

        unique_supplier_count: (parseInt((obj1.Fulfilled && obj1.Fulfilled.unique_supplier_count)?obj1.Fulfilled.unique_supplier_count:0)  + parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0) + parseInt((obj1.Placed && obj1.Placed.unique_supplier_count)?obj1.Placed.unique_supplier_count:0)),

        total_knits: (parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0)  + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0) + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0)),

        knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)),

        total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0) + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0)),

        woven_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ),

        total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_na)?obj1.Fulfilled.total_na:0) +  parseInt((obj1.Placed && obj1.Placed.total_na)?obj1.Placed.total_na:0)),

        volume_na: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na)?obj1.Fulfilled.volume_na:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na)?obj1[keyName].volume_na:0) + parseInt((obj1.Placed && obj1.Placed.volume_na)?obj1.Placed.volume_na:0)),

        volume_na_kg: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_kg)?obj1.Fulfilled.volume_na_kg:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_kg)?obj1[keyName].volume_na_kg:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_kg)?obj1.Placed.volume_na_kg:0)),

        volume_na_meter: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_meter)?obj1.Fulfilled.volume_na_meter:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_meter)?obj1[keyName].volume_na_meter:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_meter)?obj1.Placed.volume_na_meter:0)),

        volume_na_pieces: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_pieces)?obj1.Fulfilled.volume_na_pieces:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_pieces)?obj1[keyName].volume_na_pieces:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_pieces)?obj1.Placed.volume_na_pieces:0)),

        volume_na_null: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_null)?obj1.Fulfilled.volume_na_null:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_null)?obj1[keyName].volume_na_null:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_null)?obj1.Placed.volume_na_null:0)),

        total_kg_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_count)?obj75.Fulfilled.kg_count:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_count)?obj75[keyName].kg_count:0) + parseInt((obj75.Placed && obj75.Placed.kg_count)?obj75.Placed.kg_count:0)),

        total_mtr_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_count)?obj75.Fulfilled.mtr_count:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_count)?obj75[keyName].mtr_count:0) + parseInt((obj75.Placed && obj75.Placed.mtr_count)?obj75.Placed.mtr_count:0)),
        
        total_pcs_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_count)?obj75.Fulfilled.pcs_count:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_count)?obj75[keyName].pcs_count:0) + parseInt((obj75.Placed && obj75.Placed.pcs_count)?obj75.Placed.pcs_count:0)),

        total_kg_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0) + parseInt((obj75.Placed && obj75.Placed.kg_volume)?obj75.Placed.kg_volume:0)),

        total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0) + parseInt((obj75.Placed && obj75.Placed.mtr_volume)?obj75.Placed.mtr_volume:0)),

        total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0) + parseInt((obj75.Placed && obj75.Placed.pcs_volume)?obj75.Placed.pcs_volume:0)),

       
        description:'Placed Orders'
    };
//    console.log('checking2',obj1)
  //  console.log('checking6',parseInt((obj1.Open && obj1.Open.total_knits) ? obj1.Open.total_knits : 0))

   // obj1.total_orders.total_knits = parseInt((obj1.Open && obj1.Open.total_knits) ? obj1.Open.total_knits : 0)  + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0) + parseInt((obj1.Cancelled && obj1.Cancelled.total_knits)?obj1.Cancelled.total_knits:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0) + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0);
   // obj1.total_orders.knits_volume = parseInt((obj1.Open && obj1.Open.knits_volume)?obj1.Open.knits_volume:0)  + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0) + parseInt((obj1.Cancelled && obj1.Cancelled.knits_volume)?obj1.Cancelled.knits_volume:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0) + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0);
   // obj1.total_orders.total_woven = (parseInt((obj1.Open && obj1.Open.total_woven)?obj1.Open.total_woven:0)  + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0) + parseInt((obj1.Cancelled && obj1.Cancelled.total_woven)?obj1.Cancelled.total_woven:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0) + parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0));
   // obj1.total_orders.woven_volume = (parseInt((obj1.Open && obj1.Open.woven_volume)?obj1.Open.woven_volume:0)  + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) + parseInt((obj1.Cancelled && obj1.Cancelled.woven_volume)?obj1.Cancelled.woven_volume:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0) + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0));
    
 // const keys = ["total_orders", "Fulfilled", "Partially Fulfilled", "Placed", "Pending", "Open","Cancelled"];
    const keys = [ "Fulfilled", "Placed", "Pending", "Open","Cancelled"];
    keys.forEach(key => {
        if (!obj1.hasOwnProperty(key)) {
            obj1[key] = {
                order_status: key,
                total_orders: 0,
                unique_supplier_count: 0,
                total_knits: 0,
                product_classification: "",
                knits_volume: 0,
                total_woven: 0,
                woven_volume: 0
            };
        }
    });
    
    const birlaNameskeys = ["Livaeco viscose", "Birla viscose", "Birla Viscose FSC", "Liva Reviva", "Livaeco M.Modal","Livaeco M.Modal & Livaeco viscose","Birla Excel","Livaeco Modal","Birla M.Modal","Livaeco Modal & Livaeco viscose","Birla Modal","Birla Anti microbial","Spunshades Eco-enhanced","Liva Spunshade FSC","Birla Spunshades","Liva Reviva x Circulose","Birla Spunshades AM","Liva Sno"];
    birlaNameskeys.forEach(key => {
        if (!obj4.hasOwnProperty(key)) {
            obj4[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });

    birlaNameskeys.forEach(key => {
        if (!obj5.hasOwnProperty(key)) {
            obj5[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });

    birlaNameskeys.forEach(key => {
        if (!obj6.hasOwnProperty(key)) {
            obj6[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });

   // console.log('birla111',obj1)

    //delete obj1.keyName;
    
    const orderDTO = Object.values(obj1).map(order => new orderStatusMapper().map(order));
   // const topBuyer = Object.values(getTopBuyerNames).map(order => new topBuyerSellerDTOMapper().map(order));
  //  const topSeller = Object.values(getTopSupplierNames).map(order => new topBuyerSellerDTOMapper().map(order));
    const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
    const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
    const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
    // console.log('orderDto is', orderDTO)
    const orderStatusCount = orderDTO.reduce((acc, item) => {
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

    //   const topBuyersList = topBuyer.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

 //  const topBuyersList =  Object.assign({}, ...topBuyer);

     // console.log('TotBuyer',topBuyersList)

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


    const birlaWiseCountWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountSentOrders(results)

    const groupedDataBirlaWise = {};
    
    birlaWiseCountWithKintsWoven.forEach(item => {
        const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
      
        // Ensure status object exists
        if (!groupedDataBirlaWise[order_status]) {
          groupedDataBirlaWise[order_status] = {};
        }
      
        // Ensure time bucket object exists
        if (!groupedDataBirlaWise[order_status][time_bucket]) {
          groupedDataBirlaWise[order_status][time_bucket] = {};
        }
      
        // Assign fibre counts keyed by fibre name
        groupedDataBirlaWise[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
      });

      const birlaWiseCountFulfilledWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountFulfilledSentOrders(results)

        const groupedDataBirlaWiseFulfilled = {};
        
        birlaWiseCountFulfilledWithKintsWoven.forEach(item => {
            const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
            
            // Ensure status object exists
            if (!groupedDataBirlaWiseFulfilled[order_status]) {
                groupedDataBirlaWiseFulfilled[order_status] = {};
            }
            
            // Ensure time bucket object exists
            if (!groupedDataBirlaWiseFulfilled[order_status][time_bucket]) {
                groupedDataBirlaWiseFulfilled[order_status][time_bucket] = {};
            }
            
            // Assign fibre counts keyed by fibre name
            groupedDataBirlaWiseFulfilled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
            });

        const birlaWiseCountPartFulfilledWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountPartFulfilledSentOrders(results)

            const groupedDataBirlaWisePartFulfilled = {};
            
            birlaWiseCountPartFulfilledWithKintsWoven.forEach(item => {
                const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
            
                // Ensure status object exists
                if (!groupedDataBirlaWisePartFulfilled[order_status]) {
                    groupedDataBirlaWisePartFulfilled[order_status] = {};
                }
            
                // Ensure time bucket object exists
                if (!groupedDataBirlaWisePartFulfilled[order_status][time_bucket]) {
                    groupedDataBirlaWisePartFulfilled[order_status][time_bucket] = {};
                }
            
                // Assign fibre counts keyed by fibre name
                groupedDataBirlaWisePartFulfilled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
            });

        const birlaWiseCountCancelledWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountPartFulfilledSentOrders(results)

            const groupedDataBirlaWisePartCancelled = {};
            
            birlaWiseCountCancelledWithKintsWoven.forEach(item => {
                const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
            
                // Ensure status object exists
                if (!groupedDataBirlaWisePartCancelled[order_status]) {
                    groupedDataBirlaWisePartCancelled[order_status] = {};
                }
            
                // Ensure time bucket object exists
                if (!groupedDataBirlaWisePartCancelled[order_status][time_bucket]) {
                    groupedDataBirlaWisePartCancelled[order_status][time_bucket] = {};
                }
            
                // Assign fibre counts keyed by fibre name
                groupedDataBirlaWisePartCancelled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
            });

    const transformed = [
        birlawiseKnitsCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.knit_fibre_count;
          return acc;
        }, {})
      ];
    
      const transformed2 = [
        birlaWiseWovenCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.woven_fibre_count;
          return acc;
        }, {})
      ];

      // for fulfilled

      const transformedFulfilled = [
        birlawiseFulfilledKnitsCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.knit_fibre_count;
          return acc;
        }, {})
      ];
    
      const transformed2Fulfilled = [
        birlaWiseFullfilledWovenCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.woven_fibre_count;
          return acc;
        }, {})
      ];

       // for Partially fulfilled

       const transformedPartFulfilled = [
        birlawisePPKnitsCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.knit_fibre_count;
          return acc;
        }, {})
      ];
    
      const transformed2PartFulfilled = [
        birlaWisePPWovenCount.reduce((acc, item) => {
          acc[item.birla_fibre_name] = item.woven_fibre_count;
          return acc;
        }, {})
      ];

    
       // for Cancelled

    //    const transformedCancelled = [
    //     birlawiseCancelledKnitsCount.reduce((acc, item) => {
    //       acc[item.birla_fibre_name] = item.knit_fibre_count;
    //       return acc;
    //     }, {})
    //   ];
    
    //   const transformed2Cancelled = [
    //     birlaWiseCancelledWovenCount.reduce((acc, item) => {
    //       acc[item.birla_fibre_name] = item.woven_fibre_count;
    //       return acc;
    //     }, {})
    //   ];


    
    
    //  groupedData.birlaFibreKnitsVolume = transformed
    //  groupedData.birlaFibreWovenVolume = transformed2




const orders  =  (results?.companyTypeId == 2) ? await dashboardOrdersDAO.getVolumeKgMeterSentOrders(results) : await dashboardNewDAO.getVolumeKnitsWovenSentOrders(results)
console.log('wechecking',orders)
const groupedData = {};

orders.forEach(
  ({
    order_status,
    order_month,
    total_count,
    total_knits,
    knits_volume,
    total_woven,
    woven_volume,
    total_na,
    volume_na
  }) => {
    if (!groupedData[order_status]) {
      groupedData[order_status] = { years: {} };
    }

    groupedData[order_status].years[order_month] = {
      total_count: Number(total_count),
      total_knits: Number(total_knits),
      knits_volume: knits_volume,
      total_woven: Number(total_woven),
      woven_volume: woven_volume,
      total_na: Number(total_na),
      volume_na: volume_na
    };

    if (order_status === "Placed") {
              groupedData[order_status].birlaFibreKnitsVolume = transformed[0];
              groupedData[order_status].birlaFibreWovenVolume = transformed2[0]
            } 
            if (order_status === "Fulfilled") {
                groupedData[order_status].birlaFibreKnitsVolume = transformedFulfilled[0];
                groupedData[order_status].birlaFibreWovenVolume = transformed2Fulfilled[0]
            }
            if (order_status === "Partially Fulfilled") {
                groupedData[order_status].birlaFibreKnitsVolume = transformedPartFulfilled[0];
                groupedData[order_status].birlaFibreWovenVolume = transformed2PartFulfilled[0]
            }
           // if (order_status === "Cancelled") {
               // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
               // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
           // }
  }
);

//if (order_status === "Placed") {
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

//}

////if (order_status === "Fulfilled") {

    Object.keys(groupedDataBirlaWiseFulfilled).forEach(order_status => {
        // skip if birlaWiseCount[order_status] is undefined
        if (!groupedDataBirlaWiseFulfilled[order_status]) return;
      
        // ensure status exists in groupedData
        if (!groupedData[order_status]) {
          groupedData[order_status] = { years: {} };
        }
      
        Object.keys(groupedDataBirlaWiseFulfilled[order_status]).forEach(year => {
          // ensure year exists in groupedData
          if (!groupedData[order_status].years[year]) {
            groupedData[order_status].years[year] = {};
          }
      
          // attach fibre counts
          groupedData[order_status].years[year].birlaFibreCounts =
          groupedDataBirlaWiseFulfilled[order_status][year];
        });
      });

//}

//if (order_status === "Partially Fulfilled") {

    Object.keys(groupedDataBirlaWisePartFulfilled).forEach(order_status => {
        // skip if birlaWiseCount[order_status] is undefined
        if (!groupedDataBirlaWisePartFulfilled[order_status]) return;
      
        // ensure status exists in groupedData
        if (!groupedData[order_status]) {
          groupedData[order_status] = { years: {} };
        }
      
        Object.keys(groupedDataBirlaWisePartFulfilled[order_status]).forEach(year => {
          // ensure year exists in groupedData
          if (!groupedData[order_status].years[year]) {
            groupedData[order_status].years[year] = {};
          }
      
          // attach fibre counts
          groupedData[order_status].years[year].birlaFibreCounts =
          groupedDataBirlaWisePartFulfilled[order_status][year];
        });
      });

//}

//if (order_status === "Cancelled") {

    // Object.keys(groupedDataBirlaWisePartCancelled).forEach(order_status => {
    //     // skip if birlaWiseCount[order_status] is undefined
    //     if (!groupedDataBirlaWisePartCancelled[order_status]) return;
      
    //     // ensure status exists in groupedData
    //     if (!groupedData[order_status]) {
    //       groupedData[order_status] = { years: {} };
    //     }
      
    //     Object.keys(groupedDataBirlaWisePartCancelled[order_status]).forEach(year => {
    //       // ensure year exists in groupedData
    //       if (!groupedData[order_status].years[year]) {
    //         groupedData[order_status].years[year] = {};
    //       }
      
    //       // attach fibre counts
    //       groupedData[order_status].years[year].birlaFibreCounts =
    //       groupedDataBirlaWisePartCancelled[order_status][year];
    //     });
    //   });

//}

// orders.forEach(
//   ({
//     order_status,
//     order_month,
//     total_count,
//     total_knits,
//     knits_volume,
//     total_woven,
//     woven_volume,
//     total_na,
//     volume_na,
//     birlaFibreKnitsVolume,
//     birlaFibreWovenVolume
//   }) => {
//     // Ensure status object exists
//     if (!groupedData[order_status]) {
//       groupedData[order_status] = { years: {} };
//     }

//     // Add the year/month entry under "years"
//     groupedData[order_status].years[order_month] = {
//       total_count: Number(total_count),
//       total_knits: Number(total_knits),
//       knits_volume: Number(knits_volume),
//       total_woven: Number(total_woven),
//       woven_volume: Number(woven_volume),
//       total_na: Number(total_na),
//       volume_na: Number(volume_na)
//     };

//     // Check if status is "Placed" and assign to a special property
//     if (order_status === "Placed") {
//       groupedData[order_status].birlaFibreKnitsVolume = transformed;
//       groupedData[order_status].birlaFibrWovenVolume = transformed2
//     } 
//     if (order_status === "Fulfilled") {
//         groupedData[order_status].birlaFibreKnitsVolume = transformedFulfilled;
//         groupedData[order_status].birlaFibrWovenVolume = transformed2Fulfilled
//     }
//     if (order_status === "Partially Fulfilled") {
//         groupedData[order_status].birlaFibreKnitsVolume = transformedPartFulfilled;
//         groupedData[order_status].birlaFibrWovenVolume = transformed2PartFulfilled
//     }
//     if (order_status === "Cancelled") {
//         groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled;
//         groupedData[order_status].birlaFibrWovenVolume = transformed2Cancelled
//     }
//   }
// );


// Object.keys(groupedDataBirlaWise).forEach(order_status => {
//     // Ensure the status exists in groupedData
//     if (!groupedData[order_status]) {
//       groupedData[order_status] = { years: {} };
//     }
  
//     // Loop through each year in birlaWiseCount for this status
//     Object.keys(groupedDataBirlaWise[order_status]).forEach(year => {
//       // Ensure the year exists in groupedData
//       if (!groupedData[order_status].years[year]) {
//         groupedData[order_status].years[year] = {};
//       }
  
//       // Attach fibre counts under "birlaFibreCounts"
//       groupedData[order_status].years[year].birlaFibreCounts =
//         birlaWiseCount[order_status][year];
//     });
//   });



//console.log('weHrer', orderStatusCount)

delete orderStatusCount["Partially Fulfilled"];
delete orderStatusCount["open"];
delete orderStatusCount["totalOrder"];


orderStatusCount["cancelled"]['total_kg_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_count)?obj75.Cancelled.kg_count:0));
orderStatusCount["cancelled"]['total_mtr_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_count)?obj75.Cancelled.mtr_count:0));       
orderStatusCount["cancelled"]['total_pcs_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_count)?obj75.Cancelled.pcs_count:0));
orderStatusCount["cancelled"]['total_kg_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_volume)?obj75.Cancelled.kg_volume:0));
orderStatusCount["cancelled"]['total_mtr_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_volume)?obj75.Cancelled.mtr_volume:0));
orderStatusCount["cancelled"]['total_pcs_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_volume)?obj75.Fulfilled.pcs_volume:0));
//delete orderStatusCount["placed"];
orderStatusCount["cancelled"]['description'] = 'Cancelled Orders'
const orderedKeys = ["placed", "fulfilled & Partially Fulfilled", "pending", "cancelled"];

const reorderedSentOrderCount = {};
orderedKeys.forEach(key => {
  reorderedSentOrderCount[key] = orderStatusCount[key];
});


     
    return {
       
        cardsData:reorderedSentOrderCount,
        graphsData:groupedData,
       // birlaWiseCount: groupedDataBirlaWise,
        // knitsStatus: obj2,
        // wovenStatus: obj3,
       // birlaWiseCount:birlaStatusCount,
      // birlawiseKnitsCount:birlawiseKnitsCount,
       // birlawiseKnitsCount:birlaKnitStatusCount,
       // birlaWiseWovenCount:birlaWovenStatusCount,
       // topBuyers: topBuyer,
       // topSuppliers:topSeller
      };
}

const getReceivedOrdersRecords = async (results) => {
    // console.log('results',results)
     if(results?.blendPercentage == ''){
         results.blendPercentage = 0
     }
     if(results?.supplierStatus == ''){
         results.supplierStatus = 0
     }
     // if(results?.supplierName == ''){
     //     results.supplierName = 0
     // }
     const totalOrdersStatus = await dashboardOrdersDAO.uniqueSuppliersCountReceviedOrders(results)
     //console.log('totalOrdersStatus',totalOrdersStatus)
     const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardOrdersDAO.getReceivedOrderknitsStatus(results)
     const getSentOrderknitsPPStatus = (results?.productClassification == 'Woven') ? [] : await dashboardOrdersDAO.getReceivedOrderknitsPPStatus(results)
     const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardOrdersDAO.getReceivedOrderWovenStatus(results)
     const getSentOrderWovenPPStatus = (results?.productClassification == 'Knit') ? [] : await dashboardOrdersDAO.getReceivedOrderWovenPPStatus(results)
     const totalNaStatus =  (results?.productClassification == 'Knit' || results?.productClassification == 'Woven') ? [] :await dashboardOrdersDAO.getReceivedOrderNaStatus(results)
     const getSentOrderNaPPStatus =  (results?.productClassification == 'Knit' || results?.productClassification == 'Woven') ? [] :await dashboardOrdersDAO.getReceivedOrderNaPPStatus(results)
     //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
     const birlaWiseCount = await dashboardOrdersDAO.birlaFibreWiseCountReceivedOrders(results)
     const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardOrdersDAO.birlaFibreWiseKnitsCountReceivedOrders(results)
     const birlawiseFulfilledKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardOrdersDAO.birlaFibreWiseKnitsFulfilledCountReceivedOrders(results)
     const birlawisePPKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardOrdersDAO.birlaFibreWiseKnitsppCountReceivedOrders(results)
   //  const birlawiseCancelledKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsCancelledCountSentOrders(results)
     const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardOrdersDAO.birlaFibreWiseWovenCountReceivedOrders(results)
     const birlaWiseFullfilledWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardOrdersDAO.birlaFibreWiseWovenFulfilledCountReceivedOrders(results)
     const birlaWisePPWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardOrdersDAO.birlaFibreWiseWovenppCountReceivedOrders(results)

     const spnrKgMtrCount = (results?.companyTypeId == 2) ? await dashboardOrdersDAO.spinnerKgMeterCountReceivedOrders(results) : []
     const spnrKgMtrPPCount = (results?.companyTypeId == 2) ? await dashboardOrdersDAO.spinnerKgMeterVolumnPPReceivedOrders(results) : []
    // const birlaWiseCancelledWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCancelledCountSentOrders(results)
    // const getTopBuyerNames = await dashboardDAO.getTopBuyerNames(results)
    // const getTopSupplierNames = await dashboardDAO.getTopSupplierNames(results)
 console.log('spnrKgMtrCount',spnrKgMtrCount)
     const obj1 = totalOrdersStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
    
 
     const obj2 = totalKnitsStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
     const obj3 = totalWovenStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
     const obj71 = totalNaStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
     const obj72 = getSentOrderknitsPPStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
     const obj73 = getSentOrderWovenPPStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});
 
     const obj74 = getSentOrderNaPPStatus.reduce((acc, curr) => {
         acc[curr.order_status] = curr;
         return acc;
     }, {});

     const obj75 = spnrKgMtrCount.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj76 = spnrKgMtrPPCount.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

 
    // console.log('weHere',obj71)
 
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
     
     Object.keys(obj2).forEach(key => {
         if (obj1[key]) {
             obj1[key] = { ...obj1[key], ...obj2[key] };
         } else {
             obj1[key] = obj2[key];
         }
     });
 
     Object.keys(obj3).forEach(key => {
         if (obj1[key]) {
             obj1[key] = { ...obj1[key], ...obj3[key] };
         } else {
             obj1[key] = obj3[key];
         }
     });
 
     Object.keys(obj71).forEach(key => {
         if (obj1[key]) {
             obj1[key] = { ...obj1[key], ...obj71[key] };
         } else {
             obj1[key] = obj71[key];
         }
     });
 
    // console.log('obj72', obj1)
    // console.log('obj73', obj73)
   //  console.log('obj74-73', obj73)
    //  console.log('obj74-2', obj73.pp_status.pending_qty)
     const keyName = "Partially Fulfilled";
      obj1["Pending"] = {
         order_status: "Pending",
         total_orders: parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0) + parseInt((obj1.Placed && obj1.Placed.total_orders)?obj1.Placed.total_orders:0),
  
         unique_supplier_count: (parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0) + parseInt((obj1.Placed && obj1.Placed.unique_supplier_count)?obj1.Placed.unique_supplier_count:0)),
  
         total_knits: (parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0) + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0)),
  
        // knits_volume: (parseInt((obj72.pp_status && obj72.pp_status.pending_qty)?obj72.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)),
 
         knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)) - (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj72.pp_status && obj72.pp_status.total_received_qty)?obj72.pp_status.total_received_qty:0)),
  
         total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0) + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0)),
  
        // woven_volume: (parseInt((obj73.pp_status && obj73.pp_status.pending_qty)?obj73.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ),
 
        woven_volume:  (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ) - (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj73.pp_status && obj73.pp_status.total_received_qty)?obj73.pp_status.total_received_qty:0) ),
  
         total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  +  parseInt((obj1.Placed && obj1.Placed.total_na)?obj1.Placed.total_na:0)),
  
         volume_na: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na)?obj1.Placed.volume_na:0)),
 
         volume_na_kg: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_kg)?obj1.Placed.volume_na_kg:0)),
 
         volume_na_meter: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_meter)?obj1.Placed.volume_na_meter:0)),
 
         volume_na_pieces: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_pieces)?obj1.Placed.volume_na_pieces:0)),
 
         volume_na_null: (parseInt((obj74.pp_status && obj74.pp_status.pending_qty)?obj74.pp_status.pending_qty:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_null)?obj1.Placed.volume_na_null:0)),

         total_kg_spg: (parseInt((obj76[keyName] && obj76[keyName].kg_count)?obj76[keyName].kg_count:0) + parseInt((obj75.Placed && obj75.Placed.kg_count)?obj75.Placed.kg_count:0)),

        total_mtr_spg: (parseInt((obj76[keyName] && obj76[keyName].mtr_count)?obj76[keyName].mtr_count:0) + parseInt((obj75.Placed && obj75.Placed.mtr_count)?obj75.Placed.mtr_count:0)),
        
        total_pcs_spg: (parseInt((obj76[keyName] && obj76[keyName].pcs_count)?obj76[keyName].pcs_count:0) + parseInt((obj75.Placed && obj75.Placed.pcs_count)?obj75.Placed.pcs_count:0)),

        total_kg_volume_spg: (parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0) + parseInt((obj75.Placed && obj75.Placed.kg_volume)?obj75.Placed.kg_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_kg)?obj76[keyName].received_qty_kg:0)),

        total_mtr_volume_spg:(parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0) + parseInt((obj75.Placed && obj75.Placed.mtr_volume)?obj75.Placed.mtr_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_mtr)?obj76[keyName].received_qty_mtr:0)),

        total_mtr_volume_spg: (parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0) + parseInt((obj75.Placed && obj75.Placed.pcs_volume)?obj75.Placed.pcs_volume:0) + parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)) - (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0) + parseInt((obj76[keyName] && obj76[keyName].received_qty_pcs)?obj76[keyName].received_qty_pcs:0)),
         description: 'Pending Orders'
     };
 
     console.log('hhhhhhh',obj1)
 
     obj1["TotalFulfilled"] = {
         order_status: "fulfilled & Partially Fulfilled",
         total_orders: parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0),
         unique_supplier_count: (parseInt((obj1.Fulfilled && obj1.Fulfilled.unique_supplier_count)?obj1.Fulfilled.unique_supplier_count:0)  + parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0)),
         total_knits: (parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0)  + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0)),
         knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj72.pp_status && obj72.pp_status.total_received_qty)?obj72.pp_status.total_received_qty:0)),
         total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0)),
         woven_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj73.pp_status && obj73.pp_status.total_received_qty)?obj73.pp_status.total_received_qty:0) ),
         total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_na)?obj1.Fulfilled.total_na:0)),
         volume_na: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na)?obj1.Fulfilled.volume_na:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),
 
         volume_na_kg: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_kg)?obj1.Fulfilled.volume_na_kg:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),
 
         volume_na_meter: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_meter)?obj1.Fulfilled.volume_na_meter:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),
 
         volume_na_pieces: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_pieces)?obj1.Fulfilled.volume_na_pieces:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),
 
         volume_na_null: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_null)?obj1.Fulfilled.volume_na_null:0)  + parseInt((obj74.pp_status && obj74.pp_status.total_received_qty)?obj74.pp_status.total_received_qty:0)),

         total_kg_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_count)?obj75.Fulfilled.kg_count:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_count)?obj75[keyName].kg_count:0)),

       total_mtr_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_count)?obj75.Fulfilled.mtr_count:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_count)?obj75[keyName].mtr_count:0)),
       
       total_pcs_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_count)?obj75.Fulfilled.pcs_count:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_count)?obj75[keyName].pcs_count:0)),

       total_kg_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0)),

       total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0)),

       total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0)),

         description: 'fulfilled & Partially Fulfilled'
     };
 
     obj1["TotalReceived"] = {
         order_status: "TotalReceived",
         total_orders: parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0) + parseInt((obj1.Placed && obj1.Placed.total_orders)?obj1.Placed.total_orders:0),
 
         unique_supplier_count: (parseInt((obj1.Fulfilled && obj1.Fulfilled.unique_supplier_count)?obj1.Fulfilled.unique_supplier_count:0)  + parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0) + parseInt((obj1.Placed && obj1.Placed.unique_supplier_count)?obj1.Placed.unique_supplier_count:0)),
 
         total_knits: (parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0)  + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0) + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0)),
 
         knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0) + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)),
 
         total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0) + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0)),
 
         woven_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0) + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) ),
 
         total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_na)?obj1.Fulfilled.total_na:0) +  parseInt((obj1.Placed && obj1.Placed.total_na)?obj1.Placed.total_na:0)),
 
         volume_na: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na)?obj1.Fulfilled.volume_na:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na)?obj1[keyName].volume_na:0) + parseInt((obj1.Placed && obj1.Placed.volume_na)?obj1.Placed.volume_na:0)),
 
         volume_na_kg: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_kg)?obj1.Fulfilled.volume_na_kg:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_kg)?obj1[keyName].volume_na_kg:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_kg)?obj1.Placed.volume_na_kg:0)),
 
         volume_na_meter: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_meter)?obj1.Fulfilled.volume_na_meter:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_meter)?obj1[keyName].volume_na_meter:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_meter)?obj1.Placed.volume_na_meter:0)),
 
         volume_na_pieces: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_pieces)?obj1.Fulfilled.volume_na_pieces:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_pieces)?obj1[keyName].volume_na_pieces:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_pieces)?obj1.Placed.volume_na_pieces:0)),
 
         volume_na_null: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na_null)?obj1.Fulfilled.volume_na_null:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na_null)?obj1[keyName].volume_na_null:0) + parseInt((obj1.Placed && obj1.Placed.volume_na_null)?obj1.Placed.volume_na_null:0)),

         
        total_kg_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_count)?obj75.Fulfilled.kg_count:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_count)?obj75[keyName].kg_count:0) + parseInt((obj75.Placed && obj75.Placed.kg_count)?obj75.Placed.kg_count:0)),

        total_mtr_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_count)?obj75.Fulfilled.mtr_count:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_count)?obj75[keyName].mtr_count:0) + parseInt((obj75.Placed && obj75.Placed.mtr_count)?obj75.Placed.mtr_count:0)),
        
        total_pcs_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_count)?obj75.Fulfilled.pcs_count:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_count)?obj75[keyName].pcs_count:0) + parseInt((obj75.Placed && obj75.Placed.pcs_count)?obj75.Placed.pcs_count:0)),

        total_kg_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.kg_volume)?obj75.Fulfilled.kg_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].kg_volume)?obj75[keyName].kg_volume:0) + parseInt((obj75.Placed && obj75.Placed.kg_volume)?obj75.Placed.kg_volume:0)),

        total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.mtr_volume)?obj75.Fulfilled.mtr_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].mtr_volume)?obj75[keyName].mtr_volume:0) + parseInt((obj75.Placed && obj75.Placed.mtr_volume)?obj75.Placed.mtr_volume:0)),

        total_mtr_volume_spg: (parseInt((obj75.Fulfilled && obj75.Fulfilled.pcs_volume)?obj75.Fulfilled.pcs_volume:0)  + parseInt((obj75[keyName] && obj75[keyName].pcs_volume)?obj75[keyName].pcs_volume:0) + parseInt((obj75.Placed && obj75.Placed.pcs_volume)?obj75.Placed.pcs_volume:0)),

         description: 'TotalReceived'
     };

     console.log('test12',obj1)

     obj1["Cancelled"]['total_kg_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_count)?obj75.Cancelled.kg_count:0));
     obj1["Cancelled"]['total_mtr_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_count)?obj75.Cancelled.mtr_count:0));       
     obj1["Cancelled"]['total_pcs_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_count)?obj75.Cancelled.pcs_count:0));
     obj1["Cancelled"]['total_kg_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_volume)?obj75.Cancelled.kg_volume:0));
     obj1["Cancelled"]['total_mtr_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_volume)?obj75.Cancelled.mtr_volume:0));
     obj1["Cancelled"]['total_pcs_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_volume)?obj75.Fulfilled.pcs_volume:0));
 
     
  // const keys = ["total_orders", "Fulfilled", "Partially Fulfilled", "Placed", "Pending", "Open","Cancelled"];
     const keys = [ "Fulfilled", "Placed", "Pending", "Open","Cancelled"];
     keys.forEach(key => {
         if (!obj1.hasOwnProperty(key)) {
             obj1[key] = {
                 order_status: key,
                 total_orders: 0,
                 unique_supplier_count: 0,
                 total_knits: 0,
                 product_classification: "",
                 knits_volume: 0,
                 total_woven: 0,
                 woven_volume: 0
             };
         }
     });
     
     const birlaNameskeys = ["Livaeco viscose", "Birla viscose", "Birla Viscose FSC", "Liva Reviva", "Livaeco M.Modal","Livaeco M.Modal & Livaeco viscose","Birla Excel","Livaeco Modal","Birla M.Modal","Livaeco Modal & Livaeco viscose","Birla Modal","Birla Anti microbial","Spunshades Eco-enhanced","Liva Spunshade FSC","Birla Spunshades","Liva Reviva x Circulose","Birla Spunshades AM","Liva Sno"];
     birlaNameskeys.forEach(key => {
         if (!obj4.hasOwnProperty(key)) {
             obj4[key] = {
                 birla_fibre_name: key,
                 total_fibre_count: 0,
                 woven_fibre_count: 0,
                 knit_fibre_count: 0
             };
         }
     });
 
     birlaNameskeys.forEach(key => {
         if (!obj5.hasOwnProperty(key)) {
             obj5[key] = {
                 birla_fibre_name: key,
                 total_fibre_count: 0,
                 woven_fibre_count: 0,
                 knit_fibre_count: 0
             };
         }
     });
 
     birlaNameskeys.forEach(key => {
         if (!obj6.hasOwnProperty(key)) {
             obj6[key] = {
                 birla_fibre_name: key,
                 total_fibre_count: 0,
                 woven_fibre_count: 0,
                 knit_fibre_count: 0
             };
         }
     });
 
     console.log('birla111',obj1)
 
     //delete obj1.keyName;
     
     const orderDTO = Object.values(obj1).map(order => new orderStatusMapper().map(order));
    // const topBuyer = Object.values(getTopBuyerNames).map(order => new topBuyerSellerDTOMapper().map(order));
   //  const topSeller = Object.values(getTopSupplierNames).map(order => new topBuyerSellerDTOMapper().map(order));
    // const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
     //const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
    // const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
     // console.log('orderDto is', orderDTO)
     const orderStatusCount = orderDTO.reduce((acc, item) => {
         const [key, value] = Object.entries(item)[0];
         acc[key] = value;
         return acc;
       }, {});
 
    //  const birlaStatusCount = birlaCountDTO.reduce((acc, item) => {
    //      const [key, value] = Object.entries(item)[0];
    //      acc[key] = value;
    //      return acc;
    //    }, {});
 
    //    const birlaKnitStatusCount = birlaKnitCountDTO.reduce((acc, item) => {
    //      const [key, value] = Object.entries(item)[0];
    //      acc[key] = value;
    //      return acc;
    //    }, {});
 
    //    const birlaWovenStatusCount = birlaWovenCountDTO.reduce((acc, item) => {
    //      const [key, value] = Object.entries(item)[0];
    //      acc[key] = value;
    //      return acc;
    //    }, {});
 
     //   const topBuyersList = topBuyer.reduce((acc, item) => {
     //     const [key, value] = Object.entries(item)[0];
     //     acc[key] = value;
     //     return acc;
     //   }, {});
 
  //  const topBuyersList =  Object.assign({}, ...topBuyer);
 
      // console.log('TotBuyer',topBuyersList)
 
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
 
 
     const birlaWiseCountWithKintsWoven  = await dashboardOrdersDAO.getBirlaWiseCountReceivedOrders(results)
 
     const groupedDataBirlaWise = {};
     
     birlaWiseCountWithKintsWoven.forEach(item => {
         const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
       
         // Ensure status object exists
         if (!groupedDataBirlaWise[order_status]) {
           groupedDataBirlaWise[order_status] = {};
         }
       
         // Ensure time bucket object exists
         if (!groupedDataBirlaWise[order_status][time_bucket]) {
           groupedDataBirlaWise[order_status][time_bucket] = {};
         }
       
         // Assign fibre counts keyed by fibre name
         groupedDataBirlaWise[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
       });
 
       const birlaWiseCountFulfilledWithKintsWoven  = await dashboardOrdersDAO.getBirlaWiseCountFulfilledReceivedOrders(results)
 
         const groupedDataBirlaWiseFulfilled = {};
         
         birlaWiseCountFulfilledWithKintsWoven.forEach(item => {
             const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
             
             // Ensure status object exists
             if (!groupedDataBirlaWiseFulfilled[order_status]) {
                 groupedDataBirlaWiseFulfilled[order_status] = {};
             }
             
             // Ensure time bucket object exists
             if (!groupedDataBirlaWiseFulfilled[order_status][time_bucket]) {
                 groupedDataBirlaWiseFulfilled[order_status][time_bucket] = {};
             }
             
             // Assign fibre counts keyed by fibre name
             groupedDataBirlaWiseFulfilled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
             });
 
         const birlaWiseCountPartFulfilledWithKintsWoven  = await dashboardOrdersDAO.getBirlaWiseCountPartFulfilledReceivedOrders(results)
 
             const groupedDataBirlaWisePartFulfilled = {};
             
             birlaWiseCountPartFulfilledWithKintsWoven.forEach(item => {
                 const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
             
                 // Ensure status object exists
                 if (!groupedDataBirlaWisePartFulfilled[order_status]) {
                     groupedDataBirlaWisePartFulfilled[order_status] = {};
                 }
             
                 // Ensure time bucket object exists
                 if (!groupedDataBirlaWisePartFulfilled[order_status][time_bucket]) {
                     groupedDataBirlaWisePartFulfilled[order_status][time_bucket] = {};
                 }
             
                 // Assign fibre counts keyed by fibre name
                 groupedDataBirlaWisePartFulfilled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
             });
 
        //  const birlaWiseCountCancelledWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountCancelledSentOrders(results)
 
        //      const groupedDataBirlaWisePartCancelled = {};
             
        //      birlaWiseCountCancelledWithKintsWoven.forEach(item => {
        //          const { order_status, time_bucket, birla_fibre_name, total_fibre_count } = item;
             
        //          // Ensure status object exists
        //          if (!groupedDataBirlaWisePartCancelled[order_status]) {
        //              groupedDataBirlaWisePartCancelled[order_status] = {};
        //          }
             
        //          // Ensure time bucket object exists
        //          if (!groupedDataBirlaWisePartCancelled[order_status][time_bucket]) {
        //              groupedDataBirlaWisePartCancelled[order_status][time_bucket] = {};
        //          }
             
        //          // Assign fibre counts keyed by fibre name
        //          groupedDataBirlaWisePartCancelled[order_status][time_bucket][birla_fibre_name] = Number(total_fibre_count);
        //      });
 
     const transformed = [
         birlawiseKnitsCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.knit_fibre_count;
           return acc;
         }, {})
       ];
     
       const transformed2 = [
         birlaWiseWovenCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.woven_fibre_count;
           return acc;
         }, {})
       ];
 
       // for fulfilled
 
       const transformedFulfilled = [
         birlawiseFulfilledKnitsCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.knit_fibre_count;
           return acc;
         }, {})
       ];
     
       const transformed2Fulfilled = [
         birlaWiseFullfilledWovenCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.woven_fibre_count;
           return acc;
         }, {})
       ];
 
        // for Partially fulfilled
 //console.log('birlawisePPKnitsCount',birlawisePPKnitsCount)
        const transformedPartFulfilled = [
         birlawisePPKnitsCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.knit_fibre_count;
           return acc;
         }, {})
       ];
     
       const transformed2PartFulfilled = [
         birlaWisePPWovenCount.reduce((acc, item) => {
           acc[item.birla_fibre_name] = item.woven_fibre_count;
           return acc;
         }, {})
       ];
 
     
        // for Cancelled
 
     //    const transformedCancelled = [
     //     birlawiseCancelledKnitsCount.reduce((acc, item) => {
     //       acc[item.birla_fibre_name] = item.knit_fibre_count;
     //       return acc;
     //     }, {})
     //   ];
     
     //   const transformed2Cancelled = [
     //     birlaWiseCancelledWovenCount.reduce((acc, item) => {
     //       acc[item.birla_fibre_name] = item.woven_fibre_count;
     //       return acc;
     //     }, {})
     //   ];
 
 
     
     
     //  groupedData.birlaFibreKnitsVolume = transformed
     //  groupedData.birlaFibreWovenVolume = transformed2
 
 
 
 
 const orders  = (results?.companyTypeId == 2) ? await dashboardOrdersDAO.getVolumeKgMeterReceivedOrders(results) : await dashboardOrdersDAO.getVolumeKnitsWovenReceivedOrders(results)
 //console.log('wechecking',orders)
 const groupedData = {};
 
 orders.forEach(
   ({
     order_status,
     order_month,
     total_count,
     total_knits,
     knits_volume,
     total_woven,
     woven_volume,
     total_na,
     volume_na
   }) => {
     if (!groupedData[order_status]) {
       groupedData[order_status] = { years: {} };
     }
 
     groupedData[order_status].years[order_month] = {
       total_count: Number(total_count),
       total_knits: Number(total_knits),
       knits_volume: Number(knits_volume),
       total_woven: Number(total_woven),
       woven_volume: Number(woven_volume),
       total_na: Number(total_na),
       volume_na: Number(volume_na)
     };
 
     if (order_status === "Placed") {
               groupedData[order_status].birlaFibreKnitsVolume = transformed[0];
               groupedData[order_status].birlaFibreWovenVolume = transformed2[0]
             } 
             if (order_status === "Fulfilled") {
                 groupedData[order_status].birlaFibreKnitsVolume = transformedFulfilled[0];
                 groupedData[order_status].birlaFibreWovenVolume = transformed2Fulfilled[0]
             }
             if (order_status === "Partially Fulfilled") {
                 groupedData[order_status].birlaFibreKnitsVolume = transformedPartFulfilled[0];
                 groupedData[order_status].birlaFibreWovenVolume = transformed2PartFulfilled[0]
             }
            // if (order_status === "Cancelled") {
                // groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled[0];
                // groupedData[order_status].birlaFibreWovenVolume = transformed2Cancelled[0]
            // }
   }
 );
 
 //if (order_status === "Placed") {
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
 
 //}
 
 ////if (order_status === "Fulfilled") {
 
     Object.keys(groupedDataBirlaWiseFulfilled).forEach(order_status => {
         // skip if birlaWiseCount[order_status] is undefined
         if (!groupedDataBirlaWiseFulfilled[order_status]) return;
       
         // ensure status exists in groupedData
         if (!groupedData[order_status]) {
           groupedData[order_status] = { years: {} };
         }
       
         Object.keys(groupedDataBirlaWiseFulfilled[order_status]).forEach(year => {
           // ensure year exists in groupedData
           if (!groupedData[order_status].years[year]) {
             groupedData[order_status].years[year] = {};
           }
       
           // attach fibre counts
           groupedData[order_status].years[year].birlaFibreCounts =
           groupedDataBirlaWiseFulfilled[order_status][year];
         });
       });
 
 //}
 
 //if (order_status === "Partially Fulfilled") {
 
     Object.keys(groupedDataBirlaWisePartFulfilled).forEach(order_status => {
         // skip if birlaWiseCount[order_status] is undefined
         if (!groupedDataBirlaWisePartFulfilled[order_status]) return;
       
         // ensure status exists in groupedData
         if (!groupedData[order_status]) {
           groupedData[order_status] = { years: {} };
         }
       
         Object.keys(groupedDataBirlaWisePartFulfilled[order_status]).forEach(year => {
           // ensure year exists in groupedData
           if (!groupedData[order_status].years[year]) {
             groupedData[order_status].years[year] = {};
           }
       
           // attach fibre counts
           groupedData[order_status].years[year].birlaFibreCounts =
           groupedDataBirlaWisePartFulfilled[order_status][year];
         });
       });
 
 //}
 
 //if (order_status === "Cancelled") {
 
     // Object.keys(groupedDataBirlaWisePartCancelled).forEach(order_status => {
     //     // skip if birlaWiseCount[order_status] is undefined
     //     if (!groupedDataBirlaWisePartCancelled[order_status]) return;
       
     //     // ensure status exists in groupedData
     //     if (!groupedData[order_status]) {
     //       groupedData[order_status] = { years: {} };
     //     }
       
     //     Object.keys(groupedDataBirlaWisePartCancelled[order_status]).forEach(year => {
     //       // ensure year exists in groupedData
     //       if (!groupedData[order_status].years[year]) {
     //         groupedData[order_status].years[year] = {};
     //       }
       
     //       // attach fibre counts
     //       groupedData[order_status].years[year].birlaFibreCounts =
     //       groupedDataBirlaWisePartCancelled[order_status][year];
     //     });
     //   });
 
 //}
 
 // orders.forEach(
 //   ({
 //     order_status,
 //     order_month,
 //     total_count,
 //     total_knits,
 //     knits_volume,
 //     total_woven,
 //     woven_volume,
 //     total_na,
 //     volume_na,
 //     birlaFibreKnitsVolume,
 //     birlaFibreWovenVolume
 //   }) => {
 //     // Ensure status object exists
 //     if (!groupedData[order_status]) {
 //       groupedData[order_status] = { years: {} };
 //     }
 
 //     // Add the year/month entry under "years"
 //     groupedData[order_status].years[order_month] = {
 //       total_count: Number(total_count),
 //       total_knits: Number(total_knits),
 //       knits_volume: Number(knits_volume),
 //       total_woven: Number(total_woven),
 //       woven_volume: Number(woven_volume),
 //       total_na: Number(total_na),
 //       volume_na: Number(volume_na)
 //     };
 
 //     // Check if status is "Placed" and assign to a special property
 //     if (order_status === "Placed") {
 //       groupedData[order_status].birlaFibreKnitsVolume = transformed;
 //       groupedData[order_status].birlaFibrWovenVolume = transformed2
 //     } 
 //     if (order_status === "Fulfilled") {
 //         groupedData[order_status].birlaFibreKnitsVolume = transformedFulfilled;
 //         groupedData[order_status].birlaFibrWovenVolume = transformed2Fulfilled
 //     }
 //     if (order_status === "Partially Fulfilled") {
 //         groupedData[order_status].birlaFibreKnitsVolume = transformedPartFulfilled;
 //         groupedData[order_status].birlaFibrWovenVolume = transformed2PartFulfilled
 //     }
 //     if (order_status === "Cancelled") {
 //         groupedData[order_status].birlaFibreKnitsVolume = transformedCancelled;
 //         groupedData[order_status].birlaFibrWovenVolume = transformed2Cancelled
 //     }
 //   }
 // );
 
 
 // Object.keys(groupedDataBirlaWise).forEach(order_status => {
 //     // Ensure the status exists in groupedData
 //     if (!groupedData[order_status]) {
 //       groupedData[order_status] = { years: {} };
 //     }
   
 //     // Loop through each year in birlaWiseCount for this status
 //     Object.keys(groupedDataBirlaWise[order_status]).forEach(year => {
 //       // Ensure the year exists in groupedData
 //       if (!groupedData[order_status].years[year]) {
 //         groupedData[order_status].years[year] = {};
 //       }
   
 //       // Attach fibre counts under "birlaFibreCounts"
 //       groupedData[order_status].years[year].birlaFibreCounts =
 //         birlaWiseCount[order_status][year];
 //     });
 //   });
 
 
 
 console.log('weHrer', orderStatusCount)
 
 delete orderStatusCount["Partially Fulfilled"];
 delete orderStatusCount["open"];
 delete orderStatusCount["totalOrder"];

//orderStatusCount["cancelled"]['total_kg_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_count)?obj75.Cancelled.kg_count:0));
//orderStatusCount["cancelled"]['total_mtr_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_count)?obj75.Cancelled.mtr_count:0));       
//orderStatusCount["cancelled"]['total_pcs_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_count)?obj75.Cancelled.pcs_count:0));
//orderStatusCount["cancelled"]['total_kg_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.kg_volume)?obj75.Cancelled.kg_volume:0));
//orderStatusCount["cancelled"]['total_mtr_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.mtr_volume)?obj75.Cancelled.mtr_volume:0));
//orderStatusCount["cancelled"]['total_pcs_volume_spg'] = (parseInt((obj75.Cancelled && obj75.Cancelled.pcs_volume)?obj75.Fulfilled.pcs_volume:0));
 orderStatusCount["cancelled"]['description'] = 'Cancelled Orders'
 //delete orderStatusCount["placed"];
 
 const orderedKeys = ["received", "fulfilled & Partially Fulfilled", "pending", "cancelled"];
 
 const reorderedSentOrderCount = {};
 orderedKeys.forEach(key => {
   reorderedSentOrderCount[key] = orderStatusCount[key];
 });
 

const sortedReceivedOrders = {
    Received: groupedData.Placed,
    ...groupedData
    
  };
  delete sortedReceivedOrders.Placed;
      
     return {
        
         cardsData:reorderedSentOrderCount,
         graphsData:sortedReceivedOrders,
        // birlaWiseCount: groupedDataBirlaWise,
         // knitsStatus: obj2,
         // wovenStatus: obj3,
        // birlaWiseCount:birlaStatusCount,
       // birlawiseKnitsCount:birlawiseKnitsCount,
        // birlawiseKnitsCount:birlaKnitStatusCount,
        // birlaWiseWovenCount:birlaWovenStatusCount,
        // topBuyers: topBuyer,
        // topSuppliers:topSeller
       };
 }

const getReceivedOrdersRecords1 = async (results) => {
    //console.log('result check',results)
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
    // if(results?.supplierName == ''){
    //     results.supplierName = 0
    // }
    const totalOrdersStatus = await dashboardDAO.uniqueSuppliersCountReceviedOrders(results)
    console.log('totalOrdersStatus',totalOrdersStatus)
    const totalKnitsStatus = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.getReceivedOrderknitsStatus(results)
    const totalWovenStatus = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.getReceivedOrderWovenStatus(results)
    const totalNaStatus =  (results?.productClassification == 'Knit' || results?.productClassification == 'Woven') ? [] :await dashboardDAO.getReceivedOrderNaStatus(results)
    //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountReceivedOrders(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitsCountSentOrders(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCountSentOrders(results)
    //const getTopBuyerNames = await dashboardDAO.getTopBuyerNames(results)
    //const getTopSupplierNames = await dashboardDAO.getTopSupplierNames(results)

    const obj1 = totalOrdersStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj2 = totalKnitsStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});

    const obj3 = totalWovenStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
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

    const obj71 = totalNaStatus.reduce((acc, curr) => {
        acc[curr.order_status] = curr;
        return acc;
    }, {});
    
    Object.keys(obj2).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj2[key] };
        } else {
            obj1[key] = obj2[key];
        }
    });

    Object.keys(obj3).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj3[key] };
        } else {
            obj1[key] = obj3[key];
        }
    });

    Object.keys(obj71).forEach(key => {
        if (obj1[key]) {
            obj1[key] = { ...obj1[key], ...obj71[key] };
        } else {
            obj1[key] = obj71[key];
        }
    });
    const keyName = "Partially Fulfilled";
    obj1["Pending"] = {
        order_status: "Pending",
        total_orders: obj1.total_orders.total_orders - (parseInt((obj1.Cancelled && obj1.Cancelled.total_orders)?obj1.Cancelled.total_orders : 0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0)),
        unique_supplier_count: (parseInt((obj1.Open && obj1.Open.unique_supplier_count)?obj1.Open.unique_supplier_count:0)  + parseInt((obj1.Placed && obj1.Placed.unique_supplier_count)?obj1.Placed.unique_supplier_count:0)),
        total_knits: (parseInt((obj1.Open && obj1.Open.total_knits)?obj1.Open.total_knits:0)  + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0)),
        knits_volume: (parseInt((obj1.Open && obj1.Open.knits_volume)?obj1.Open.knits_volume:0)  + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0)),
        total_woven: (parseInt((obj1.Open && obj1.Open.total_woven)?obj1.Open.total_woven:0)  + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0)),
        woven_volume: (parseInt((obj1.Open && obj1.Open.woven_volume)?obj1.Open.woven_volume:0)  + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0)),
    };

    obj1["TotalFulfilled"] = {
        order_status: "fulfilled & Partially Fulfilled",
        total_orders: parseInt((obj1.Fulfilled && obj1.Fulfilled.total_orders)?obj1.Fulfilled.total_orders:0) + parseInt((obj1[keyName] && obj1[keyName].total_orders)?obj1[keyName].total_orders:0),
        unique_supplier_count: (parseInt((obj1.Fulfilled && obj1.Fulfilled.unique_supplier_count)?obj1.Fulfilled.unique_supplier_count:0)  + parseInt((obj1[keyName] && obj1[keyName].unique_supplier_count)?obj1[keyName].unique_supplier_count:0)),
        total_knits: (parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0)  + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0)),
        knits_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0)),
        total_woven: (parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0)),
        woven_volume: (parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0)  + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0)),
        total_na: (parseInt((obj1[keyName] && obj1[keyName].total_na)?obj1[keyName].total_na:0)  + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_na)?obj1.Fulfilled.total_na:0)),
        volume_na: (parseInt((obj1.Fulfilled && obj1.Fulfilled.volume_na)?obj1.Fulfilled.volume_na:0)  + parseInt((obj1[keyName] && obj1[keyName].volume_na)?obj1[keyName].volume_na:0)),
    };
  //  console.log('checking2',obj1)
  //  console.log('checking6',parseInt((obj1.Open && obj1.Open.total_knits) ? obj1.Open.total_knits : 0))

    // obj1.total_orders.total_knits = parseInt((obj1.Open && obj1.Open.total_knits) ? obj1.Open.total_knits : 0)  + parseInt((obj1.Placed && obj1.Placed.total_knits)?obj1.Placed.total_knits:0) + parseInt((obj1.Cancelled && obj1.Cancelled.total_knits)?obj1.Cancelled.total_knits:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_knits)?obj1.Fulfilled.total_knits:0) + parseInt((obj1[keyName] && obj1[keyName].total_knits)?obj1[keyName].total_knits:0);
    // obj1.total_orders.knits_volume = parseInt((obj1.Open && obj1.Open.knits_volume)?obj1.Open.knits_volume:0)  + parseInt((obj1.Placed && obj1.Placed.knits_volume)?obj1.Placed.knits_volume:0) + parseInt((obj1.Cancelled && obj1.Cancelled.knits_volume)?obj1.Cancelled.knits_volume:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.knits_volume)?obj1.Fulfilled.knits_volume:0) + parseInt((obj1[keyName] && obj1[keyName].knits_volume)?obj1[keyName].knits_volume:0);
    // obj1.total_orders.total_woven = (parseInt((obj1.Open && obj1.Open.total_woven)?obj1.Open.total_woven:0)  + parseInt((obj1.Placed && obj1.Placed.total_woven)?obj1.Placed.total_woven:0) + parseInt((obj1.Cancelled && obj1.Cancelled.total_woven)?obj1.Cancelled.total_woven:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.total_woven)?obj1.Fulfilled.total_woven:0) + parseInt((obj1[keyName] && obj1[keyName].total_woven)?obj1[keyName].total_woven:0));
    // obj1.total_orders.woven_volume = (parseInt((obj1.Open && obj1.Open.woven_volume)?obj1.Open.woven_volume:0)  + parseInt((obj1.Placed && obj1.Placed.woven_volume)?obj1.Placed.woven_volume:0) + parseInt((obj1.Cancelled && obj1.Cancelled.woven_volume)?obj1.Cancelled.woven_volume:0) + parseInt((obj1.Fulfilled && obj1.Fulfilled.woven_volume)?obj1.Fulfilled.woven_volume:0) + parseInt((obj1[keyName] && obj1[keyName].woven_volume)?obj1[keyName].woven_volume:0));
    
    const keys = [ "Fulfilled", "Placed", "Pending", "Open","Cancelled"];
    keys.forEach(key => {
        if (!obj1.hasOwnProperty(key)) {
            obj1[key] = {
                order_status: key,
                total_orders: 0,
                unique_supplier_count: 0,
                total_knits: 0,
                product_classification: "",
                knits_volume: 0,
                total_woven: 0,
                woven_volume: 0
            };
        }
    });
    
    // const birlaNameskeys = ["Livaeco viscose", "Birla viscose", "Birla Viscose FSC", "Liva Reviva", "Livaeco M.Modal","Livaeco M.Modal & Livaeco viscose","Birla Excel","Livaeco Modal","Birla M.Modal","Livaeco Modal & Livaeco viscose","Birla Modal","Birla Anti microbial","Spunshades Eco-enhanced","Liva Spunshade FSC","Birla Spunshades","Liva Reviva x Circulose","Birla Spunshades AM","Liva Sno"];
    // birlaNameskeys.forEach(key => {
    //     if (!obj4.hasOwnProperty(key)) {
    //         obj4[key] = {
    //             birla_fibre_name: key,
    //             total_fibre_count: 0,
    //             woven_fibre_count: 0,
    //             knit_fibre_count: 0
    //         };
    //     }
    // });

    // birlaNameskeys.forEach(key => {
    //     if (!obj5.hasOwnProperty(key)) {
    //         obj5[key] = {
    //             birla_fibre_name: key,
    //             total_fibre_count: 0,
    //             woven_fibre_count: 0,
    //             knit_fibre_count: 0
    //         };
    //     }
    // });

    // birlaNameskeys.forEach(key => {
    //     if (!obj6.hasOwnProperty(key)) {
    //         obj6[key] = {
    //             birla_fibre_name: key,
    //             total_fibre_count: 0,
    //             woven_fibre_count: 0,
    //             knit_fibre_count: 0
    //         };
    //     }
    // });

   // console.log('birla',obj1)
    
    const orderDTO = Object.values(obj1).map(order => new orderStatusMapper().map(order));
   // const topBuyer = Object.values(getTopBuyerNames).map(order => new topBuyerSellerDTOMapper().map(order));
   // const topSeller = Object.values(getTopSupplierNames).map(order => new topBuyerSellerDTOMapper().map(order));
    //const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
  //  const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
  //  const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
    const orderStatusCount = orderDTO.reduce((acc, item) => {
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

    //   const topBuyersList = topBuyer.reduce((acc, item) => {
    //     const [key, value] = Object.entries(item)[0];
    //     acc[key] = value;
    //     return acc;
    //   }, {});

 //  const topBuyersList =  Object.assign({}, ...topBuyer);

     // console.log('TotBuyer',topBuyersList)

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

const orders  = await dashboardNewDAO.getVolumeKnitsWovenReceviedOrders(results)

const groupedData = {};

orders.forEach(({ order_status,total_count, order_month,total_knits, knits_volume, total_woven, woven_volume }) => {
  if (!groupedData[order_status]) {
    groupedData[order_status] = {};
  }

  groupedData[order_status][order_month] = {
    total_count: Number(total_count),
    total_knits: Number(total_knits),
    knits_volume: Number(knits_volume),
    total_woven: Number(total_woven),
    woven_volume: Number(woven_volume),

    // unique_supplier_count: unique_supplier_count
  };
});

const birlaWiseCountWithKintsWoven  = await dashboardNewDAO.getBirlaWiseCountReceivedOrders(results)

const groupedDataBirlaWise = {};

birlaWiseCountWithKintsWoven.forEach(({ product_classification,total_fibre_count, time_bucket,birla_fibre_name }) => {
  if (!groupedDataBirlaWise[product_classification]) {
    groupedDataBirlaWise[product_classification] = {};
  }

  groupedDataBirlaWise[product_classification][time_bucket] = {
    total_fibre_count: Number(total_fibre_count),
    birla_fibre_name: birla_fibre_name,
    //knits_volume: Number(knits_volume),
   // total_woven: Number(total_woven),
   // woven_volume: Number(woven_volume),

    // unique_supplier_count: unique_supplier_count
  };
});

delete orderStatusCount["Partially Fulfilled"];
delete orderStatusCount["open"];
delete orderStatusCount["totalOrder"];

const orderedKeys = ["placed", "fulfilled & Partially Fulfilled", "pending", "cancelled"];

const reorderedSentOrderCount = {};
orderedKeys.forEach(key => {
  reorderedSentOrderCount[key] = orderStatusCount[key];
});

const transformed = [
    birlawiseKnitsCount.reduce((acc, item) => {
      acc[item.birla_fibre_name] = item.knit_fibre_count;
      return acc;
    }, {})
  ];

  const transformed2 = [
    birlaWiseWovenCount.reduce((acc, item) => {
      acc[item.birla_fibre_name] = item.woven_fibre_count;
      return acc;
    }, {})
  ];

  groupedData.birlaFibreKnitsVolume = transformed
  groupedData.birlaFibreWovenVolume = transformed2
    return {
       
        cardData:orderStatusCount,
        graphData:groupedData,
        // knitsStatus: obj2,
        // wovenStatus: obj3,
       // birlaWiseCount:birlaStatusCount,
      //  birlawiseKnitsCount:birlaKnitStatusCount,
     // birlawiseKnitsCount:birlawiseKnitsCount,
      ///  birlaWiseWovenCount:birlaWovenStatusCount,
        
      };
}

const getBirlaFibreNames = async () => {
    return await dashboardDAO.getBirlaFibreNames()
   
}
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
    const birlaWiseCount = await dashboardNewDAO.getBirlaWiseCountDispatchShipment(results)
    const birlaWiseWovenCount = (results?.productClassification == 'Knit') ? [] : await dashboardDAO.birlaFibreWiseWovenCountDispatchedShipments(results)
    const birlawiseKnitsCount = (results?.productClassification == 'Woven') ? [] : await dashboardDAO.birlaFibreWiseKnitCountDispatchedShipments(results)
    const totalNaStatus = await dashboardDAO.getDispatchShipmentsNaStatus(results)

    

    console.log('birlawiseKnitsCount',birlawiseKnitsCount)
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

    const birlaNameskeys = ["Livaeco viscose", "Liva Reviva", "Livaeco M.Modal","Birla Excel","Livaeco Modal","Spunshades Eco-enhanced","Liva Reviva x Circulose"];
    // Remove keys not in birlaNameskeys
    Object.keys(obj4).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });
// Add missing keys
    birlaNameskeys.forEach(key => {
        if (!obj4.hasOwnProperty(key)) {
            obj4[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });
// Remove keys not in birlaNameskeys
    Object.keys(obj5).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });
// Add missing keys
    birlaNameskeys.forEach(key => {
        if (!obj5.hasOwnProperty(key)) {
            obj5[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });
// Remove keys not in birlaNameskeys
    Object.keys(obj6).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });

// Add missing keys

    birlaNameskeys.forEach(key => {
        if (!obj6.hasOwnProperty(key)) {
            obj6[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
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
    //knits_volume: Number(knits_volume),
   // total_woven: Number(total_woven),
   // woven_volume: Number(woven_volume),

    // unique_supplier_count: unique_supplier_count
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
    const getTotalDispatchedShipments = await dashboardDAO.getTotalReceivedShipmentsStatus(results)
    const totalSellerCount = await dashboardDAO.uniqueBuyerCount(results)
    const totalKnitsStatus = await dashboardDAO.getReceivedShipmentsknitsStatus(results)
    const totalWovenStatus = await dashboardDAO.getReceivedShipmentsWovenStatus(results)
    // //const totalSuppliersCount = await dashboardDAO.uniqueSuppliersCount(results)
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseCountReceivedShipments(results)
    //console.log('totalWovenStatus',birlaWiseCount)
    const birlaWiseWovenCount = await dashboardDAO.birlaFibreWiseWovenCountReceivedShipments(results)
    const birlawiseKnitsCount = await dashboardDAO.birlaFibreWiseKnitCountReceivedShipments(results)
    // const getTopBuyerNames = await dashboardDAO.getTopBuyerNames(results)
    // const getTopSupplierNames = await dashboardDAO.getTopSupplierNames(results)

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

    const obj7 = getTotalDispatchedShipments.reduce((acc, curr) => {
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

    const birlaNameskeys = ["Livaeco viscose", "Liva Reviva", "Livaeco M.Modal","Birla Excel","Livaeco Modal","Spunshades Eco-enhanced","Liva Reviva x Circulose"];
    // Remove keys not in birlaNameskeys
    Object.keys(obj4).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });
// Add missing keys
    birlaNameskeys.forEach(key => {
        if (!obj4.hasOwnProperty(key)) {
            obj4[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });
// Remove keys not in birlaNameskeys
    Object.keys(obj5).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });
// Add missing keys
    birlaNameskeys.forEach(key => {
        if (!obj5.hasOwnProperty(key)) {
            obj5[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });
// Remove keys not in birlaNameskeys
    Object.keys(obj6).forEach(key => {
        if (!birlaNameskeys.includes(key)) {
          delete obj4[key];
        }
      });

// Add missing keys

    birlaNameskeys.forEach(key => {
        if (!obj6.hasOwnProperty(key)) {
            obj6[key] = {
                birla_fibre_name: key,
                total_fibre_count: 0,
                woven_fibre_count: 0,
                knit_fibre_count: 0
            };
        }
    });


    const shipmentDTO = Object.values(obj7).map(ship => new shipmentStatusMapper().map(ship));
    // const topBuyer = Object.values(getTopBuyerNames).map(order => new topBuyerSellerDTOMapper().map(order));
    // const topSeller = Object.values(getTopSupplierNames).map(order => new topBuyerSellerDTOMapper().map(order));
     const birlaCountDTO = Object.values(obj4).map(birla => new birlaWiseCountMapper().map(birla));
     const birlaKnitCountDTO = Object.values(obj5).map(birla => new birlaWiseCountMapper().map(birla));
     const birlaWovenCountDTO = Object.values(obj6).map(birla => new birlaWiseCountMapper().map(birla));
     const shipmentStatusCount = shipmentDTO.reduce((acc, item) => {
         const [key, value] = Object.entries(item)[0];
         acc[key] = value;
         return acc;
       }, {});
 
     const birlaStatusCount = birlaCountDTO.reduce((acc, item) => {
         const [key, value] = Object.entries(item)[0];
         acc[key] = value;
         return acc;
       }, {});
 
       const birlaKnitStatusCount = birlaKnitCountDTO.reduce((acc, item) => {
         const [key, value] = Object.entries(item)[0];
         acc[key] = value;
         return acc;
       }, {});
 
       const birlaWovenStatusCount = birlaWovenCountDTO.reduce((acc, item) => {
         const [key, value] = Object.entries(item)[0];
         acc[key] = value;
         return acc;
       }, {});
    return {
        totalShipments:shipmentStatusCount,
        shipmentStatus:obj1,
       // knitsStatus: obj2,
       // wovenStatus: obj3,
        birlaWiseCount:birlaStatusCount,
        birlawiseKnitsCount:birlaKnitStatusCount,
        birlaWiseWovenCount:birlaWovenStatusCount,
      };
}


// Async function to fetch and organize stock lot data for a given company
const getstocksLotforCompany = async (results) => {

    // Fetch total stock data for the company
    const getTotalStock = await dashboardDAO.totalCountOfStocksForCompany(results);
    //console.log("KHANS", getTotalStock);

    // Fetch stock data grouped by Birla fibre name
    const birlaWiseCount = await dashboardDAO.birlaFibreWiseTotalCountOfStocksForCompany(results);
    //console.log("KHANS1234", birlaWiseCount);

    // Convert total stock array into an object keyed by 'getTotalStock' (property of each item)
    const obj1 = getTotalStock.reduce((acc, curr) => {
        acc[curr.getTotalStock] = curr;
        return acc;
    }, {});

    // Map total stock data to DTOs using stockDTOMapper
    const totalStockCount = getTotalStock.map(order => new stockDTOMapper().map(order));

    // Map Birla-wise stock data to DTOs
    const totoalBirlaWiseCount = birlaWiseCount.map(order => new stockDTOMapper().map(order));

    // Convert Birla-wise DTOs into an object keyed by 'birlaFibreName'
    const obj2 = totoalBirlaWiseCount.reduce((acc, curr) => {
        acc[curr.birlaFibreName] = curr;
        return acc;
    }, {});
   // console.log("KHANS1234", totoalBirlaWiseCount);

    // Return the formatted result
    return {
        totalStockCount,
        birlaWiseTotalCount: obj2
    };
};

const getCompaniesForGeo = async (results) => {
    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    const getBuyerCompaniesForGeo = await dashboardDAO.getBuyerCompaniesForGeo(results);
    const geoMapBuyerData = getBuyerCompaniesForGeo.map(order => new GeoDashboardDTOMapper().map(order));
    const getSupplierCompaniesForGeo = await dashboardDAO.getSupplierCompaniesForGeo(results);
    const geoMapSupplierData = getSupplierCompaniesForGeo.map(order => new GeoDashboardDTOMapper().map(order));
    console.log('geoMapBuyerData', getBuyerCompaniesForGeo)
    console.log('geoMapSupplierData', getSupplierCompaniesForGeo)
    return {
        suppliers:geoMapSupplierData,
        buyers:geoMapBuyerData 
    }
}

const getSentOrdersNewRecords = async (results) => {

    if(results.productClassification) {
        results.knitProdClass = 'Knit';
        results.wovenProdClass = 'Woven';
    } else if(results.productClassification == "Knit") {
        results.knitProdClass = 'Knit';
        results.wovenProdClass = '';
    } else {
        results.knitProdClass = '';
        results.wovenProdClass = 'Woven';
    }

    if(results?.blendPercentage == ''){
        results.blendPercentage = 0
    }
    if(results?.supplierStatus == ''){
        results.supplierStatus = 0
    }
   
     const orders  = await dashboardNewDAO.getVolumeKnitsWovenSentOrders(results)

const groupedData = {};

orders.forEach(({ order_status,total_count, order_month,total_knits, knits_volume, total_woven, woven_volume }) => {
  if (!groupedData[order_status]) {
    groupedData[order_status] = {};
  }

  groupedData[order_status][order_month] = {
    total_count: Number(total_count),
    total_knits: Number(total_knits),
    knits_volume: Number(knits_volume),
    total_woven: Number(total_woven),
    woven_volume: Number(woven_volume),

    // unique_supplier_count: unique_supplier_count
  };
});

// Output the result
//console.log(JSON.stringify(groupedData, null, 2));
     return groupedData

}
const getTracerTestRecords = async (results) => {
    if(results.childCompany!= ''){
      results.companyId = results.childCompany
    }
    const getTotalRecords = await dashboardDAO.getTracerTestRecordsData(results);
    const graphData = await dashboardDAO.getTracerTestRecords(results)
    const cardsData = getTotalRecords.reduce((acc, item) => {
        const status = item.status;
        // const count = parseInt(item.totaltrf, 10);
        // if (status === "Not Shortlisted" || status === "Verified") {
        //   acc[status] = (acc[status] || 0) + count;
        // }
        acc[status] = item.totaltrf
        return acc;
      }, {});
      const groupedData = {};

      graphData.forEach(({ status, totaltrf, trf_period, birla_fibre }) => {
        if (!groupedData[status]) {
          groupedData[status] = {};
        }
      
        if (!groupedData[status][trf_period]) {
          groupedData[status][trf_period] = {
            birla_fibre: {}
          };
        }
      
        const fibreMap = groupedData[status][trf_period].birla_fibre;
      
        if (!fibreMap[birla_fibre]) {
          fibreMap[birla_fibre] = 0;
        }
      
        fibreMap[birla_fibre] += Number(totaltrf);
      });
      const orderedKeys = ["Total TRF","Submitted", "Verified", "Not Verified", "Rejected", "Cancelled", "Under Testing"];

      const reOrderStatus = {};
      orderedKeys.forEach(key => {
        // If cardsData[key] is undefined or falsy, default to 0
        reOrderStatus[key] = cardsData[key] ?? 0;
      });
    const graphChart = ["Total TRF","Submitted", "Verified", "Not Verified", "Rejected", "Cancelled", "Under Testing"];

const rearrangedGraphData = Object.fromEntries(
    graphChart.map(key => [key, groupedData[key]])
);
      console.log(reOrderStatus);
      delete reOrderStatus["Under Testing"]
      delete rearrangedGraphData["Under Testing"]
    
    return {
        cardsData:reOrderStatus,
        graphData:rearrangedGraphData
    }
}

const getAllCompanyTypes = async () => {
    return await dashboardDAO.getAllCompanyTypes()
  }

export default {
    getSentOrdersRecords,
    getReceivedOrdersRecords,
    getBirlaFibreNames,
    getDispatchedShipmentsRecords,
    getReceivedShipmentsRecords,
    getstocksLotforCompany,
    getCompaniesForGeo,
    getSentOrdersNewRecords,
    getTracerTestRecords,
    getAllCompanyTypes
}