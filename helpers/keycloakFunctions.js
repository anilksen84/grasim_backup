import axios from "axios";
import { getKeyCloakAdminURL, getKeyCloakUserByEmailURL } from "./commonFunctions.js";
import https from 'https'

//  REMOVED STRICT SSL VALIDATION
const httpsAgent = new https.Agent({
    rejectUnauthorized: false
});

// FUNCTION TO DELETE A USER IN THE KEYCLOAK DATABASE
export const deleteKeycloakUser = async (token, id) => {
    return await axios.delete(
        getKeyCloakAdminURL(id),
        {
            headers: { Authorization: token },
            httpsAgent: httpsAgent
        }
    );
}

// FUNCTION TO UPDATE A USER IN KEYCLOAK
export const updateKeyCloakUser = async (token, results) => {
    console.log("UPDATE USEr ", results)
    const res = await axios.put(
        getKeyCloakAdminURL(results.userId),
        {
            firstName: results.firstName,
            lastName: results.lastName,
            enabled: parseInt(results.isActive) == 1,
            email: results.email,
        },
        {
            headers: { Authorization: token },
            httpsAgent: httpsAgent
        }
    );
    console.log("KEYCLOAK USER UPDATE ", res.data)

    return
}

// FUNCTION TO GET THE USER IN KEYCLOAK FROM THE EMAIL ID
export const getKeyCloakUser = async (token, email) => {
    return await axios.get(
        getKeyCloakUserByEmailURL(email),
        {
            headers: { Authorization: token },
            httpsAgent: httpsAgent
        }
    );
}

// FUNCTION TO GET THE USER IN KEYCLOAK FROM THE USER ID
export const getKeyCloakUserByUserId = async (token, id) => {
    console.log("ID IS ", id)
    return await axios.get(
        getKeyCloakAdminURL(id),
        {
            headers: { Authorization: token },
            httpsAgent: httpsAgent
        }
    );
}