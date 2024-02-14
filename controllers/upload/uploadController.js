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
        for (var i = 0; i < this.entities.length; i++) {
            if (this.entities[i].purchase_order == order.purchase_order) {
                if (this.entities[i].supplier_company_name == order.supplier_company_name && this.entities[i].product == order.product) {
                    const quantity = this.entities[i].quantity + order.quantity
                    this.entities[i].quantity = quantity
                } else {
                    return 1
                }
            } else {
                this.entities.push(order)
            }
        }

    }

    getByPurchaseOrder(key) {
        return this.entities.filter((entity) => entity.purchase_order == key)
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
            msg: "FILE CANNOT BE UPLOADED"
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

    var uploadPath = path.join('../grasim/uploadFolder/') + type + "_USER_" + userId + "_COMPANY_" + companyId + "_" + Date.now() + ".csv";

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
        function toString(o) {
            Object.keys(o).forEach(k => {
                if (typeof o[k] === 'object') {
                    return toString(o[k]);
                }

                o[k] = '' + o[k];
            });

            return o;
        }
        const row = toString(r)
        //4
        if (type == 'Order') {
            //5
            switch (companyTypeId) {
                case 4:
                case 8:
                case 5:
                case 2:
                case 3:
                case 7:
                    data = uploadValidator.FFMBuyingHouseGarmentSpinnerGFMTraderOrderValidator.validate(row)
                    if (data.error) {
                        data.error.details.map((err) => {
                            let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                            const error = uploadService.createError(index, columnNumber, err.message)
                            validationErrors.push(error)
                        })
                    } else {
                        entities.set(data.value, userId)
                    }
                    break
                case 12:
                    data = uploadValidator.FlatknitterOrderValidator.validate(row)
                    if (data.error) {
                        data.error.details.map((err) => {
                            let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                            const error = uploadService.createError(index, columnNumber, err.message)
                            validationErrors.push(error)
                        })
                    } else {
                        entities.set(data.value, userId)
                    }
                    break
                case 6:
                    data = uploadValidator.BrandOrderValidator.validate(row)
                    if (data.error) {
                        data.error.details.map((err) => {
                            let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                            const error = uploadService.createError(index, columnNumber, err.message)
                            validationErrors.push(error)
                        })
                    } else {
                        entities.set(data.value, userId)
                    }
                    break
                case 9:
                    data = uploadValidator.IPOrderValidator.validate(row)
                    if (data.error) {
                        data.error.details.map((err) => {
                            let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                            const error = uploadService.createError(index, columnNumber, err.message)
                            validationErrors.push(error)
                        })
                    } else {
                        entities.set(data.value, userId)
                    }
                    break
                default:
                    break
            }
        }
    })
    if (validationErrors.length > 0) {
        res.send({
            success: false,
            errors: [...validationErrors]
        })
        return
    }

    const resp = entities.getByPurchaseOrder("Furkhan").filter((entity) => entity.supplier_company_name == 'ajsajnsjas')
    if (resp.length > 0) {
        console.log(resp)
    }
    //6
    // await uploadDAO.insertBulk(entities, type, userId)

    // DUMMY CALL
    // await sequelize.query(`CALL usp_upload_order_data(${userId}, ${companyId},'')`)

    res.status(httpStatus.OK).send({
        success: true,
        msg: entities
    })

}

export default {
    uploadFile
}