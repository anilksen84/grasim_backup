import path from 'path'
import * as XLSX from 'xlsx';
import httpStatus from 'http-status'

/* load 'fs' for readFile and writeFile support */
import * as fs from 'fs';
XLSX.set_fs(fs);

/* load 'stream' for stream support */
import { Readable } from 'stream';
XLSX.stream.set_readable(Readable);

/* load the codepage support library for extended support with older formats  */
import * as cpexcel from 'xlsx/dist/cpexcel.full.mjs';
import uploadService from './uploadService.js';
import uploadValidator from './uploadValidator.js';
import { getColumnNumber } from '../../helpers/commonFunctions.js';
import UploadOrderEntityMapper from '../../utils/entityMapper/UploadOrderEntityMapper.js';
import UploadOrderEntityMapper2 from '../../utils/entityMapper/UploadOrderEntityMapper.js';
import UploadShipmentEntityMapper from '../../utils/entityMapper/UploadShipmentEntityMapper.js';
import UploadProductEntityMapper from '../../utils/entityMapper/UploadProductEntityMapper.js';
import orderServices from '../order/orderServices.js';
import shipmentService from '../shipment/shipmentService.js';
import shipmentDAO from '../shipment/shipmentDAO.js';
import productService from '../product/productService.js';
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";
import RmEntityMapper from '../../utils/entityMapper/RmEntityMapper.js';
import rmValidator from '../rmUser/rmValidator.js';
import rmDAO from '../rmUser/rmDAO.js';
import rmService from '../rmUser/rmService.js';
//XLSX.set_cptable(cpexcel);

var filePath = fileURLToPath(import.meta.url);
XLSX.set_cptable(cpexcel);

// 1 CHECK FOR FILE TYPE
// 2 UPLOAD FILE TO A LOCAL FOLDER : UPLOAD TO AZURE BLOB ARCHIVAL STORAGE
// 3 EXTRACT HEADERS AND DATA
// 4 CHECK THE TYPE OF UPLOAD (ORDER, SHIPMENT, etc.)
// 5 PERFORM VALIDATION ON THE BASIS OF THE TYPE OF THE USER (FFM, GFM, BRAND , etc) LOGGED AND TYPE OF THE UPLOAD 
// 6 INSERT THE ROWS INTO THE UPLOAD TABLE 
// 7 CALL THE FURTHER OPERATIONS TO INSERT INTO THE MAIN TABLE

// STEPS
// 1 STORAGE UTILS : CREATE A FILEUPLOAD

class Entity {
    entities = []


    set(value, userId) {
        const order = new UploadOrderEntityMapper().map(value, userId)
        this.entities.push(order)

    }

    getByPurchaseOrder(purchase_order) {
        return this.entities.filter((entity) => entity.purchase_order == purchase_order)
    }

    getByPurchaseOrderAndSupplierCompanyName(purchase_order, supplier_company_name) {
        return this.entities.filter((entity) => entity.purchase_order == purchase_order)
            .filter((entity) => entity.supplier_company_name == supplier_company_name)
    }

    getByPurchaseOrderAndSupplierCompanyNameAndProduct(purchase_order, supplier_company_name, product) {
        return this.entities.filter((entity) => entity.purchase_order == purchase_order)
            .filter((entity) => entity.supplier_company_name == supplier_company_name)
            .filter((entity) => entity.product == product)
    }
    getBySupplierCompanyNameCount(supplier_company_name) {
        return this.entities.filter((entity) => entity.supplier_company_name == supplier_company_name)
    }

}

class ShipmentEntity {
    shipmentEntities = []

    set(value, userId) {
        const order = new UploadShipmentEntityMapper().map(value, userId)
        this.shipmentEntities.push(order)
    }

    getByInvoiceNumber(invoice_number) {
        return this.shipmentEntities.filter((entity) => entity.invoice_number == invoice_number)
            .filter((entity) => entity.buyer_order_number != '')
    }

    getByInvoiceNumberWithBuyerOrderNull(invoice_number) {
        return this.shipmentEntities.filter((entity) => entity.invoice_number == invoice_number)
            .filter((entity) => entity.buyer_order_number == '')
    }

