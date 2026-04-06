import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// GET PRODUCTS BY PASSING IN SEARCH_TEXT , PAGE_SIZE AND RECORD_START_COUNT
const getAllProducts = async (searchText, pageSize, recordStartCount,birlaList,productClass) => {
    return await sequelize.query(`SELECT
        p.product_id, p.product_name, p.product_description,pt.product_type_id,
                                            pt.product_type_name, 
                                            string_agg(
                                                CASE 
                                                    WHEN ct.company_type_id = 5 AND p.product_classification = 'Flatknit' 
                                                    THEN NULL 
                                                    ELSE ct.company_type_name 
                                                END, ', '
                                            ) AS company_type_name,   -- Removing Garment Manufacturer if product is classified as Flatknit
                                            p.product_uom,
                                            p.product_classification,
                                            p.count_value,
                                            p.birla_fibre_name,
                                            p.blend_percentage,
                                            p.is_deleted          
                                            FROM product p
                                            INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
                                            INNER JOIN product_access_map pam ON pam.product_type_id = pt.product_type_id
                                            INNER JOIN company_type ct ON ct.company_type_id = pam.company_type_id            
                                            WHERE  pam.map_type = 'SHP' AND ct.company_type_name <> 'Trader' AND p.is_deleted = 0 and pam.is_deleted = 0
                                             AND (
                                                p.product_name ILIKE concat('%', $1::varchar, '%')
                                               -- OR p.product_description ILIKE concat('%', $1::varchar, '%')
                                                OR pt.product_type_name ILIKE concat('%', $1::varchar, '%')
                                                OR ct.company_type_name ILIKE concat('%', $1::varchar, '%')
                                            )

                                              AND ( $4 :: VARCHAR = '' OR  $4 :: VARCHAR IS NULL
                                            OR p.birla_fibre_name ILIKE  concat('%', $4::varchar, '%'))

                                              AND ( $5 :: VARCHAR = '' OR  $5 :: VARCHAR IS NULL
                                            OR p.product_classification ILIKE  concat('%', $5::varchar, '%'))

                                            GROUP BY p.product_id, p.product_name, p.product_description,pt.product_type_name,pt.product_type_id
                                            ORDER BY p.product_id desc 
                                            LIMIT $2 OFFSET $3;`, {
        type: QueryTypes.SELECT,
        bind: [searchText, pageSize, recordStartCount,birlaList,productClass]
    })
}
// GET PRODUCTS BY PASSING IN SEARCH_TEXT , PAGE_SIZE AND RECORD_START_COUNT
const getAllProducts1 = async (searchText,birlaList,productClass) => {
    console.log('test');
    return await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY 0) AS sno,	p.product_id, p.product_name, p.product_description,
                                            pt.product_type_name, 
                                            string_agg(
                                                CASE 
                                                    WHEN ct.company_type_id = 5 AND p.product_classification = 'Flatknit' 
                                                    THEN NULL 
                                                    ELSE ct.company_type_name 
                                                END, ', '
                                            ) AS company_type_name, -- Removing Garment Manufacturer if product is classified as Flatknit
                                            p.product_uom,
                                            p.product_classification,
                                            p.count_value,
                                            p.birla_fibre_name,
                                            p.blend_percentage
                                            FROM product p
                                            INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
                                            INNER JOIN product_access_map pam ON pam.product_type_id = pt.product_type_id
                                            INNER JOIN company_type ct ON ct.company_type_id = pam.company_type_id            
                                            WHERE 	p.is_deleted=0 AND pam.map_type = 'SHP' and pam.is_deleted = 0 AND ct.company_type_name <> 'Trader'
                                             AND (
                                                p.product_name ILIKE concat('%', $1::varchar, '%')
                                                --OR p.product_description ILIKE concat('%', $1::varchar, '%')
                                                OR pt.product_type_name ILIKE concat('%', $1::varchar, '%')
                                                OR ct.company_type_name ILIKE concat('%', $1::varchar, '%')
                                            )
                                                AND ( $2 :: VARCHAR = '' OR  $2 :: VARCHAR IS NULL
                                            OR p.birla_fibre_name ILIKE  concat('%', $2::varchar, '%'))

                                              AND ( $3 :: VARCHAR = '' OR  $3 :: VARCHAR IS NULL
                                            OR p.product_classification ILIKE  concat('%', $3::varchar, '%'))
                                            
                                            GROUP BY p.product_id, p.product_name, p.product_description,pt.product_type_name
                                            ORDER BY p.product_id desc 
                                           ;`, {
        type: QueryTypes.SELECT,
        bind: [searchText,birlaList,productClass]
    })
}

// GET TOTAL PRODUCT COUNT
const getTotalProductCount = async (searchText,birlaList,productClass) => {
    return await sequelize.query(`SELECT COUNT(*)
                                                FROM product p
                                                INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
                                                INNER JOIN product_access_map pam ON pam.product_type_id = pt.product_type_id
                                                INNER JOIN company_type ct ON ct.company_type_id = pam.company_type_id
                                                WHERE 	p.is_deleted=0 AND pam.map_type = 'SHP' AND ct.company_type_name <> 'Trader'
                                                    AND (
                                                    p.product_name ILIKE concat('%', $1::varchar, '%')
                                                   -- OR p.product_description ILIKE concat('%', $1::varchar, '%')
                                                    OR pt.product_type_name ILIKE concat('%', $1::varchar, '%')
                                                    OR ct.company_type_name ILIKE concat('%', $1::varchar, '%')
                                                    )
                                                    
                                                    AND ( $2 :: VARCHAR = '' OR  $2 :: VARCHAR IS NULL
                                                    OR p.birla_fibre_name ILIKE  concat('%', $2::varchar, '%'))

                                                    AND ( $3 :: VARCHAR = '' OR  $3 :: VARCHAR IS NULL
                                                    OR p.product_classification ILIKE  concat('%', $3::varchar, '%'))
                                                GROUP BY p.product_id, p.product_name, p.product_description,pt.product_type_name; `, {
        type: QueryTypes.SELECT,
        bind: [searchText,birlaList,productClass]
    })
}

// GET PRODUCTS BY PASSING IN PRODUCT ID
const getProductByID = async (productId) => {
    return await sequelize.query(`SELECT *
                                        FROM product
                                        INNER JOIN product_type pt ON pt.product_type_id = product.product_type_id
                                        WHERE product.product_id = $1 AND product.is_deleted = 0;`, {
        bind: [productId],
        type: QueryTypes.SELECT
    })
}

//GET PRODUCTS BY PRODUCT TYPE ID
const getProductsByProductTypeId = async (productTypeId) => {
    return await sequelize.query(`SELECT product_id , product_name 
                                            FROM product 
                                            where product_type_id=$1 and is_deleted=0;`, {
        bind: [productTypeId],
        type: QueryTypes.SELECT
    })
}
// GET PRODUCTS BY PASSING A COMPANY ID
const getCompanyType = async (companyId) => {
    return await sequelize.query(`SELECT company_type_id FROM company_type_map WHERE company_key_id=$1;`, {
        bind: [companyId],
        type: QueryTypes.SELECT
    });
}
// GET PRODUCTS BY PASSING A COMPANY ID
const getProductsByCompanyID = async (value) => {
    return await sequelize.query(
        `WITH buyer_roles AS (
          SELECT company_role_id
          FROM company_roles_mapping
          WHERE company_key_id = $buyerCompanyKeyId AND is_deleted = 0
      ),
      seller_roles AS (
          SELECT company_role_id
          FROM company_roles_mapping
          WHERE company_key_id = $sellerCompanyKeyId AND is_deleted = 0
      )
    SELECT DISTINCT * from product
                                    WHERE product_type_id IN (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$sellerCompanyKeyId AND is_deleted = 0
                                                                    ) 
                                                                    AND map_type='SHP' AND is_deleted = 0
                                                            )
                                            AND is_deleted=0
      INTERSECT
      SELECT DISTINCT * from product
                                    WHERE product_type_id IN (
                                                                SELECT product_type_id FROM product_access_map 
                                                                    WHERE company_type_id IN (
                                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                                WHERE company_key_id=$buyerCompanyKeyId AND is_deleted = 0
                                                                    ) 
                                                                    AND map_type='ORP' AND is_deleted = 0
                                                            )
                                            AND is_deleted=0
      -- Business rule: if buyer is not Brand/ Buying House and seller missing any component GM, FFM, GFM in case of IP and not a BH → exclude Flatknit
                AND (
                        (
                            EXISTS (SELECT 1 FROM buyer_roles WHERE company_role_id IN (6, 8))
                            AND (
                                (SELECT COUNT(DISTINCT company_role_id)
                                FROM seller_roles
                                WHERE company_role_id IN (3, 4, 5)) = 3
                                OR EXISTS (SELECT 1 FROM seller_roles WHERE company_role_id = 8)
                            )
                        )
                        OR product_classification <> 'Flatknit'
                    )
                ORDER BY product_name`,
        {
          bind: value,
          type: QueryTypes.SELECT,
        }
      );
}

// GET PRODUCTS BY PASSING A COMPANY ID
const getProductsForOrderCatalogue = async (value) => {
    return await sequelize.query(
        `SELECT pd.product_id, pd.product_name,pd.product_uom, pd.birla_fibre_name, pd.blend_percentage, pd.count_value, pd.product_classification, pt.product_type_name from product as pd   
        INNER JOIN product_type pt ON pt.product_type_id = pd.product_type_id 
        WHERE pd.product_type_id IN (
                        SELECT product_type_id FROM product_access_map
                               WHERE company_type_id IN (
                                 SELECT company_role_id FROM company_roles_mapping
                                          WHERE company_key_id= $buyerCompanyKeyId AND is_deleted = 0
                                                  )
                                      AND map_type='ORP'  AND is_deleted = 0
                                               )
             
                                AND pd.is_deleted=0
                -- Business rule: if buyer is not Brand/ Buying House → exclude Flatknit
                AND (
                        EXISTS (
                            SELECT 1
                            FROM company_roles_mapping
                            WHERE company_key_id = $buyerCompanyKeyId
                            AND company_role_id IN (6, 8) AND is_deleted = 0
                        )
                    OR product_classification <> 'Flatknit'
                )`,
                                // AND (SELECT company_type_shortname FROM vw_companies WHERE company_key_id= $buyerCompanyKeyId) = 'BH' OR company_key_id is NULL`,
        {
          bind: value,
          type: QueryTypes.SELECT,
        }
      );
}

