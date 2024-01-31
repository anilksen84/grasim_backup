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
    var uploadPath = path.join('../grasim/uploFolder/') + name;

    const uploadFile = (file) => {
        return new Promise((resolve, reject) => {
            file.mv(uploadPath, (err) => {
                if (err) {
                    reject("UNABLE TO UPLOAD THE FILE")
                }
                resolve("SUCCESS");
            });
        });
    };
    await uploadFile(file)

    const workbook = XLSX.readFile(path.join('../grasim/uploadFolder/') + name);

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