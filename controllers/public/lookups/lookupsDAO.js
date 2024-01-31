import sequelize from "../../../config/config.js"
//import { v4 as uuidv4 } from 'uuid';
import { QueryTypes } from 'sequelize';

const getAllGarmentTypeDAO= async () => {
    const data = await sequelize.query(
      `SELECT garment_type_id,garment_type FROM garment_type GT WHERE GT.is_deleted = 0;`,
      {
        type : QueryTypes.SELECT
      }
    );
    return data;
  };
  const getAllLableListDAO= async () => {
    const data = await sequelize.query(
      `SELECT label_id, label_name FROM label_list LL WHERE LL.is_deleted = 0;`,
      {
        type : QueryTypes.SELECT
      }
    );
    return data;
  };

  const getProductTypeDAO = async () => {

    const data =
    await sequelize.query(`SELECT product_type.product_type_id, product_type.product_type_name FROM product_type where  
    is_deleted=0;`,
    {
      type : QueryTypes.SELECT
    });
    return data;
};
export {getAllGarmentTypeDAO,getAllLableListDAO,getProductTypeDAO};
