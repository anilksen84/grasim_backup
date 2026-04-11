import sequelize from "../config/config.js";
import { QueryTypes } from "sequelize";
import 'dotenv'

const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM
const KEYCLOAK_SERVER_URL = process.env.KEYCLOAK_SERVER_URL
const KEYCLOAK_CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID

// CHECK IF SOMETHING WITH THE NAME EXISTS IN THE SYSTEM
// export const checkIfSomethingExists = async (table_name, column_name, value) => {
//     const data = await sequelize.query(`SELECT COUNT(*) FROM ${table_name} 
//                                         WHERE ${column_name} = '${value}' and is_deleted = 0;`);
//     // console.log(data[0])
//     return data[0][0].count != '0';
// }

export const checkIfSomethingExists = async (table_name, column_name, value) => {
    const data = await sequelize.query(`SELECT COUNT(*) AS count FROM ${table_name} 
                                        WHERE ${column_name} = $value
                                        AND is_deleted = 0;`, {
        type: sequelize.QueryTypes.SELECT,
        bind: { value }
    });
    // console.log(data[0])
    return data[0].count != '0';
}

export const checkIfSomethingExists2 = async (table_name, column_name, value) => {
    const data = await sequelize.query(`SELECT COUNT(*) AS count FROM ${table_name} 
                                        WHERE LOWER(${column_name}) = LOWER($value) 
                                        AND is_deleted = 0;`, {
        type: sequelize.QueryTypes.SELECT,
        bind: { value }
    });
    // console.log(data[0])
    return data[0].count != '0';
}

