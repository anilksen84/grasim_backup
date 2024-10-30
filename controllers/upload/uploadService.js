import Joi from 'joi'
import {unlink} from 'fs'

const uploadFile = (file, uploadPath) => {
    return new Promise((resolve, reject) => {
        file.mv(uploadPath, (err) => {
            if (err) {
                reject("UNABLE TO UPLOAD THE FILE")
            }
            resolve("SUCCESS");
        });
    });
};

const deleteFile = (uploadPath) => {
    return new Promise((resolve, reject) => {
        unlink(uploadPath, (err) => {
            if (err) {
                reject("UNABLE TO DELETE THE FILE")
            }
            resolve("SUCCESS");
        });
    });
};

const validateFields = (headers, row) => {
    var validationError = {};

    //1) CHECK IF THE MANDATORY FIELDS ARE PRESENT
    //2)





    //1 if (hdr.trim().localeCompare('order_date*') == 0 || hdr.trim().localeCompare("invoice_date*") == 0
    //     || hdr.trim().localeCompare("supplier_company_name*") == 0 || hdr.trim().localeCompare("buyer_name*") == 0 || hdr.trim().localeCompare("supplier_name*") == 0
    //     || hdr.trim().localeCompare("product*") == 0 || hdr.trim().localeCompare("consumed_product*") == 0 || hdr.trim().localeCompare("quantity*") == 0 || hdr.trim().localeCompare("product_quantity*") == 0
    //     || hdr.trim().localeCompare("unit*") == 0 || hdr.trim().localeCompare("product_unit*") == 0 || hdr.trim().localeCompare("mpg*") == 0 || hdr.trim().localeCompare("glm*") == 0
    //     || hdr.trim().localeCompare("gpg*") == 0 || hdr.trim().localeCompare("invoice_number*") == 0 || hdr.trim().localeCompare("received_invoice_number*") == 0 || hdr.trim().localeCompare("linked_forest*") == 0
    //     || hdr.trim().localeCompare("blend_percentage*") == 0 || hdr.trim().localeCompare("consumed_quantity*") == 0 || hdr.trim().localeCompare("consumed_unit*") == 0
    //     || hdr.trim().localeCompare("purchase_order*") == 0 || hdr.trim().localeCompare("product_name*") == 0 || hdr.trim().localeCompare("product_type*") == 0 || hdr.trim().localeCompare("uom*") == 0) {

    //     let mandate_fields = datum[hdr]
    //     // console.log("mandate_fileds}}}}}}}}}}}}}}}", mandate_fields);
    //     if (mandate_fields === '' || mandate_fields === undefined || mandate_fields === null || mandate_fields === '') {
    //         //console.log("Mandatory Fields cannot be empty'");
    //         validationError = createError(row, column, header_value.trim() + ' cannot be empty');
    //         return validationError;
    //     }
    // }
    const ORDERS = {
        FFM: {
            COLUMNS: {
                PURCHASE_ORDER: 'purchase_order*',
                ORDER_DATE: 'order_date*',
                ORDER_EXPECTED_DATE: 'order_expected_date',
                SUPPLIER_COMPANY_NAME: 'supplier_company_name*',
                ORDER_DESCRIPTION: 'order_description',
                PRODUCT: 'product*',
                PRODUCT_DESCRIPTION: 'product_description',
                QUANTITY: 'quantity*',
                PRODUCT_UNIT: 'product_unit*',
                BLEND_PERCENTAGE: 'blend_percentage*',
                LINK_PURCHASE_ORDER: 'link_purchase_order',
            },
            MANDATORY: {
                PURCHASE_ORDER: 'purchase_order*',
                ORDER_DATE: 'order_date*',
                PRODUCT: 'product*',
                QUANTITY: 'quantity*',
                PRODUCT_UNIT: 'product_unit*',
                BLEND_PERCENTAGE: 'blend_percentage*',
            }
        }
    }
    const { PURCHASE_ORDER,
        ORDER_DATE,
        ORDER_EXPECTED_DATE,
        SUPPLIER_COMPANY_NAME,
        ORDER_DESCRIPTION,
        PRODUCT,
        PRODUCT_DESCRIPTION,
        QUANTITY,
        PRODUCT_UNIT,
        BLEND_PERCENTAGE,
        LINK_PURCHASE_ORDER } = ORDERS.FFM.COLUMNS

    const FFMOrderValidator = Joi.object({
        'purchase_order*': Joi.string().alphanum().required(),
        'product_unit*': Joi.string().alphanum().valid('Pieces').required()
    })

    const { value, error } = FFMOrderValidator.validate(row)
    console.log(error)


    //1A
    // if (headers.length != Object.keys(ORDERS.FFM.MANDATORY)) {
    //     console.log('err') // INVALID NUMBER OF COLUMNS
    // }

    // for (Object.keys(ORDERS.FFM.MANDATORY) in row) {

    // }

    if (headers.length !== Object.keys(ORDERS.FFM.COLUMNS).length) {
        console.log("err")
    }



    // TO CHECK MANDATORY FIELDS

    // if (hdr.trim().localeCompare('order_date*') == 0 || hdr.trim().localeCompare("invoice_date*") == 0) {
    //     // console.log("Inside ValidateFiled date validation");
    //     var date = moment(datum[hdr], 'DD-MM-YYYY', true);
    //     var date1 = moment(datum[hdr], 'DD/MM/YYYY', true);

    //     if (!date.isValid()) {
    //         if (!date1.isValid()) {
    //             console.log("!date1.isValid()", !date1.isValid(), dateObject);
    //             let date2 = DateTime.ParseExact(moment(datum[hdr]), "d/M/yyyy", System.Globalization.CultureInfo.InvariantCulture).ToString("dd/MM/yyyy")
    //             console.log("dateval", date2);
    //             date2 = moment(datum[hdr], 'D-M-YYYY', true); //to check D-M-YYYY
    //             if (!date2.isValid()) {
    //                 console.log("!date2.isValid()", !date1.isValid(), dateObject);
    //                 validationError = createError(row, column, header_value.trim() + ' needs to be of format  DD-MM-YYYY'); //DD-MM-YYYY or
    //                 return validationError;
    //             }
    //         }
    //     }
    // }
    // if (hdr.trim().localeCompare("order_expected_date") == 0) {
    //     var expected_date_filed = datum[hdr];
    //     // console.log('expected_date_filed: ',expected_date_filed)
    //     if (expected_date_filed !== '' && expected_date_filed !== null && expected_date_filed !== undefined && expected_date_filed !== ' ') {
    //         var date = moment(datum[hdr], 'DD-MM-YYYY', true); //to check DD-MM-YYYY
    //         var date1 = moment(datum[hdr], 'DD/MM/YYYY', true); //to check DD/MM/YYYY

    //         if (!date.isValid()) {
    //             if (!date1.isValid()) {
    //                 console.log("!date1.isValid()", !date1.isValid(), dateObject);
    //                 let date2 = DateTime.ParseExact(moment(datum[hdr]), "d/M/yyyy", System.Globalization.CultureInfo.InvariantCulture).ToString("dd/MM/yyyy")
    //                 console.log("dateval", date2);
    //                 date2 = moment(datum[hdr], 'D-M-YYYY', true); //to check D-M-YYYY
    //                 if (!date2.isValid()) {
    //                     console.log("!date2.isValid()", !date1.isValid(), dateObject);
    //                     validationError = createError(row, column, header_value.trim() + ' needs to be of format  DD-MM-YYYY'); //DD-MM-YYYY or
    //                     return validationError;
    //                 }
    //             }
    //         }
    //     }
    // }
    // if (hdr.trim().localeCompare('quantity*') == 0) {
    //     var qty = datum[hdr]
    //     // console.log("qty", qty);

    //     if (isNaN(qty)) {
    //         return createError(row, column, `Quantity  needs to be in numerical value only`);
    //     }
    //     else if (qty <= 0) {
    //         validationError = createError(row, column, 'Quantity should be greater than 0');
    //         return validationError
    //     }

    // }
    // if (hdr.trim().localeCompare('unit*') == 0) {
    //     let unit = datum[hdr]
    //     if (unit === "kg" || unit === "Meter" || unit === "Pieces" || unit === "Metric Ton" || unit === "admt" || unit === "odmt") {
    //         //    console.log("Correct UOM")
    //     } else {
    //         return createError(row, column, `Incorrect Product Unit. Supported Product Units are Pieces/Meter/kg/Metric Ton/admt/odmt`);
    //     }

    // }
    // if (hdr.trim().localeCompare('product_type*') == 0) {
    //     let product = datum[hdr]
    //     let unit = datum['product_unit*']
    //     if (product == "Greige Fabric" || product == "Finished Fabric" || product == "Yarn Dyeing Product") {
    //         if (unit === "kg" || unit === "Meter" || unit === "Metric Ton") {
    //             //    console.log("Correct UOM ")
    //         }
    //         else {
    //             return createError(row, column + 1, `Incorrect Product Unit. Supported Product Units are Meter/kg/Metric Ton for ${product}`);
    //         }
    //     }
    //     else if (product == "Pulp Product") {
    //         if (unit === "Metric Ton" || unit === "admt" || unit === "odmt") {
    //             //    console.log("Correct UOM")
    //         }
    //         else {
    //             return createError(row, column + 1, `Incorrect Product Unit. Supported Product Units are Metric Ton/admt/odmt for Pulp Product`);
    //         }
    //     }
    //     else if (product == "Forest Product") {
    //         if (unit === "Metric Ton" || unit === "odmt") {
    //             //    console.log("Correct UOM")
    //         }
    //         else {
    //             return createError(row, column + 1, `Incorrect Product Unit. Supported Product Units are Metric Ton/odmt for Forest Product`);
    //         }
    //     }
    //     else if (product == "Garment") {
    //         if (unit === "Pieces") {
    //             //    console.log("Correct UOM")
    //         }
    //         else {
    //             return createError(row, column + 1, `Incorrect Product Unit. Supported Product Units are only Pieces for Garment`);
    //         }
    //     }
    //     else if (product == "Fiber Product" || product == "Yarn" || product == "Flatknitter Product") {
    //         if (unit === "kg" || unit === "Metric Ton") {
    //             //    console.log("Correct UOM")
    //         } else {
    //             return createError(row, column + 1, `Incorrect Product Unit. Supported Product Units are kg/Metric Ton for ${product}`);
    //         }
    //     }
    //     else {
    //         return createError(row, column, `Product Type #${product} is Incorrect. Supported Product Types are Fiber Product/Yarn/Greige Fabric/Finished Fabric/Garment/Pulp Product/Forest Product/Flatknitter Product/Yarn Dyeing Product`);
    //     }
    // }
    // if (hdr.trim().localeCompare('blend_percentage*') == 0) {
    //     var blend = datum[hdr]

    //     // console.log("blend", blend);
    //     if (isNaN(blend)) {
    //         return createError(row, column, 'Blend Percentage needs to be in numerical value only')
    //     }
    //     if (blend <= 0 || blend > 100) {
    //         return createError(row, column, "Blend Percentage should be greater than 0 and less than or equal 100")
    //         //console.log("Blend Percentage should be greater than 0 and less 100");
    //     }
    // }

    // if (hdr.trim().localeCompare('product_quantity*') == 0) {
    //     var p_qty = datum[hdr]

    //     // console.log("p_qty", p_qty);
    //     if (isNaN(p_qty)) {
    //         return createError(row, column, `Product Quantity needs to be in numerical value only`);
    //     }
    //     else if (p_qty <= 0) {
    //         validationError = createError(row, column, 'Product Quantity should be greater than 0');
    //         return validationError
    //     }

    // }

    // if (hdr.trim().localeCompare('mpg*') == 0) {
    //     let mpg = datum[hdr]
    //     // console.log("mpg", mpg);
    //     if (isNaN(mpg)) {
    //         return createError(row, column, `mpg needs to be in numerical value only`);
    //     }
    //     else if (mpg <= 0) {
    //         validationError = createError(row, column, 'mpg should be greater than 0');
    //         return validationError
    //     }

    // }

    // if (hdr.trim().localeCompare('gpg*') == 0) {
    //     let gpg = datum[hdr]
    //     // console.log("gpg", gpg);
    //     if (isNaN(gpg)) {
    //         return createError(row, column, `gpg needs to be in numerical value only`);
    //     }
    //     else if (gpg <= 0) {
    //         validationError = createError(row, column, 'gpg should be greater than 0');
    //         return validationError
    //     }

    // }

    // if (hdr.trim().localeCompare('glm*') == 0) {
    //     let glm = datum[hdr]

    //     // console.log("glm", glm);
    //     if (isNaN(glm)) {
    //         return createError(row, column, `glm needs to be in numerical value only`);
    //     }
    //     else if (glm <= 0) {
    //         validationError = createError(row, column, 'glm should be greater than 0');
    //         return validationError
    //     }

    // }


    // if (hdr.trim().localeCompare('consumed_quantity*') == 0) {
    //     let consumed_quantity = datum[hdr]
    //     // console.log("qty", consumed_quantity);

    //     if (isNaN(consumed_quantity)) {
    //         return createError(row, column, `Consumed Quantity  needs to be in numerical value only`);
    //     }
    //     else if (consumed_quantity <= 0) {
    //         validationError = createError(row, column, 'Consumed Quantity should be greater than 0');
    //         return validationError
    //     }

    // }

    // if (hdr.trim().localeCompare('consumed_quantity') == 0) {
    //     let consumed_quantity = datum[hdr]
    //     // console.log("qty", consumed_quantity);
    //     if (consumed_quantity === '' || consumed_quantity === undefined || consumed_quantity === null || consumed_quantity === '') {
    //         console.log("Consumed Quantity Empty");
    //     }
    //     else {
    //         if (isNaN(consumed_quantity)) {
    //             return createError(row, column, `Consumed Quantity  needs to be in numerical value only`);
    //         }
    //         else if (consumed_quantity <= 0) {
    //             validationError = createError(row, column, 'Consumed Quantity should be greater than 0');
    //             return validationError
    //         }
    //     }

    // }

    // if (hdr.trim().localeCompare('consumed_unit*') == 0) {
    //     let consumed_unit = datum[hdr]

    //     // console.log("consumed_unit", consumed_unit);
    //     if (consumed_unit == "kg" || consumed_unit == "Meter" || consumed_unit == "Pieces" || consumed_unit == "Metric Ton" || consumed_unit == "admt" || consumed_unit == "odmt") {
    //         //    console.log("Correct UOM")
    //     } else {
    //         return createError(row, column, `Incorrect Product Unit. Supported Product Units are Pieces/Meter/kg/Metric Ton/admt/odmt`);
    //     }

    // }

    // if (hdr.trim().localeCompare('consumed_unit') == 0) {
    //     let consumed_unit = datum[hdr]
    //     if (consumed_unit === '' || consumed_unit === undefined || consumed_unit === null || consumed_unit === '') {
    //         console.log("UOM Empty");
    //     }
    //     else {
    //         // console.log("consumed_unit", consumed_unit);
    //         if (consumed_unit == "kg" || consumed_unit == "Meter" || consumed_unit == "Pieces" || consumed_unit == "Metric Ton" || consumed_unit == "admt" || consumed_unit == "odmt") {
    //             //    console.log("Correct UOM")
    //         } else {
    //             return createError(row, column, `Incorrect Product Unit. Supported Product Units are Pieces/Meter/kg/Metric Ton/admt/odmt`);
    //         }
    //     }

    // }

    // if (hdr.trim().localeCompare('product_unit*') == 0) {
    //     let product_unit = datum[hdr]

    //     if (product_unit === "kg" || product_unit === "Meter" || product_unit === "Pieces" || product_unit === "Metric Ton" || product_unit === "admt" || product_unit === "odmt") {
    //         //    console.log("Correct UOM")
    //     } else {
    //         return createError(row, column, `Incorrect Product Unit supported Product Units are Pieces/Meter/kg/Metric Ton/admt/odmt`);
    //     }

    // }

    // if (hdr.trim().localeCompare("transport_mode") == 0) {
    //     let transport_mode = datum[hdr]
    //     // console.log("qty", qty);
    //     // var qty_int = parseFloat(qty)
    //     // console.log("transport_mode", transport_mode);
    //     if (transport_mode == '') {
    //         //    console.log("its ok")
    //     } else if (transport_mode == "Rail Transport" || transport_mode == "Road Transport" || transport_mode == "Air Transport" || transport_mode == "Ship Transport") {
    //         // console.log("mode")
    //     } else {
    //         return createError(row, column, `Incorrect transport mode supported modes are Rail Transport/Road Transport/Air Transport/Ship Transport`);

    //     }

    // }


    //column = column + 1;
}

const createError = (index, columnNumber, message) => {
    let row = index + 2
    let cellNumber = columnNumber + row
    if (columnNumber == '@') {
        columnNumber = 'NA-'
        cellNumber = columnNumber
    }
    const error = {
        rowNumber: row,
        msg: message,
        columnNumber: columnNumber,
        cellNumber: cellNumber
    }
    return error;
}

function toString(row) {
    Object.keys(row).forEach(k => {
        if (typeof row[k] === 'object') {
            return toString(row[k]);
        }

        row[k] = '' + row[k];
    });

    return row;
}



export default {
    uploadFile,
    deleteFile,
    validateFields,
    createError,
    toString
}