// MASS BALANCING LOGIC BEGINS

export const FinishedOrGreigeToGarmentConversion = (shippedQty, data) => {
  const minQty = shippedQty * data.mpg;
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const GreigeToFinishedConversion = (
  shippedQty,
  processLossFactor,
  data
) => {
  const minQty =
    shippedQty / ((100 - processLossFactor * data.blendPercentage) / 100);
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const YarnToGreigeConversion = (shippedQty, processLossFactor, data) => {
  const shippedQtyInKg = ((data.fabricWidth / 39.4) * shippedQty) / 10;
  const minQty =
    ((shippedQtyInKg / ((100 - processLossFactor) / 100)) *
      data.blendPercentage) /
    100;
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};

export const FibreToYarnConversion = (shippedQty, processLossFactor, data) => {
  const minQty =
    ((shippedQty / ((100 - processLossFactor) / 100)) * data.blendPercentage) /
    100;
  const maxQty = 1.15 * minQty;
  return [minQty, maxQty];
};
