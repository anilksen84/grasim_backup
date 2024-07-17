import axios from "axios";
import { getKeyCloakAdminURL, getKeyCloakUserByEmailURL } from "./commonFunctions.js";

export const deleteKeycloakUser = async (token, id) => {
    return await axios.delete(
        getKeyCloakAdminURL(id),
        {
            headers: { Authorization: token },
        }
    );
}

export const updateKeyCloakUser = async (token, results) => {
    return await axios.put(
        getKeyCloakAdminURL(results.userId),
        {
            firstName: results.firstName,
            lastName: results.lastName,
            enabled: parseInt(results.isActive) == 1,
            email: results.email,
        },
        {
            headers: { Authorization: token },
        }
    );
}

export const getKeyCloakUser = async (token, email) => {
    return await axios.get(
        getKeyCloakUserByEmailURL(email),
        {
            headers: { Authorization: token },
        }
    );
}