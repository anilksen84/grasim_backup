class ShipmentProductDTO {
    shipmentProductId
    shipmentId
    receivedInvoiceNumber
    invoiceNumber
    shipmentProductLotNo
    productId
    productName // these 2 are not present 
    productTypeName  // these 2 are not present 
    productTypeId
    productClassification
    birlaFibreName
    fibreProductNames
    birlaFibreNames
    birlaFibreQtyPerUnit
    fibreProductQtyPerUnit
    mpg
    glm
    fabricGsm
    fabricWidth
    epi
    ppi
    gpg
    gauge
    yarnCount
    diameter
    stitchLength
    courseLength
    selectedProcess
    processLossGarmenter
    processLossFfm
    processLossGfm
    processLossSpinner
    processLossFlatknitting
    productDescription
    productQty
    productUom
    blendPercentage
    productQtReceived
    productReceivedDescription
    isDeleted
    createdDate
    createdBy
    modifiedDate
    modifiedBy
    orderId
    stocks = []
}

export default ShipmentProductDTO