    getByInvoiceNumberByBuyerOrderNumber(buyer_order_number) {
        return this.shipmentEntities.filter((entity) => entity.buyer_order_number == buyer_order_number)
            .filter((entity) => entity.buyer_order_number != '')
    }

    getBuyerOrderNull(purchase_order, supplier_company_name) {
        return this.shipmentEntities.filter((entity) => entity.buyer_order_number == '')

    }

    checkSameProduct(invoice_number, buyer_name, product) {
        return this.shipmentEntities.filter((entity) => entity.invoice_number == invoice_number)
            .filter((entity) => entity.product == product)
            .filter((entity) => entity.buyer_name == buyer_name)

    }

    getProductWithBlend(invoice_number, buyer_name, product, blend_percentage) {
        return this.shipmentEntities.filter((entity) => entity.invoice_number == invoice_number)
            .filter((entity) => entity.blend_percentage == blend_percentage)
            .filter((entity) => entity.product == product)
            .filter((entity) => entity.buyer_name == buyer_name)

    }

}

class ProductEntity {
    productEntities = []

    set(value, userId) {
        const order = new UploadProductEntityMapper().map(value, userId)
        this.productEntities.push(order)
    }

    checkProductDublicate(product_name) {
        return this.productEntities.filter((entity) => entity.product_name == product_name)

    }

}

// RM ENTITY/ CLASS FOR BULK UPLOAD
class RelationshipManagerEntity {
    relationshipManagerList = []
    set(rmDetail) {
        this.relationshipManagerList.push(rmDetail)
    }

    // CHECK IF THERE IS ANY DUPLICATE RM NAME IN THE SHEET
    checkDuplicateRMByName(rmName) {
        return this.relationshipManagerList.filter((entity) => entity.rmName == rmName)
    }

    // CHECK IF THERE IS ANY DUPLICATE RM EMAIL
    checkDuplicateRMByEmail(rmEmail) {
        return this.relationshipManagerList.filter((entity) => entity.rmEmail == rmEmail)

    }
}

// ENTITY CLASS FOR CRM BULK UPLOAD
class CompanyRelationshipManagerMapperEntity {
    crmList = []
    set(crm) {
        this.crmList.push(crm)
    }

    // CHECK IF THERE IS ANY DUPLICATE COMPANY NAME IN THE SHEET
    checkDuplicateCompanyByName(companyName) {
        return this.crmList.filter((entity) => entity.companyName == companyName)
    }

}

