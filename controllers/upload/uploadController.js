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
XLSX.set_cptable(cpexcel);

const uploadFile = async (req, res) => {
    const rows = []
    const headers = []
    if (!req.files.uploadFile) {
        res.status(400).send({
            success: false,
            msg: "File not uploaded"
        })
    }
    var file = req.files.uploadFile
    var name = file.name
    var uploadPath = path.join('../grasim/uploadFolder/') + name;


    await uploadService.uploadFile(file, uploadPath)

    const workbook = XLSX.readFile(uploadPath);

    workbook.SheetNames.forEach(function (sheetName) {
        var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 })[0]
        var temp = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        rows.push(...temp)
        headers.push(...header)
    })

    res.send({
        headers
    })

}

export default {
    uploadFile
}