// GET PRODUCTS BY PASSING COMPANY ROLE ID
const getProductsByCompanyRoleId = async (companyId, companyRoleId) => {
    return await sequelize.query(`SELECT * from product
                                            WHERE product_type_id IN (
                                                                        SELECT product_type_id FROM product_access_map 
                                                                            WHERE company_type_id = $2
                                                                            AND map_type='SHP'
                                                                    ) 
                                                    AND is_deleted=0
                                                    AND ((SELECT company_type_shortname FROM vw_companies WHERE company_key_id = $1) = 'BH' OR company_key_id is NULL) 
                                            UNION			
                                            SELECT * from product WHERE company_key_id = $1 AND is_deleted=0;`, {
        bind: [companyId, companyRoleId],
        type: QueryTypes.SELECT
    })
}

// TO CHECK IF PRODUCT NAME IS DUPLICATE
// const isProductNameDuplicate = async (productName, productId) => {
//     const data = await sequelize.query(`SELECT COUNT(*) FROM product
//     WHERE LOWER(TRIM(product_name)) = LOWER($1) and is_deleted =0
//     and product_id != $2`, {
//         bind: [productName, productId],
//         type: QueryTypes.SELECT
//     })
//     return data[0].count != '0';
// }
const isProductNameDuplicate = async (productName, productId) => {
    const data = await sequelize.query(`SELECT COUNT(*) AS count FROM product 
                                        WHERE LOWER(TRIM(product_name)) = LOWER($1) 
                                        AND is_deleted = 0 
                                        AND product_id != $2`, {
        bind: [productName.toLowerCase(), productId],
        type: QueryTypes.SELECT
    });

    return data[0].count != '0';
}