//TODO: errors should be logs
const uploadFile = async (req, res) => {
    const { companyId, userId, companyTypeId, isDummy } = req.user
    // const companyId = 888
    // const userId = 61
    // const companyTypeId = 3
    const validationErrors = []
    const rows = []
    const headers = []
    let data
    const entities = new Entity()
    const shipmentEntities = new ShipmentEntity()
    const productEntities = new ProductEntity()
    const relationshipEntities = new RelationshipManagerEntity()
    const crmEntities = new CompanyRelationshipManagerMapperEntity()

    if (!req.files.uploadFile) {
        res.status(httpStatus.NOT_ACCEPTABLE).send({
            success: false,
            msg: "PLEASE ATTACH A FILE"
        })
        return
    }
    const { type } = req.body
    var file = req.files.uploadFile
    var name = file.name


    // 1
    if (name.slice(name.length - 4, name.length) !== 'xlsx') {
        res.status(httpStatus.UNSUPPORTED_MEDIA_TYPE)
            .send({
                success: false,
                msg: "INVALID FILE TYPE"
            })
        return
    }

    var uploadPath = './uploadFolder/' + type + "_USER_" + userId + "_COMPANY_" + companyId + "_" + Date.now() + ".csv";

    // 2
    await uploadService.uploadFile(file, uploadPath)

    const workbook = XLSX.readFile(uploadPath, {
        header: 1, cellDates: true, raw: false, dateNF: 'dd-mm-yyyy', sourceMap: true,
        inlineSourceMap: true
    });

    // console.log('wehere',workbook.SheetNames)

    if (workbook.SheetNames.length > 1) {
        res.status(412).send({
            success: false,
            errors: [{ error: "Multiple sheets are not allowed. ONLY 1 sheet with the default format is allowed. " }]
        })
        return
    }



    workbook.SheetNames.forEach(async (sheetName) => {
        var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
            header: 1, raw: false,
            dateNF: ['DD-MM-YYYY']
        })[0]


        if (typeof header === 'undefined') {
            res.status(412).send({
                success: false,
                errors: [{ error: "Please do not change the file header. Only default column headings are allowed. To proceed, consider re-downloading the file and Uploading again." }]
            })
            await uploadService.deleteFile(uploadPath)
            return false
        }

        // var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName][0])



        var temp = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
            defval: "", header: 0, blankrows: true,
            raw: false
        })

        console.log(temp)

        // Filter out empty columns
        temp = temp.map(row => {
            let filteredRow = {};
            for (let key in row) {
                if (!key.includes('__EMPTY')) {
                    filteredRow[key] = row[key];
                }
            }
            return filteredRow;
        });

        //3
        rows.push(...temp)
        headers.push(...header)
        // console.log('Data5010',temp)



    })
    // console.log('headerAnil1',headers)

    if (headers.length === 0) {
        res.status(412).send({
            success: false,
            errors: [{ error: "Blank file is not allowed. Please use default format to proceed. " }]
        })
        await uploadService.deleteFile(uploadPath)
        return
    }

    if (rows.length > 100 && type !== 'Company_RM_Mapping') {
        res.status(412).send({
            success: false,
            errors: [{ error: "Only up to 100 rows are allowed in a file. To add more, please upload in a separate file. " }]
        })
        await uploadService.deleteFile(uploadPath)
        return
    }


    rows.map((r, index) => {
        console.log('second', index)
        const row = uploadService.toString(r)
        row.companyTypeId = companyTypeId
        console.log('frist', row);
        //4
        if (type == 'Order') {
            logger.info(`${LoggerMessages.infoMessages.entered} OrderUpload`, { filepath: filePath })
            data = uploadValidator.OrderValidator.validate(row)
            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            } else {
                //console.log(data.value)
                entities.set(data.value, userId)
            }

            logger.info(`${LoggerMessages.infoMessages.exited} OrderUpload`, { filepath: filePath })

        }

        if (type == 'Shipment') {

            logger.info(`${LoggerMessages.infoMessages.entered} ShipmentUpload`, { filepath: filePath })

            data = uploadValidator.ShipmentValidator.validate(row)

            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            } else {
                shipmentEntities.set(data.value, userId)
            }

            logger.info(`${LoggerMessages.infoMessages.exited} ShipmentUpload`, { filepath: filePath })

        }

        if (type == 'Product') {
            // if (!req.user.isAdmin) {
            //     throw new APIError(httpStatus.FORBIDDEN, "PERMISSION DENIED")
            // }
            data = uploadValidator.ProductValidator.validate(row)

            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            } else {
                productEntities.set(data.value, userId)
            }

        }

        // CHECK IF THE UPLOADED FILE IS OF TYPE RELATIONSHIP MANAGER
        if (type == "Relationship_Manager") {
            const rmHeaders = ['rmPrefix', 'rmName', 'rmEmail', 'rmIsd', 'rmPhoneNumber', 'rmNotifyEmail', 'isActive']
            // MAPPER TO GET PREFIX 
            const prefixOptions = {
                'Mr': '2',
                'Mrs': '3',
                'Ms': '1',
            };

            // MAPPER TO GET STATUS
            const statusOptions = {
                'Active': 1,
                'Inactive': 0
            }


            // VALIDATE INDIVIDUAL ROW
            data = rmValidator.addRmBulkValidator.validate({
                rmPrefix: prefixOptions[row['Prefix*']] ? prefixOptions[row['Prefix*']] : '',
                rmName: row['Relationship Manager Name*'],
                rmEmail: row['Relationship Manager Email*'],
                rmIsd: row['ISD Code*'],
                rmPhoneNumber: row['Phone number*'],
                rmNotifyEmail: row['Notify Email'],
                isActive: statusOptions[row['Status (Active/ Inactive)*']] != undefined ? statusOptions[row['Status (Active/ Inactive)*']] : ""
            })
            // IF ERROR INSERT INTO VALIDATION ERROR
            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(rmHeaders.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            }

            // CHECK IF THERE IS ANY DUPLICATE ENTRY IN THE SHEET WITH THE SAME NAME AND PUSH INTO THE ARRAY IF ERRO
            const checkRMName = relationshipEntities.checkDuplicateRMByName(data?.value?.rmName)

            if (checkRMName.length > 0) {
                const error = uploadService.createError(index, 'B', `Relationship Manager Name '${data?.value?.rmName}' is duplicate in the Sheet`)
                validationErrors.push(error)
            }

            // CHECK IF THERE IS ANY DUPLICATE ENTRY IN THE SHEET WITH THE SAME EMAIL AND PUSH INTO THE ARRAY IF ERROR
            const checkRMEmail = relationshipEntities.checkDuplicateRMByEmail(data?.value?.rmEmail)
            if (checkRMEmail.length > 0) {
                const error = uploadService.createError(index, 'C', `Relationship Manager Email '${data?.value?.rmEmail}' is duplicate in the Sheet`)
                validationErrors.push(error)
            }

            // IF NOT ERROR INSERT THE VALUES IN THE LIST
            if (!data.error && checkRMName.length == 0 && checkRMName.length == 0) {
                relationshipEntities.set(data.value)
            }
        }

        // CHECK IF THE UPLOADED FILE IS OF TYPE Company_RM_Mapping
        if (type == "Company_RM_Mapping") {
            const crmHeaders = ['companyName', 'rmName']
            // VALIDATE INDIVIDUAL ROW
            data = rmValidator.companyRMBulkUpdateValidator.validate({
                companyName: row['Company Name*'],
                rmName: row['Relationship Manager Name*']
            })

            // IF VALIDATION ERROR INSERT THE ERROR 
            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(crmHeaders.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            }

            // CHECK IF THERE IS ANY DUPLICATE ENTRY IN THE SHEET WITH THE SAME COMPANY NAME
            const checkCompanyName = crmEntities.checkDuplicateCompanyByName(data?.value?.companyName)
            if (checkCompanyName.length > 0) {
                const error = uploadService.createError(index, 'A', `Company '${data?.value?.companyName}' is duplicate in the Sheet`)
                validationErrors.push(error)
            }

            // IF NO ERROR INSERT DATA INTO THE LIST
            if (!data.error && checkCompanyName.length == 0) {
                crmEntities.set(data.value)
            }
        }


    })

    if (validationErrors.length > 0) {
        res.status(412).send({
            success: false,
            errors: [...validationErrors]
        })
        await uploadService.deleteFile(uploadPath)
        return
    }

    // if (rows.length == 0) {
    //     res.status(412).send({
    //         success: false,
    //         errors: "Please fill all required fields. "
    //     })
    //     return
    // }

    let result = ''

    //6
    // await uploadDAO.insertBulk(entities, type, userId)
    if (type == 'Order') {
        result = await orderServices.uploadOrder(entities, companyId, userId, isDummy)

        if (result.status == false) {
            res.status(412).send({
                success: false,
                errors: result.errors
            })
        }


    }
    if (type == 'Shipment') {
        result = await shipmentService.shipmentBulkUpload(shipmentEntities, companyId, companyTypeId, userId, isDummy)
        if (result?.status == false) {
            console.log("inside shipment status set", result)
            res.status(412).send({
                success: false,
                errors: result.errors
            })
        } else {
            const shipmentIds = await shipmentService.getShipmentIds();
            if (shipmentIds.length > 0) {
                const errors = [];
                for (let i = 0; i < shipmentIds.length; i++) {
                    const response = await shipmentService.registerBulkUploadShipmentsForblockChain({ shipmentId: shipmentIds[i].shipment_id })
                    if (response == true) {
                        await shipmentService.updateIsCsvFlag({ shipmentId: shipmentIds[i].shipment_id });
                    } else {
                        await shipmentService.updateBulkUploadFlagRevert({ shipmentId: shipmentIds[i].shipment_id });
                        await shipmentDAO.revertConsumedProductQuantitiesBulkUpload(shipmentIds[i].shipment_id)
                        // throw new APIError('BlockChain Error: ');
                        var err_message = `Invoice No #${shipmentIds[i].invoice_number} - Shipment is not shipped due to a technical error, and is in Open state. You can manually place the shipment using Place Shipment button/icon present on Dispatched Shipments page. If the problem persists, please contact GreenTrack support at "gt.support@adityabirla.com".`;
                        err_message = { err_message };
                        errors.push(err_message);

                    }
                }
                if (errors.length > 0) {
                    res.status(412).send({
                        success: false,
                        errors: errors
                    })
                }
            }
        }
    }

    if (type == 'Product') {
        console.log('hereeee')
        result = await shipmentService.uploadProductServices(productEntities, companyId, userId)

        if (result.status == false) {
            res.status(412).send({
                success: false,
                errors: result.errors
            })
        }
    }

    // CHECK IF THE TYPE IS Relationship_Manager AND CALL DATABASE FUNCTION
    if (type == 'Relationship_Manager') {
        result = await rmService.addRmBulk(relationshipEntities.relationshipManagerList)
        if (result.status == false) {
            res.status(412).send({
                success: false,
                errors: result.errors
            })
        }

    }


    // CHECK IF THE TYPE IS Company_RM_Mapping AND CALL DATABASE FUNCTION
    if (type == 'Company_RM_Mapping') {
        result = await rmService.addCRMappingBulk(crmEntities.crmList)
        if (result.status == false) {
            res.status(412).send({
                success: false,
                errors: result.errors
            })
        }

    }

    // DUMMY CALL
    // await sequelize.query(`CALL usp_upload_order_data(${userId}, ${companyId},'')`)
    await uploadService.deleteFile(uploadPath)
    if (result?.status != false) {
        res.status(httpStatus.OK).send({
            success: true,
            msg: "Uploaded Successfully"
        })
    }

}

