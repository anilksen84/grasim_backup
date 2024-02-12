import sequelize from "../../../config/config.js";
import { QueryTypes } from 'sequelize';

const getOrderProduct = async (value) => {
    const result =  await sequelize.query(`SELECT op.order_product_id, p.product_id,p.product_name, op.product_description, p.product_type_id, op.product_uom,op.product_qty, op.GLM, op.MPG, op.blend_percentage, op.GPG
  FROM order_product op INNER JOIN product p ON p.product_id= op.product_id WHERE op.order_id = $orderId AND op.is_deleted = 0;`,
  {
    bind: value,
    type: QueryTypes.SELECT
});
return result;
};

export default { getOrderProduct}