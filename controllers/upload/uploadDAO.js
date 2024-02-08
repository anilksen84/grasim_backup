import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

const insertIntoUploadOrder = async (order, t) => {
    return await sequelize.query(`INSERT INTO order_upload(
	 purchase_order, order_date, order_expected_date, supplier_company_name, order_description, product, product_description, quantity, product_unit, mpg, gpg, glm, blend_percentage, link_purchase_order, created_by)
	VALUES ($purchase_order, $order_date, $order_expected_date, $supplier_company_name, $order_description, $product, $product_description, $quantity, $product_unit, $mpg, $gpg, $glm, $blend_percentage, $link_purchase_order, $created_by)`, {
        bind: order,
        type: QueryTypes.INSERT,
        transaction: t
    })
}

const deleteFromUploadOrder = async (userId) => {
    return await sequelize.query(`DROP from order_upload WHERE created_by = $1`,
        {
            bind: [userId],
            type: QueryTypes.DELETE
        }
    )
}

const insertBulk = async (entities, type, userId) => {
    const t = await sequelize.transaction();
    try {
        if (type == "Order") {
            for (var i = 0; i < entities.length; i++) {
                await insertIntoUploadOrder(entities[i], t)
            }
        }
        await t.commit()
    } catch (err) {
        if (type == "Order") {
            await deleteFromUploadOrder(userId)
        }
        await t.rollback()
    }
    return 1

}

export default {
    insertIntoUploadOrder,
    insertBulk
}