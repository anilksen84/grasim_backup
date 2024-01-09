import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize';

const getNewShipmentCount = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM shipment 
							WHERE buyer_company_key_id = $buyer_company_keyid AND is_deleted=0
								AND is_read = 0 AND is_shipped =1`, {
        bind: value,
        type: QueryTypes.SELECT
    }
    );
}

export default {getNewShipmentCount};