const uploadImage = async (req, res) => {
    const { companyId, userId, companyTypeId } = req.user
    if (!req.files) {
        res.status(httpStatus.NOT_ACCEPTABLE).send({
            success: false,
            msg: "PLEASE ATTACH A FILE"
        })
        return
    }
    var file = req.files.image
    var name = file.name
    var extension = name.substr(name.lastIndexOf("."));
    var allowedExtensions = /(\.jpg|\.jpeg|\.png|\.mp4)$/i;
    if (!allowedExtensions.test(extension)) {
        res.status(httpStatus.UNSUPPORTED_MEDIA_TYPE)
            .send({
                success: false,
                msg: "INVALID FILE TYPE"
            })
        return
    }

    var uploadPath = './uploadFolder/' + "_USER_" + userId + "_COMPANY_" + companyId + "_" + Date.now() + name;

    // 2
    await uploadService.uploadFile(file, uploadPath)
    const path = uploadPath.slice(15)
    console.log(path)
    res.send({
        success: true,
        msg: "Uploaded Successfully",
        data: {
            filePath: path
        }
    })


}

const uploadPdf = async (req, res) => {
    const { companyId, userId, companyTypeId } = req.user
    if (!req.files) {
        res.status(httpStatus.NOT_ACCEPTABLE).send({
            success: false,
            Message: "PLEASE ATTACH A FILE"
        })
        return
    }
    var file = req.files.upload
    var name = file.name
    var extension = name.substr(name.lastIndexOf("."));
    var allowedExtensions = /(\.jpg|\.jpeg|\.png|\.pdf)$/i;
    if (!allowedExtensions.test(extension)) {
        res.status(httpStatus.UNSUPPORTED_MEDIA_TYPE)
            .send({
                success: false,
                msg: "INVALID FILE TYPE"
            })
        return
    }

    //file size validation
    let size = file.size;
    console.log("size", size)
    if (size > 2097152) {
        res.status(httpStatus.NOT_ACCEPTABLE)
            .send({
                success: false,
                msg: "File Size cannot be greater than 2MB"
            })
        return;
    }

    var uploadPath = './uploadFolder/' + "_USER_" + userId + "_COMPANY_" + companyId + "_" + Date.now() + name;

    // 2
    await uploadService.uploadFile(file, uploadPath)
    const path = uploadPath.slice(15)
    console.log(path)
    res.status(412).send({
        success: true,
        msg: "Uploaded Successfully",
        data: {
            filePath: path
        }
    })


}

export default {
    uploadFile,
    uploadImage,
    uploadPdf
}