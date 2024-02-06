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
import { APIError } from '../../utils/api-error.js';
import uploadService from './uploadService.js';
import uploadValidator from './uploadValidator.js';
import { getColumnNumber } from '../../helpers/commonFunctions.js';
XLSX.set_cptable(cpexcel);

const uploadFile = async (req, res) => {
    const { companyId, userId } = req.user
    const validationErrors = []
    const rows = []
    const headers = []

    // // Create a new workbook
    // const errorWorkBook = XLSX.createWorkbook();

    // // Add a worksheet to the workbook
    // const worksheet = errorWorkBook.addWorksheet('Error');

    // // Write some data to the worksheet
    // worksheet.cell(0, 0).value = 'Hello world!';

    // UNABLE TO UPLOAD FILE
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

    // CHECK FOR UNSUPPORTED FILE TYPE
    if (name.slice(name.length - 3, name.length) !== 'csv') {
        res.status(httpStatus.UNSUPPORTED_MEDIA_TYPE)
            .send({
                success: false,
                msg: "INVALID FILE TYPE"
            })
        return
    }

    var uploadPath = path.join('../grasim/uploadFolder/') + name + "_USER_" + userId + "_COMPANY_" + companyId + "_" + Date.now() + ".csv";

    // UPLOADING FILE TO THE LOCAL FOLDER
    await uploadService.uploadFile(file, uploadPath)

    const workbook = XLSX.readFile(uploadPath);

    workbook.SheetNames.forEach((sheetName) => {
        var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 })[0]
        var temp = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        rows.push(...temp)
        headers.push(...header)
    })

    rows.map((row, index) => {
        // if(type == 'Order')
        // CHECK THE TYPE OF THE UPLOADER FIRST AND THEN CALL THE REQUIRED VALIDATOR
        const data = uploadValidator.FFMOrderValidator.validate(row)
        console.log(row)
        // console.log(data)
        if (data.error) {
            data.error.details.map((err) => {
                let columnNumber = getColumnNumber(headers.indexOf(err.path[0]))
                const error = uploadService.createError(index, columnNumber, err.message)
                validationErrors.push(error)
            })
        }
    })

    console.log(validationErrors)
    res.send({
        headers,
        rows
    })

}

export default {
    uploadFile
}