// INTERNAL FUNCTION TO GET NEXT PRODUCT ID FOR INSERTION BY PASSING IN ID AND TABLENAME
export const getNextIdToInsert = async (_id, table_name) => {
    const value = { _id, table_name }
    const id = await sequelize.query(`SELECT MAX(${_id}) from ${table_name}`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    return id[0].max + 1
}

export const getIdFunc = async (id, tableName, columnName1, columnValue1) => {
    const value = { id, tableName, columnName1, columnValue1 }
    const _id = await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1 limit 1`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    return _id[0]?.[id];
}

export const getIdList = async (id, tableName, columnName1, columnValue1) => {
    const value = { id, tableName, columnName1, columnValue1 }
    const _id = await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1 AND is_deleted = 0`,
        {
            bind: value,
            type: QueryTypes.SELECT
        });
    return _id.map((_id) => _id?.[id]);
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

// HELPER SERVICE TO FILTER ON STATUS
export const getStatus = (status, compare_status) => {
    if (compare_status == "") {
        return true;
    }
    return status == compare_status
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

export const getIdCsv = async (id, columnValue1, tableName, columnName1, t) => {
    const value = { id, columnValue1, tableName, columnName1 }
    return await sequelize.query(`
    SELECT ${id} FROM ${tableName} WHERE ${columnName1}=$columnValue1 LIMIT 1`,
        {
            bind: value,
            type: QueryTypes.SELECT,
            Transaction: t
        });
}

export const getKeyCloakURL = () => {
    return `${KEYCLOAK_SERVER_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/userinfo`
}

export const getKeyCloakAdminURL = (userId) => {
    return `${KEYCLOAK_SERVER_URL}/admin/realms/${KEYCLOAK_REALM}/users/${userId}`
}

export const getKeyCloakUserByEmailURL = (email) => {
    return `${KEYCLOAK_SERVER_URL}/admin/realms/${KEYCLOAK_REALM}/users?email=${email}`
}

export const getUserRoleFromCompanyTypeId = (companyTypeId) => {
    let role = ""
    switch (companyTypeId) {
        case 1:
            role = "BIRLA_CELLULOSE"
            break;
        case 2:
            role = "SPINNER"
            break;
        case 3:
            role = "GREIGE_FABRIC_MANUFACTURER"
            break;
        case 4:
            role = "FINISH_FABRIC_MANUFACTURER"
            break;
        case 5:
            role = "GARMENT_MANUFACTURER"
            break;
        case 6:
            role = "BRAND"
            break;
        case 7:
            role = "TRADER"
            break;
        case 8:
            role = "BUYING_HOUSE"
            break;
        case 9:
            role = "INTEGRATED_PLAYER"
            break;
        case 10:
            role = "PULP"
            break;
        case 11:
            role = "FOREST"
            break;
        case 12:
            role = "FLATKNITTER"
            break;
        case 13:
            role = "YARN_DYEING"
            break;
    }
    return role
}

export const qtyCheck = (n) => {
    var result = (n - Math.floor(n)) !== 0; 
   
    if (result)
      return n;
     else
       return Math.ceil( n );
    
}

export const getDateYYYYMMDD = (dateStr) => {
  const [day, month, year] = dateStr.split('-');
  const date = new Date(`${year}-${month}-${day}`);
  const formattedDate = date.toISOString().split('T')[0];
  return formattedDate;
}

// FUNCTION TO CHECK IF ANY STOCK HAVING BIRLA FIBRE THAT IS NOT PRESENT IN SHIPPED PRODUCT IS ATTACHED.
export const checkSubset = (consumedParam, shippedParam, separator = ',') => {
    const shippedParamSet = new Set(shippedParam.split(separator).map(item => item.trim().toLowerCase()));
    const consumedParamArr = consumedParam.split(separator).map(item => item.trim().toLowerCase());
    // console.log("shippedParamSet", shippedParamSet, "consumedParamArr", consumedParamArr)
    // console.log("shippedParamArr.every(item => consumedParamSet.has(item))", consumedParamArr.every(item => shippedParamSet.has(item)))
    return consumedParamArr.every(item => shippedParamSet.has(item));
  }

  // FUNCTION TO CHECK WHETHER STOCKS FOR ALL BIRLA FIBRES PRESENT IN SHIPMENT PRODUCT ARE ATTACHED OR NOT.
export const checkEqualSet = (consumedParam, shippedParam, separator = ',') => {
    const shippedParamSet = new Set(shippedParam.split(separator).map(item => item.trim().toLowerCase()));
    const consumedParamSet = new Set(consumedParam.split(separator).map(item => item.trim().toLowerCase()));
     if (consumedParamSet.size !== shippedParamSet.size) return false;
     for (const item of consumedParamSet) {
        if (!shippedParamSet.has(item)) return false;
    }
  return true;
  }

  export const checkDuplicate = async (table_name, column_name1, column_name2, value1, value2) => {
    const data = await sequelize.query(`SELECT COUNT(*) AS count FROM ${table_name} 
                                        WHERE ${column_name1} = $value1 AND ${column_name2} = $value2
                                        AND is_deleted = 0;`, {
        type: sequelize.QueryTypes.SELECT,
        bind: { value1, value2 }
    });
    return data[0].count != '0';
}

export const checkIfExists = async (table_name, column_name, value) => {
    const data = await sequelize.query(`SELECT COUNT(*) AS count FROM ${table_name} 
                                        WHERE LOWER(${column_name}) = LOWER($value);`, {
        type: sequelize.QueryTypes.SELECT,
        bind: { value }
    });
    // console.log(data[0])
    return data[0].count != '0';
};

export const generateUniqueCourierId = async (table_name, column_name) => {
  let todaysDate = new Date();
  let courier_id;
  let data;

  do {
    let randomValue = Math.floor(10000 * Math.random()).toString().padStart(5, "0");

    courier_id = `${todaysDate.getDate()}${todaysDate.getMonth() + 1}${todaysDate.getFullYear()}/${randomValue}`;

    // check if courier_id already exists
    data = await sequelize.query(
      `SELECT COUNT(*) AS count 
       FROM ${table_name} 
       WHERE ${column_name} = :courier_id`,
      {
        type: sequelize.QueryTypes.SELECT,
        replacements: { courier_id } 
      }
    );

  } while (data[0].count > 0); // keep looping until unique

  return courier_id;
};

export function roundTo3(num) {
  const n = Number(num) || 0; // ensure it's a number
 return Math.round(n * 1000) / 1000;
}