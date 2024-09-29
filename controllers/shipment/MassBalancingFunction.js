// MASS BALANCING LOGIC BEGINS

export const FinishedOrGreigeToGarmentConversion = (
    shippedQty,
    processLossFactor,
    data
  ) => {
    console.log("formulaAppiled",'FinishedOrGreigeToGarmentConversion');
    const minQty = (shippedQty * data.mpg) / ((100 - processLossFactor) / 100);
    const maxQty = 1.15 * minQty;
    const formulaUsed = `(shippedQty * data.mpg)/((100 - processLossFactor)/100) && (${shippedQty} * ${data.mpg})/((100 - ${processLossFactor})/100)`;
    console.log("formulaUsed",formulaUsed);
    return [minQty, maxQty, formulaUsed];
  };
  
  export const GreigeToFinishedConversion = (
    shippedQty,
    processLossFactor,
    data
  ) => {
    console.log("formulaAppiled",'GreigeToFinishedConversion');
    const minQty =
      shippedQty /
      ((100 - processLossFactor * (data.blendPercentageCsv / 100)) / 100);
    const maxQty = 1.15 * minQty;
    const formulaUsed = `shippedQty/((100 - processLossFactor * (data.blendPercentageCsv/100))/100) && ${shippedQty}/((100 - ${processLossFactor} * ${data.blend_percentage}/100))/100)`;
    console.log(
      "minQty",
      minQty,
      "processLossFactor * data.blendPercentageCsv",
      processLossFactor,
      data.blendPercentageCsv
    );
    console.log("formulaUsed",formulaUsed);
    return [minQty, maxQty, formulaUsed];
  };
  
  export const YarnToGreigeConversion = (shippedQty, processLossFactor, data) => {
    console.log("formulaAppiled",'YarnToGreigeConversion');
    console.log("formulaAppiled2",data.consumed_blend_percentage);
    const shippedQtyInKg =
      ((data.fabric_width / 39.4) * data.fabric_gsm * shippedQty) / 1000;
    // const minQty =
    //   (shippedQtyInKg / ((100 - processLossFactor) / 100)) *
    //   (data.blendPercentageCsv / 100);
    // const maxQty = 1.15 * minQty;
    // const formulaUsed = `(shippedQtyInKg / ((100 - processLossFactor) / 100)) * (data.blendPercentageCsv / 100) && (${shippedQtyInKg}/((100 - ${processLossFactor})/100)) * (${data.blend_percentage}/100)`;

    const minQty =
    ((shippedQtyInKg / ((100 - processLossFactor) / 100)) *
    (data.blendPercentageCsv / 100))/ (data.consumed_blend_percentage/100);
  const maxQty = 1.15 * minQty;
  const formulaUsed = `((shippedQtyInKg / ((100 - processLossFactor) / 100)) * (blend_percentage of product / 100))/ (blend_percentage of consumed lot/100) && ((${shippedQtyInKg}/((100 - ${processLossFactor})/100)) * (${data.blendPercentageCsv}/100))/ (data.consumed_blend_percentage/100)`;
    console.log("formulaUsed",formulaUsed);
    return [minQty, maxQty, formulaUsed];
  };
  
  export const FibreToYarnConversion = (shippedQty, processLossFactor, data) => {
    console.log("formulaAppiled",'FibreToYarnConversion');
    const minQty =
      (shippedQty / ((100 - processLossFactor) / 100)) *
      (data.blendPercentageCsv / 100);
    const maxQty = 1.15 * minQty;
    const formulaUsed = `(shippedQty / ((100 - processLossFactor) / 100)) * (data.blendPercentageCsv / 100) && (${shippedQty}/((100 - ${processLossFactor})/100)) * (${data.blend_percentage}/100)`;
    //console.log("formulaUsed",formulaUsed);
    return [minQty, maxQty, formulaUsed];
  };
  
  // APPROACH 1 - In garment to brand with finished and greige lot need to be clubbed basis is_finishing = 0 before passing to product in services
  export const validateProductStockLotCsv = (product, processLossDict) => {
    console.log("productMass", product);
   // console.log("processLossDict['Designing']", processLossDict["Designing"]);
    let minQty = product.shipped_qty_val,
      maxQty = 0,
      formulaUsed = "",
      formulas = {};
    if (
      product.shipped_product_type_id === 5 &&
      product.consumed_product_type_id >= 1
    ) {
      [minQty, maxQty, formulaUsed] = FinishedOrGreigeToGarmentConversion(
        product.shipped_qty_val,
        processLossDict["Designing"],
        product
      );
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
      
    }
    //console.log("minQty", minQty, "maxQty", maxQty, "formulaUsed", formulaUsed);
    return [minQty, maxQty, formulas];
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
    //console.log("minQty", minQty, "maxQty", maxQty);
    return [minQty, maxQty];
  };
  