//UPDATE PRODUCT
const updateProduct = async (product) => {
    console.log("PRODUCT IS ", product)
    return await sequelize.query(` UPDATE product     
    SET product_name = $product_name,
        product_description = $product_description,
        product_type_id = $product_type_id,
        product_uom = $product_uom,
        birla_fibre_name = $birla_fibre_name,
        product_classification = $product_classification,
        count_value = $count_value,
        blend_percentage = $blend_percentage,
        modified_date = now(),
        modified_by = $created_by

    WHERE product_id = $product_id
    `, {
        bind: product,
        type: QueryTypes.UPDATE
    })

}

// INSERT PRODUCT
const addProduct = async (result) => {
    return await sequelize.query(`INSERT INTO product (product_id, product_name, product_description, product_type_id, 
                                        product_uom, birla_fibre_name, product_classification, count_value, blend_percentage, created_by)
                                        VALUES ($product_id ,$product_name, $product_description, $product_type_id,
                                        $product_uom, $birla_fibre_name, $product_classification,$count_value, $blend_percentage, $created_by);`, {
        bind: result,
        type: QueryTypes.INSERT
    })
}

// DELETE PRODUCT
const deleteProduct = (result) => {
    return sequelize.query(`UPDATE product
                                        SET is_deleted = 1,
                                        modified_date = now(),
                                        modified_by = $userId
                                        WHERE product_id = $productId;`, {
        bind: result,
        type: QueryTypes.UPDATE
    })
}

const getProductType = async () => {
    const data = await sequelize.query(
        `SELECT product_type_id, product_type_name FROM product_type where product_type_id<=5 or product_type_id=10 and is_deleted=0 
        ORDER BY product_type_name;`,
        {
            type: QueryTypes.SELECT
        }
    );
    return data;
};

