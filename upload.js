import * as XLSX from 'xlsx';

/* load 'fs' for readFile and writeFile support */
import * as fs from 'fs';
XLSX.set_fs(fs);

/* load 'stream' for stream support */
import { Readable } from 'stream';
XLSX.stream.set_readable(Readable);

/* load the codepage support library for extended support with older formats  */
import * as cpexcel from 'xlsx/dist/cpexcel.full.mjs';
XLSX.set_cptable(cpexcel);
var rows = [];
var headers = []

const workbook = XLSX.readFile('./orders.csv');
//looping through all sheets
// for (var i = 0; i < workbook.length; i++) {
//     var sheet = workbook[i];
//     console.log(sheet)
// }
workbook.SheetNames.forEach(function (sheetName) {
    // Here is your object
    var header = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 })
    headers.push(header[0])
    rows.push(header)
})

console.log(rows)





