// MASS BALANCING LOGIC BEGINS:- FUNCTION NAMES ARE AS PER THE ON GROUND PROCESS.

// FUNCTIONS FOR WOVEN PRODUCT STARTS
// FUNCTION INVOKES WHEN USER SHIPS GARMENT PRODUCT
export const FinishedToGarmentConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty = (shippedQty * data.mpg) / ((100 - processLossFactor) / 100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `(shippedQty * mpg)/((100 - processLossFactor)/100) && (${shippedQty} * ${data.mpg})/((100 - ${processLossFactor})/100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS FINISHED PRODUCT
export const GreigeToFinishedConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty =
    shippedQty /
    ((100 - ((processLossFactor * data.shipped_blend_percentage) / 100)) / 100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `shippedQty/((100 - ((processLossFactor * blend_percentage of product) / 100)) / 100) && ${shippedQty}/((100 - ((${processLossFactor} * ${data.shipped_blend_percentage})/100))/100)`;
  // console.log(
  //   "minQty",
  //   minQty,
  //   "processLossFactor * data.shipped_blend_percentage",
  //   processLossFactor,
  //   data.shipped_blend_percentage
  // );
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS GREIGE PRODUCT
export const YarnToGreigeConversion = (shippedQty, processLossFactor, data) => {
  const shippedQtyInKg =
    ((data.fabric_width / 39.4) * data.fabric_gsm * shippedQty) / 1000;
  const minQty =
    ((shippedQtyInKg / ((100 - processLossFactor) / 100)) *
    (data.shipped_blend_percentage / 100))/ (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `((shippedQtyInKg / ((100 - processLossFactor) / 100)) * (blend_percentage of product / 100))/ (blend_percentage of consumed lot/100) && ((${shippedQtyInKg}/((100 - ${processLossFactor})/100)) * (${data.shipped_blend_percentage}/100))/ (${data.consumed_blend_percentage}/100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS YARN PRODUCT
export const FibreToYarnConversion = (shippedQty, processLossFactor, data) => {
  const minQty =
    (shippedQty / ((100 - processLossFactor) / 100)) *
    (data.shipped_blend_percentage / 100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `(shippedQty / ((100 - processLossFactor) / 100)) * (blend_percentage of product / 100) && (${shippedQty}/((100 - ${processLossFactor})/100)) * (${data.shipped_blend_percentage}/100)`;
  return [minQty, maxQty, formulaUsed];
};
// FUNCTIONS FOR WOVEN PRODUCT ENDS

// FUNCTIONS FOR KNITS IN METER STARTS
// FUNCTION INVOKES WHEN USER SHIPS KNIT GARMENT PRODUCT IN METER
export const FinishedToGarmentKnitsInMeterConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty = ((shippedQty * data.gpg) / (data.fabric_gsm * (data.fabric_width/39.4)))/((100 - processLossFactor)/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `((shippedQty * GPG) / (GSM x (Fabric width/39.4)))/((100-process loss % value)/100) && ((${shippedQty} * ${data.gpg}) / ((${data.gsm} * (${data.fabric_width}/39.4)))/((100 - ${processLossFactor})/100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS KNIT FINISHED PRODUCT IN METER
export const GreigeToFinishedKnitsInMeterConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty = (shippedQty/((100-processLossFactor)/100));
  const maxQty = 1.15 * minQty;
  const formulaUsed = `(shippedQty/((100-process loss % value)/100)) && (${shippedQty}/((100-${processLossFactor})/100))`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS KNIT GREIGE PRODUCT IN METER
export const YarnToGreigeKnitsInMeterConversion = (shippedQty, processLossFactor, data) => {
  const shippedQtyInKg = ((data.fabric_width / 39.4) * data.fabric_gsm * shippedQty) / 1000;
  const minQty = ((shippedQtyInKg/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `((shippedQtyInKg/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100) && ((${shippedQtyInKg}/((100-${processLossFactor})/100))*(${data.shipped_blend_percentage}/ 100)) / (${data.consumed_blend_percentage}/ 100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTIONS FOR KNITS IN METER ENDS


// FUNCTIONS FOR KNITS IN KG STARTS
// FUNCTION INVOKES WHEN USER SHIPS GARMENT PRODUCT
export const FinishedToGarmentKnitsConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  // console.log("data FinishedToGarmentKnitsConversion", data)
  const minQty = (shippedQty * (data.gpg/1000))/((100 - processLossFactor)/100);
  const maxQty = 1.15 * minQty;
  // console.log("minQty in FinishedToGarmentKnitsConversion", minQty)
  const formulaUsed = `(shippedQty * (GPG/1000))/((100-process loss % value)/100) && (${shippedQty} * (${data.gpg}/1000))/((100 - ${processLossFactor})/100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS FINISHED PRODUCT
export const GreigeToFinishedKnitsConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty = (shippedQty/((100-processLossFactor)/100));
  const maxQty = 1.15 * minQty;
  // console.log("minQty in GreigeToFinishedKnitsConversion", minQty)
  const formulaUsed = `(shippedQty/((100-process loss % value)/100)) && (${shippedQty}/((100-${processLossFactor})/100))`;
  // console.log(
  //   "minQty",
  //   minQty,
  //   "processLossFactor * data.shipped_blend_percentage",
  //   processLossFactor,
  //   data.shipped_blend_percentage
  // );
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS GREIGE PRODUCT
export const YarnToGreigeKnitsConversion = (shippedQty, processLossFactor, data) => {
  const minQty = ((shippedQty/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  // console.log(processLossFactor,"minQty in YarnToGreigeKnitsConversion", minQty)
  const formulaUsed = `((shippedQty/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100) && ((${shippedQty}/((100-${processLossFactor})/100))*(${data.shipped_blend_percentage}/ 100)) / (${data.consumed_blend_percentage}/ 100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS YARN PRODUCT
export const FibreToYarnKnitsConversion = (shippedQty, processLossFactor, data) => {
  const minQty = shippedQty/((100-processLossFactor)/100)*(data.shipped_blend_percentage/ 100);
  const maxQty = 1.15 * minQty;
  // console.log("minQty in FibreToYarnKnitsConversion", minQty)
  const formulaUsed = `shippedQty/((100-processLossFactor)/100)*(data.shipped_blend_percentage/ 100) && ${shippedQty}/((100-${processLossFactor})/100)*(${data.shipped_blend_percentage}/ 100)`;
  return [minQty, maxQty, formulaUsed];
};
// FUNCTIONS FOR KNITS IN KG ENDS

// FUNCTIONS FOR FLATKNITS STARTS
// FUNCTION INVOKES WHEN USER SHIPS FLATKNIT GARMENT PRODUCT
export const YarnToGarmentFlatknitConversion = (shippedQty, processLossFactor, data) => {
  const minQty = (((shippedQty*data.gpg/1000)/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `(((shippedQty*GPG/1000)/((100-processLossFactor)/100))*(data.shipped_blend_percentage/ 100)) / (data.consumed_blend_percentage/100) && (((${shippedQty}*${data.gpg}/1000)/((100-${processLossFactor})/100))*(${data.shipped_blend_percentage}/ 100)) / (${data.consumed_blend_percentage}/ 100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION INVOKES WHEN USER SHIPS YARN PRODUCT
export const FibreToYarnFlatknitConversion = (shippedQty, processLossFactor, data) => {
  const minQty = shippedQty/((100-processLossFactor)/100)*(data.shipped_blend_percentage/ 100);
  const maxQty = 1.15 * minQty;
  // console.log("minQty in FibreToYarnKnitsConversion", minQty)
  const formulaUsed = `shippedQty/((100-processLossFactor)/100)*(data.shipped_blend_percentage/ 100) && ${shippedQty}/((100-${processLossFactor})/100)*(${data.shipped_blend_percentage}/ 100)`;
  return [minQty, maxQty, formulaUsed];
};
// FUNCTIONS FOR FLATKNIT ENDS

// APPROACH 1 and 3 
export const validateProductStockLot = (product) => {
  // console.log("product", product);
  product.shipped_blend_percentage = product.blend_percentage;
  let minQty = parseFloat(product.shipped_qty),
    maxQty = 0,
    count = 0,
    formulaUsed = "",
    formulas = {};
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty, formulaUsed] = FinishedToGarmentConversion(
      product.shipped_qty,
      Number(product.process_loss_garmenter),
      product
    );
    formulas['formula_garmenter'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 4 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 3
  ) {
    // if (product.is_finishing) {
    [minQty, maxQty, formulaUsed] = GreigeToFinishedConversion(
      minQty,
      Number(product.process_loss_ffm),
      product
    );
    formulas['formula_ffm'] = formulaUsed;
    count++;
    // }
  }
  if (
    product.shipped_product_type_id >= 3 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 2
  ) {
    [minQty, maxQty, formulaUsed] = YarnToGreigeConversion(
      minQty,
      Number(product.process_loss_gfm),
      product
    );
    formulas['formula_gfm'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 2 &&
    product.consumed_product_type_id === 1
  ) {
    product.shipped_blend_percentage = count !== 0 ? 100 : product.blend_percentage;
    [minQty, maxQty, formulaUsed] = FibreToYarnConversion(
      minQty,
      Number(product.process_loss_spinner),
      product
    );
    formulas['formula_spinner'] = formulaUsed;
    count++;
  }
  // console.log("minQty", minQty, "maxQty", maxQty, "formulaUsed", formulaUsed);
  return [minQty ? parseFloat(minQty).toFixed(2) : 0, maxQty ? parseFloat(maxQty).toFixed(2) : 0, formulas];
};

// APPROACH 1 - CONSUMED STOCK VALIDATION FOR KNITS IN METER
export const validateProductStockLotForKnitsInMeter = (product) => {
  product.shipped_blend_percentage = product.blend_percentage;
  let minQty = parseFloat(product.shipped_qty),
    maxQty = 0,
    count = 0,
    formulaUsed = "",
    formulas = {};
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty, formulaUsed] = FinishedToGarmentKnitsInMeterConversion(
      product.shipped_qty,
      Number(product.process_loss_garmenter),
      product
    );
    formulas['formula_garmenter'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 4 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 3
  ) {
    [minQty, maxQty, formulaUsed] = GreigeToFinishedKnitsInMeterConversion(
      minQty,
      Number(product.process_loss_ffm),
      product
    );
    formulas['formula_ffm'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 3 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 2
  ) {
    [minQty, maxQty, formulaUsed] = YarnToGreigeKnitsInMeterConversion(
      minQty,
      Number(product.process_loss_gfm),
      product
    );
    formulas['formula_gfm'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 2 &&
    product.consumed_product_type_id === 1
  ) {
    product.shipped_blend_percentage = count !== 0 ? 100 : product.blend_percentage;
    [minQty, maxQty, formulaUsed] = FibreToYarnKnitsConversion(
      minQty,
      Number(product.process_loss_spinner),
      product
    );
    formulas['formula_spinner'] = formulaUsed;
    count++;
  }
  return [minQty ? parseFloat(minQty).toFixed(2) : 0, maxQty ? parseFloat(maxQty).toFixed(2) : 0, formulas];
};

// APPROACH 1 - CONSUMED STOCK VALIDATION FOR KNITS
export const validateProductStockLotForKnits = (product) => {
  // console.log("product knitt", product);
  product.shipped_blend_percentage = product.blend_percentage;
  let minQty = parseFloat(product.shipped_qty),
    maxQty = 0,
    count = 0,
    formulaUsed = "",
    formulas = {};
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty, formulaUsed] = FinishedToGarmentKnitsConversion(
      product.shipped_qty,
      Number(product.process_loss_garmenter),
      product
    );
    formulas['formula_garmenter'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 4 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 3
  ) {
    // if (product.is_finishing) {
    [minQty, maxQty, formulaUsed] = GreigeToFinishedKnitsConversion(
      minQty,
      Number(product.process_loss_ffm),
      product
    );
    formulas['formula_ffm'] = formulaUsed;
    count++;
    // }
  }
  if (
    product.shipped_product_type_id >= 3 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 2
  ) {
    [minQty, maxQty, formulaUsed] = YarnToGreigeKnitsConversion(
      minQty,
      Number(product.process_loss_gfm),
      product
    );
    formulas['formula_gfm'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id >= 2 &&
    product.consumed_product_type_id === 1
  ) {
    product.shipped_blend_percentage = count !== 0 ? 100 : product.blend_percentage;
    [minQty, maxQty, formulaUsed] = FibreToYarnKnitsConversion(
      minQty,
      Number(product.process_loss_spinner),
      product
    );
    formulas['formula_spinner'] = formulaUsed;
    count++;
  }
  return [minQty ? parseFloat(minQty).toFixed(2) : 0, maxQty ? parseFloat(maxQty).toFixed(2) : 0, formulas];
};

// APPROACH 1 - CONSUMED STOCK VALIDATION FOR FLATKNIT
export const validateProductStockLotForFlatknit = (product) => {
  // console.log("product knitt", product);
  product.shipped_blend_percentage = product.blend_percentage;
  let minQty = parseFloat(product.shipped_qty),
    maxQty = 0,
    count = 0,
    formulaUsed = "",
    formulas = {};
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty, formulaUsed] = YarnToGarmentFlatknitConversion(
      product.shipped_qty,
      Number(product.process_loss_flatknitting),
      product
    );
    formulas['formula_flatknitting'] = formulaUsed;
    count++;
  }
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id === 1
  ) {
    product.shipped_blend_percentage = count !== 0 ? 100 : product.blend_percentage;
    [minQty, maxQty, formulaUsed] = FibreToYarnFlatknitConversion(
      minQty,
      Number(product.process_loss_spinner),
      product
    );
    formulas['formula_spinner'] = formulaUsed;
    count++;
  }
  return [minQty ? parseFloat(minQty).toFixed(2) : 0, maxQty ? parseFloat(maxQty).toFixed(2) : 0, formulas];
};

// APPROACH 2 - IN ONE PRODUCT USER IS ALLOWED TO ADD MULTIPLE TYPES OF STOCK IN CASE OF IP's
// export const validateProductStockLots = (shippedQty, product) => {
//   let minQty = 0,
//     maxQty = 0;
//   if (product.consumed_product_type_id === 4) {
//     [minQty, maxQty] = FinishedToGarmentConversion(
//       shippedQty,
//       5,
//       product
//     );
//   } else if (product.consumed_product_type_id === 3) {
//     if (product.is_finishing) {
//       [minQty, maxQty] = GreigeToFinishedConversion(shippedQty, 15, product);
//     }
//   } else if (product.consumed_product_type_id === 2) {
//     [minQty, maxQty] = YarnToGreigeConversion(shippedQty, 4, product);
//   } else if (product.consumed_product_type_id === 1) {
//     [minQty, maxQty] = FibreToYarnConversion(shippedQty, 6, product);
//   }
//   console.log("minQty", minQty.toFixed(3), "maxQty", maxQty);
//   return [parseFloat(minQty).toFixed(3), parseFloat(maxQty).toFixed(3)];
// };