//function specifically to get producttype for fiber - producttype dropdown
const getProductTypeForFiberDropdown = async (value) => {
    const data = await sequelize.query(
        `SELECT product_type_id, product_type_name FROM product_type where (product_type_id<=6 or product_type_id=10) and is_deleted=0
        ${(value?.isAdmin && value.isAdmin == true) ? " AND product_type_id != 10" : ""}
        ${(value?.email && value.email == 'chen.tingting@adityabirla.com') ? " AND product_type_id not in (1,6,10) " : ""}
        ORDER BY product_type_name;`,
        {
            bind: value,
            type: QueryTypes.SELECT
        }
    );
    return data;
};

const getProductTypeId = async (result) => {
    const data = await sequelize.query(
        `SELECT product_type_id FROM product_type WHERE product_type_name=$productTypeName;`,
        {
            bind: result,
            type: QueryTypes.SELECT
        }
    );
    return data;
};
const getProductUom = async (result) => {

    const data = await sequelize.query(
        `SELECT distinct u.uom_id as id, u.uom 
      FROM uomadmin u
          INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
              WHERE uam.product_type_id IN (
                                          SELECT product_type_id FROM uom_access_map where product_type_id = $productTypeId
                                      )
                      AND u.is_deleted=0 ORDER BY uom ASC;`,
        {
            bind: result,
            type: QueryTypes.SELECT
        }
    );
    return data;
};
const getProductAllUom = async () => {

    const data = await sequelize.query(
        `SELECT distinct u.uom_id as id, u.uom FROM uomadmin u ORDER BY uom ASC`,
        {

            type: QueryTypes.SELECT
        }
    );
    return data;
};

const checkOrderProductExists = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM order_product 
                                            WHERE order_id = $orderId and product_id = $productId and is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

// DAO to check for the duplicate Product name for create and update Product from the admin section
const checkProductExists = async (value) => {
    return await sequelize.query(`SELECT COUNT(*) FROM product 
                                            WHERE product_name = $productName and is_deleted=0 ;`, {
        type: QueryTypes.SELECT,
        bind: value
    })
}

// DAO TO GET BIRLA FIBRE TYPE
const getBirlaFibreType = async (value) => {
    return await sequelize.query(`SELECT * FROM birla_fibre_names WHERE is_deleted = 0 ORDER BY birla_fibre_names.birla_fibre_name ASC;`, {
        type: QueryTypes.SELECT
    })
}

const getShipmentCatalogueProducts = async (companyId) => {
    return await sequelize.query(
      `WITH seller_roles AS (
          SELECT company_role_id
          FROM company_roles_mapping
          WHERE company_key_id = $1 AND is_deleted = 0
      )
      SELECT DISTINCT p.product_name, p.product_uom, p.birla_fibre_name, p.blend_percentage, p.count_value, p.product_classification, pt.product_type_name 
                    FROM product p , product_type pt
                    WHERE p.product_type_id IN (
										SELECT DISTINCT product_type_id FROM product_access_map 
											WHERE company_type_id IN (
													SELECT company_role_id FROM company_roles_mapping 
														WHERE company_key_id=$1 and is_deleted =0
											) 
                                            AND map_type= 'SHP'  and is_deleted = 0
									)
                                    
					AND p.is_deleted=0 
                    
                    and p.product_type_id = pt.product_type_id 
                    -- Business rule: if seller missing any component GM, FFM, GFM in case of IP and not a BH → exclude Flatknit
                    AND ( (SELECT COUNT(DISTINCT company_role_id)
                                FROM seller_roles
                                WHERE company_role_id IN (3, 4, 5)) = 3
                                OR EXISTS (SELECT 1 FROM seller_roles WHERE company_role_id = 8)
                        OR product_classification <> 'Flatknit'
                    )
                    order by pt.product_type_name Desc;`,
      {
        bind: [companyId],
        type: QueryTypes.SELECT,
      }
    );
  };

export default {
    getAllProducts,
    getTotalProductCount,
    getProductByID,
    getProductsByProductTypeId,
    getProductsByCompanyID,
    getProductsByCompanyRoleId,
    isProductNameDuplicate,
    updateProduct,
    addProduct,
    getBirlaFibreType,
    deleteProduct,
    getProductType,
    getProductTypeForFiberDropdown,
    getProductUom,
    getProductTypeId,
    getProductAllUom,
    getCompanyType,
    getAllProducts1,
    checkOrderProductExists,
    checkProductExists,
    getShipmentCatalogueProducts,
    getProductsForOrderCatalogue
}