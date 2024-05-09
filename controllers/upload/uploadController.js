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
            .filter((entity) => entity.supplier_company_name = supplier_company_name)
    }

    getByPurchaseOrderAndSupplierCompanyNameAndProduct(purchase_order, supplier_company_name, product) {
        return this.entities.filter((entity) => entity.purchase_order == purchase_order)
            .filter((entity) => entity.supplier_company_name = supplier_company_name)
            .filter((entity) => entity.product = product)
    }

}

const uploadFile = async (req, res) => {
    const { companyId, userId, companyTypeId } = req.user
    const validationErrors = []
    const rows = []
    const headers = []
    let data
    const entities = new Entity()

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
    if (name.slice(name.length - 3, name.length) !== 'csv') {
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

    const workbook = XLSX.readFile(uploadPath);

    workbook.SheetNames.forEach((sheetName) => {
        var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 })[0]
        var temp = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" })
        //3
        rows.push(...temp)
        headers.push(...header)
    })

    rows.map((r, index) => {
        const row = uploadService.toString(r)
        row.companyTypeId = companyTypeId
        //4
        if (type == 'Order') {
            data = uploadValidator.OrderValidator.validate(row)
            if (data.error) {
                data.error.details.map((err) => {
                    let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                    const error = uploadService.createError(index, columnNumber, err.message)
                    validationErrors.push(error)
                })
            } else {
                entities.set(data.value, userId)
            }

        }
    })
    if (validationErrors.length > 0) {
        res.status(412).send({
            success: false,
            errors: [...validationErrors]
        })
        return
    }
    const resp = entities.getByPurchaseOrder("PO1")
    console.log(resp)
    //6
    // await uploadDAO.insertBulk(entities, type, userId)

    // DUMMY CALL
    // await sequelize.query(`CALL usp_upload_order_data(${userId}, ${companyId},'')`)

    res.status(httpStatus.OK).send({
        success: true,
        msg: entities
    })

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
            msg: "PLEASE ATTACH A FILE"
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
    let size = file.size ;
    console.log("size",size)
    if(size > 2097152) {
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