import sequelize from "../config/config.js";
import { QueryTypes } from "sequelize";

// CHECK IF SOMETHING WITH THE NAME EXISTS IN THE SYSTEM
export const checkIfSomethingExists = async (table_name, column_name, value) => {
    const data = await sequelize.query(`SELECT COUNT(*) FROM ${table_name} 
                                        WHERE ${column_name} = '${value}' and is_deleted = 0;`);
    return data[0][0].count != '0';
}


// INTERNAL FUNCTION TO GET NEXT PRODUCT ID FOR INSERTION BY PASSING IN ID AND TABLENAME
export const getNextIdToInsert = async (_id, table_name) => {
    const id = await sequelize.query(`SELECT MAX(${_id}) from ${table_name}`);
    return id[0][0].max + 1
}

export const getPrefixNameFromPrefixId = async (id) => {
    switch (id) {
        case 1:
            return "Ms"
        case 2:
            return "Mr"
        case 3:
            return "Mrs"
        default:
            return null
    }
}

export const getColumnNumber = (number) => {
    return String.fromCharCode(65 + number)
}

export const getId = async (id, columnValue1, tableName, columnName1) => {
    const value = { id, columnValue1, tableName, columnName1 }
    return await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1 LIMIT 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
}
// HELPER SERVICE TO FILTER ON STATUS
export const getStatus = (status, compare_status) => {
    if (compare_status == "") {
        return true;
    }
    return status == compare_status
}