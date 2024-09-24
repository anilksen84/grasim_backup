// MASS BALANCING LOGIC BEGINS

// FUNCTION CALLED WHEN USER SHIPS GARMENT PRODUCT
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

// FUNCTION CALLED WHEN USER SHIPS FINISHED PRODUCT
export const GreigeToFinishedConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty =
    shippedQty /
    ((100 - ((processLossFactor * data.blend_percentage) / 100)) / 100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `shippedQty/((100 - ((processLossFactor * blend_percentage of product) / 100)) / 100) && ${shippedQty}/((100 - ((${processLossFactor} * ${data.blend_percentage})/100))/100)`;
  console.log(
    "minQty",
    minQty,
    "processLossFactor * data.blend_percentage",
    processLossFactor,
    data.blend_percentage
  );
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION CALLED WHEN USER SHIPS GREIGE PRODUCT
export const YarnToGreigeConversion = (shippedQty, processLossFactor, data) => {
  const shippedQtyInKg =
    ((data.fabric_width / 39.4) * data.fabric_gsm * shippedQty) / 1000;
  const minQty =
    ((shippedQtyInKg / ((100 - processLossFactor) / 100)) *
    (data.blend_percentage / 100))/ (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `((shippedQtyInKg / ((100 - processLossFactor) / 100)) * (blend_percentage of product / 100))/ (blend_percentage of consumed lot/100) && ((${shippedQtyInKg}/((100 - ${processLossFactor})/100)) * (${data.blend_percentage}/100))/ (data.consumed_blend_percentage/100)`;
  return [minQty, maxQty, formulaUsed];
};

// FUNCTION CALLED WHEN USER SHIPS YARN PRODUCT
export const FibreToYarnConversion = (shippedQty, processLossFactor, data) => {
  const minQty =
    (shippedQty / ((100 - processLossFactor) / 100)) *
    (data.blend_percentage / 100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `(shippedQty / ((100 - processLossFactor) / 100)) * (blend_percentage of product / 100) && (${shippedQty}/((100 - ${processLossFactor})/100)) * (${data.blend_percentage}/100)`;
  return [minQty, maxQty, formulaUsed];
};

// APPROACH 1 and 3 
export const validateProductStockLot = (product, processLossDict) => {
  console.log("product", product);
  console.log("processLossDict['Designing']", processLossDict["Designing"]);
  let minQty = product.shipped_qty,
    maxQty = 0,
    formulaUsed = "",
    formulas = {};
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty, formulaUsed] = FinishedToGarmentConversion(
      product.shipped_qty,
      processLossDict["Designing"],
      product
    );
    formulas['formula_garmenter'] = formulaUsed;
  }
  if (
    product.shipped_product_type_id >= 4 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 3
  ) {
    // if (product.is_finishing) {
    [minQty, maxQty, formulaUsed] = GreigeToFinishedConversion(
      minQty,
      processLossDict["Processing"],
      product
    );
    formulas['formula_ffm'] = formulaUsed;
    // }
  }
  if (
    product.shipped_product_type_id >= 3 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 2
  ) {
    [minQty, maxQty, formulaUsed] = YarnToGreigeConversion(
      minQty,
      processLossDict["Yarning"],
      product
    );
    formulas['formula_gfm'] = formulaUsed;
  }
  if (
    product.shipped_product_type_id >= 2 &&
    product.consumed_product_type_id === 1
  ) {
    [minQty, maxQty, formulaUsed] = FibreToYarnConversion(
      minQty,
      processLossDict["Spinning"],
      product
    );
    formulas['formula_spinner'] = formulaUsed;
  }
  console.log("minQty", minQty, "maxQty", maxQty, "formulaUsed", formulaUsed);
  return [minQty.toFixed(3), maxQty.toFixed(3), formulas];
};

// APPROACH 2 - IN ONE PRODUCT USER IS ALLOWED TO ADD MULTIPLE TYPES OF STOCK IN CASE OF IP's
export const validateProductStockLots = (shippedQty, product) => {
  let minQty = 0,
    maxQty = 0;
  if (product.consumed_product_type_id === 4) {
    [minQty, maxQty] = FinishedToGarmentConversion(
      shippedQty,
      5,
      product
    );
  } else if (product.consumed_product_type_id === 3) {
    if (product.is_finishing) {
      [minQty, maxQty] = GreigeToFinishedConversion(shippedQty, 15, product);
    }
  } else if (product.consumed_product_type_id === 2) {
    [minQty, maxQty] = YarnToGreigeConversion(shippedQty, 4, product);
  } else if (product.consumed_product_type_id === 1) {
    [minQty, maxQty] = FibreToYarnConversion(shippedQty, 6, product);
  }
  console.log("minQty", minQty.toFixed(3), "maxQty", maxQty);
  return [minQty.toFixed(3), maxQty.toFixed(3)];
};
