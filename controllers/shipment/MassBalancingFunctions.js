// MASS BALANCING LOGIC BEGINS

export const FinishedOrGreigeToGarmentConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty = (shippedQty * data.mpg) / ((100 - processLossFactor) / 100);
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const GreigeToFinishedConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty =
    shippedQty / ((100 - processLossFactor * data.blend_percentage) / 100);
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const YarnToGreigeConversion = (shippedQty, processLossFactor, data) => {
  const shippedQtyInKg =
    ((data.fabric_width / 39.4) * data.fabric_gsm * shippedQty) / 1000;
  const minQty =
    (shippedQtyInKg / ((100 - processLossFactor) / 100)) *
    (data.blend_percentage / 100);
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const FibreToYarnConversion = (shippedQty, processLossFactor, data) => {
  const minQty =
    (shippedQty / ((100 - processLossFactor) / 100)) *
    (data.blend_percentage / 100);
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

// APPROACH 1 - In garment to brand with finished and greige lot need to be clubbed before passing to product in services
export const validateProductStockLot = (product) => {
  let minQty = product.shipped_qty,
    maxQty = 0;
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty] = FinishedOrGreigeToGarmentConversion(
      product.shipped_qty,
      5,
      product
    );
  }
  if (
    product.shipped_product_type_id >= 4 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 3
  ) {
    if (product.is_finishing) {
      [minQty, maxQty] = GreigeToFinishedConversion(minQty, 15, product);
    }
  }
  if (
    product.shipped_product_type_id >= 3 &&
    product.consumed_product_type_id >= 1 &&
    product.consumed_product_type_id <= 2
  ) {
    [minQty, maxQty] = YarnToGreigeConversion(minQty, 4, product);
  }
  if (
    product.shipped_product_type_id === 5 &&
    product.consumed_product_type_id >= 1
  ) {
    [minQty, maxQty] = FibreToYarnConversion(minQty, 6, product);
  }
  console.log("minQty", minQty, "maxQty", maxQty);
};

// APPROACH 2 - IN ONE PRODUCT USER IS ALLOWED TO ADDMULTIPLE TYPES OF STOCK IN CASE OF IP's
export const validateProductStockLots = (shippedQty, product) => {
  let minQty = 0,
    maxQty = 0;
  if (product.consumed_product_type_id === 4) {
    [minQty, maxQty] = FinishedOrGreigeToGarmentConversion(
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
  console.log("minQty", minQty, "maxQty", maxQty);
  return [minQty, maxQty];
};
