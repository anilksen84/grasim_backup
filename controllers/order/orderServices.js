import sequelize from "../../config/config.js"
import { v4 as uuidv4 } from 'uuid';

// this query is user for vieworder bu order_id
const vieworderServices = async (orderid) => {
    const data = await sequelize.query(`SELECT 	o.order_id,o.order_number,
			o.order_company_key_id,
            vwc.company_name as order_company_name,
			o.supplier_company_key_id,
            vwc1.company_name as supplier_company_name,
			o.order_date,
            o.order_expected_date,
			o.order_description,
			o.order_status,	
            o2.order_number as linked_order_number,
			o.asset_id,
			o.created_date,
			o.created_by,
            o.is_linked,
            o.cancellation_date,
			o.cancellation_reason
		
	FROM orders o
    
		INNER JOIN vw_companies vwc ON vwc.company_key_id = o.order_company_key_id
        INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = o.supplier_company_key_id
        
		LEFT OUTER JOIN order_linking ol on ol.order_id = o.order_id AND ol.is_deleted=0
		LEFT OUTER JOIN orders o2 on o2.order_id = ol.linked_order_id
		WHERE o.order_id = ${orderid} 
            AND o.is_deleted=0;`);
            return data[0];
}
// this query is called for getting incoming orders
const getincomingorderServices = async (companykey_id, from_date,to_date,search_text,db_param_text,page_size,page_number) => {
    var totalRecords = 0
    console.log(totalRecords)
    var limitQuery = "";
    var searchQuery = "";
    const recordEndCount = page_number * page_size; // SETTING END COUNT
    const recordStartCount = recordEndCount - page_size; // GETTING START COUNT FROM START COUNT

    limitQuery = ` LIMIT ${page_size} OFFSET ${recordStartCount}` // WHEN THE REQUESTED page_size IS THAN TOTAL RECORDS ONLY THEN ADDING LIMIT QUERY

    if (search_text != '') {
        searchQuery = ` AND (vwc.company_name like '%${search_text}%'
                        OR orders.order_number '%${search_text}%'
						OR orders.order_description '%${search_text}%'
					)`
totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0 ${searchQuery} `)
totalRecords = totalRecords[0][0].count
} else {
totalRecords = await sequelize.query(`SELECT count(*) FROM orders WHERE  order_company_key_id = ${companykey_id} and is_deleted=0`)

totalRecords = totalRecords[0][0].count
}
    const checkOrderExists1 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_key_id=companykey_id
    UNION
    SELECT company_key_id FROM vw_companies WHERE parent_company_id=companyid`);
    
    
    
    const checkOrderExists = await sequelize.query(`SELECT  orders.order_id,
    orders.order_number,
    orders.supplier_company_key_id as receiver_company_key_id,
    orders.order_company_key_id as sender_company_key_id,
    vwc.company_name as receiver_company_name,
    vwc1.company_name as sender_company_name,
    vwc1.parent_company_id as sender_parent_company_id,
    pc.company_name as sender_parent_company_name,
    orders.order_date, orders.order_expected_date, orders.order_description,
    orders.order_status,
     (CASE
        WHEN order_status = 'Fulfilled' THEN 'Completed'
        WHEN order_status = 'Cancelled' THEN 'Cancelled'
        WHEN (
                 SELECT COUNT(shipment_id) FROM shipment
                    WHERE asset_id = orders.asset_id                            
                        AND is_shipped=1 AND is_deleted=0 AND is_cancelled=0
                )>0 THEN 'In Progress'   
        ELSE 'Not Linked'
     END) AS shipment_status,
    orders.is_order_placed,
    orders.is_linked, orders.is_deleted, orders.is_cancelled,
    orders.is_fulfilled,orders.asset_id,orders.is_fulfilled_enabled,
    orders.created_date, orders.created_by, orders.modified_date, orders.modified_by,
    is_read

FROM orders

INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.supplier_company_key_id
INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.order_company_key_id
LEFT JOIN company pc ON pc.company_id = vwc1.parent_company_id   

WHERE
order_company_key_id IN (SELECT company_key_id FROM t_ordercompanykeyids) ${searchQuery}
AND orders.is_deleted = 0 ${limitQuery};`)
    
}

// this query for get UOM
const getUomServices = async (company_keyid,unit_map_type) => {
    //console.log('unit',unit_map_type);
//const data = [];
   /*const data1 = await sequelize.query(`SELECT company_type_id FROM company_type_map WHERE company_key_id='${company_keyid}'`);
            const compId =  data1[0][0].company_type_id;*/
        if(unit_map_type == ''){
            const data = await sequelize.query(`SELECT distinct u.uom_id, u.uom  FROM uom u`);

            return data[0];

        }else{
            const data = await sequelize.query(`SELECT distinct u.uom_id, u.uom FROM uom u INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id WHERE u.is_deleted = 0 and uam.product_type_id IN (SELECT product_type_id FROM product_access_map WHERE is_deleted = 0 and company_type_id IN (SELECT company_role_id FROM company_roles_mapping  WHERE company_key_id='${company_keyid}') AND map_type = '${unit_map_type}' AND is_deleted=0)`);

            return data[0];
        }

        return data[0];
    
}

// this query for get UOM
const addOrderProductServices = async (p_order_id,companykey_id,productname,productdescription,productid,productqty,productuom,p_glm,p_mpg,blendpercentage,user_id,p_gpg) => {
    console.log('unit',companykey_id);
   
        
            const data1 = await sequelize.query(`SELECT COUNT(*) as total 
            FROM company_roles_mapping crm
            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
            WHERE company_key_id = '${companykey_id}' AND cr.company_role_shortname = 'GM'`);

            const checkExist = data1[0][0].total;

            if (checkExist == 0) {
                const p_GLM = 'NULL';
                const p_MPG = 'NULL';

            }
        
            const data2 = await sequelize.query(`SELECT COUNT(*) as total 
            FROM company_roles_mapping crm
            INNER JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
            WHERE company_key_id = '${companykey_id}' AND cr.company_role_shortname in ('FK','YD')`);

            const checkExist2 = data2[0][0].total;

            if (checkExist2 == 0) {
                const p_GPG = 'NULL';
                
            }

            const  b_result = 0;


        if(productid = 0) { 		
        
             const productid = await addProductByProductNameService(companykey_id, productname, productdescription, productuom, user_id)
            if(productid = 0) { 
               const  b_result = 1;
            }else{ 
                const b_result = 0;
            }
        }

        if(productid != 0) { 

            const data3 = await sequelize.query(`SELECT COUNT(*) as total FROM order_product 
			WHERE product_id = productid AND order_id= '${p_order_id}' AND is_deleted = 0;`)

            const checkExist3 = data3[0][0].total;

            if(checkExist3 == 0){
                const data3 = await sequelize.query(`INSERT INTO order_product (order_product_id, order_id, product_id, product_description, product_qty, product_uom,
                    GLM, MPG, GPG, blend_percentage,created_by)
                 VALUES ((select max(order_product_id) from order_product) + 1, ${p_order_id}, ${productid}, ${productdescription}, ${productqty}, '${productuom}', 
                    '${p_GLM}', '${p_MPG}', '${p_GPG}', '${blendpercentage}', ${user_id})`);
            
            const b_result = 1;
                
            
            }else{
            const b_result = 0;
            }
    }else{
        const b_result = 0;
    }
   

        return b_result;
    
}

// this query for add product
const addProductByProductNameService = async (companykey_id, productname, productdescription, productuom, user_id) => {
    /*console.log('unit',unit_map_type);*/
   
            const v_companytype_name = await sequelize.query(`SELECT company_type_shortname FROM vw_companies WHERE company_key_id='${companykey_id}`);

            const v_companytype = v_companytype_name[0][0].company_type_shortname;
   

            const data1 = await sequelize.query(`DROP TABLE IF EXISTS t_product_type_ids;
            CREATE TEMPORARY TABLE t_product_type_ids (t_product_type_id int);
            
            INSERT INTO t_product_type_ids (t_product_type_id)
            SELECT pam.product_type_id FROM company_type_map ctm
                                    INNER JOIN product_access_map pam 
                                        ON pam.company_type_id = ctm.company_type_id AND pam.map_type='ORP'
                                    WHERE ctm.company_key_id='${companykey_id}'`);

        const data2 = await sequelize.query(`SELECT COUNT(*) as total FROM t_product_type_ids`);

            const checkExist = data2[0][0].total;

            if(checkExist > 0 ) {       
        
                if(v_companytype != 'BR') { 
                    const companykey_id = NULL;
                }

        
                const data3 = await sequelize.query(`SELECT COUNT(*) as total FROM product 
                WHERE product_name = '${productname}'
                    AND ((companykey_id is null) OR (company_key_id = '${companykey_id}'))
                    AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)
                    AND is_deleted = 0`);

                    const checkExist2 = data3[0][0].total;

                if(checkExist2 > 0){

                    const data4 = await sequelize.query(`SELECT product_id FROM product 
                    WHERE product_name = '${productname}' 
                    AND ((companykey_id is null) OR (company_key_id = '${companykey_id}))
                    AND product_type_id IN (SELECT t_product_type_id from t_product_type_ids)
                    
                    AND is_deleted = 0
                    limit 1`);

                    const productid = data4[0][0].product_id;

                }else{

                    if(v_companytype = 'BR'){

                        const data5 = await sequelize.query(`SELECT t_product_type_id from t_product_type_ids LIMIT 1`);

                        const v_product_type_id = data5[0][0].t_product_type_id;

                        const data6 = await sequelize.query(`INSERT INTO product (product_id,product_name, product_description,  product_type_id, product_uom, company_key_id, created_by)
                        VALUES ((select max(product_id) from product) + 1, '${productname}', '${productdescription}',  '${v_product_type_id}', '${productuom}','${companykey_id}', '${user_id}')`);

                        const productid = await sequelize.query(`select MAX(product_id) from product)`);
                    }else{
                        const productid = 0;

                    }
        
                }
            }  else {
                    const productid = 0;

                }
            
           

        return productid;
    
}

// this query for create order
const createOrderServices = async (ordernumber,order_companykey_id,supplier_companykey_id,orderdate,orderexpecteddate,orderdescription,orderstatus,created_by) => {
    /*console.log('unit',unit_map_type);*/
   
    const assetid = null;

            const data1 = await sequelize.query(` SELECT company_type_id FROM company_type_map 
            WHERE company_key_id='${order_companykey_id}'`);

            const companytype_id = data1[0][0].company_type_id;

            if (companytype_id == 6) {
                 assetid = uuidv4();                
            }

        
            const data2 = await sequelize.query(`INSERT INTO orders (order_id,
                order_number, order_company_key_id, supplier_company_key_id, 
                order_date, order_expected_date, order_description,order_status, asset_id, created_by)
            VALUES (
(select max(order_id) from orders)+1,'${ordernumber}', '${order_companykey_id}', '${supplier_companykey_id}',
                '${orderdate}', '${orderexpecteddate}', '${orderdescription}', '${orderstatus}', '${assetid}', '${created_by}' )`);

            const orderId = await sequelize.query(`select max(order_id) from orders`);

        return orderId;
    
}

// this query for unlink order
    const unlinkOrderServices = async (orderid,ordercompany_key_id,user_id) => {
    
            const data1 = await sequelize.query(`UPDATE order_linking 
                                                SET is_deleted = 1,
                                                    modified_date = now(),
                                                    modified_by = '${user_id}'
                                                    WHERE 	order_id = '${orderid}' 
                                                    AND order_company_key_id = '${ordercompany_key_id}'`);

                    
            const data2 = await sequelize.query(`UPDATE orders
                                                SET is_linked = 0,
                                                    asset_id = NULL,
                                                    modified_date = now(),
                                                    modified_by = '${user_id}'
                                                WHERE 	order_id = '${orderid}' 
					                            AND order_company_key_id = '${ordercompany_key_id}'`);

            const b_result = 1;
            
            return b_result;
    
}

// this query for check duplicate order no
const checkOrderNoDuplicateServices = async (order_no,company_key_id,orderid) => {
    
    const data1 = await sequelize.query(`SELECT COUNT(*) as total FROM orders 
                                        WHERE 	order_number = '${order_no}' AND is_deleted =0 AND is_cancelled = 0
                                        AND order_company_key_id = '${company_key_id}'
                                        AND  order_id != '${orderid}'`);

    const checkExists = data1[0][0].total;

    const b_result = 0;

    if(checkExists > 0){
        const b_result = 1;
    }else{
        const b_result = 0;
    }
    
     
    return b_result;

}

// this query for check duplicate order no
const uploadOrderServices = async (user_id,companykey_id) => {

    await sequelize.query(`delete from csv_errors where user_id = ${user_id}`);
    
    const data1 = await sequelize.query(`SELECT purchase_order,
    order_date,
    order_expected_date,
    supplier_company_name,
    order_description,
    product,  
    product_description,
    quantity,
    product_unit,
    mpg,
    glm,
    gpg,
    blend_percentage,
    link_purchase_order
    FROM order_upload WHERE created_by = '${user_id}'`);


    const checkExists = data1[0].length;

    console.log('data-',checkExists);

    const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
    const error_id = data2[0][0].floor;

    const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);

                
              //  INSERT INTO csv_errors (error_name,error_id,user_id) VALUES (err_message,error_id,user_id);

   //console.log('rand',err_message);

    if(checkExists > 0){

        for(var i=0; i < checkExists; i++){            

            const data2 = await sequelize.query(`SELECT floor(random() * 100 + 89)::int`);
            const error_id = data2[0][0].floor;

            const rowcount = i+1;
            const order_status = 0;
           // const supplier_companyid = 0;
        
            const data3 = await sequelize.query(`SELECT company_key_id FROM vw_companies WHERE company_name='${data1[0][i].supplier_company_name}'`);

           const supplier_companyid = data3[0][0].company_key_id;

            //const data4 = await sequelize.query(`select count(*) as checkexist13  from  vw_companies WHERE company_name='${supplier_companyname}'`);

            if(supplier_companyid < 1) {
                const err_message = 'Row no # '+rowcount+' Company does not exists for purchase order # '+ data1[0][i].purchase_order;

                const errorInsert = await errorInsertService(err_message,error_id,user_id);
			
            }

            const data6 = await sequelize.query(`select fn_is_selected_supplier_company_valid(10, 11) as result`);

            const b_result = data6[0][0].result;

            if(b_result == 0){ 

                const err_message = 'Row no # '+rowcount+' '+ data1[0][i].supplier_company_name+ ' does not exists in Supplier list for purchase order # '+ data1[0][i].purchase_order;

                const errorInsert = await errorInsertService(err_message,error_id,user_id);
                
            }

            const data7 = await sequelize.query(`SELECT Count(*) as total
            FROM uom u
                INNER JOIN uom_access_map uam ON uam.uom_id = u.uom_id
                    WHERE uam.product_type_id IN (
                                                SELECT product_type_id FROM product_access_map 
                                                    WHERE company_type_id IN (
                                                            SELECT company_role_id FROM company_roles_mapping 
                                                                WHERE company_key_id='${companykey_id}'
                                                    ) 
                                                    AND map_type='ORP'
                                            )
                            AND u.is_deleted=0
                            AND u.uom = '${data1[0][i].product_unit}'`);

                const CheckUom = data7[0][0].total;

                if(CheckUom == 0){

                    const punit = data1[0][i].product_unit;

                    if(data1[0][i].product_unit == ''){
                        punit = 'blank';
                    }

                 //   const err_message = 'Row no # '+rowcount+' Product #'+ data1[0][i].product+ 'Unit # '+punit+' not valid for # '+ data1[0][0].purchase_order;

                  //  const errorInsert = await errorInsertService(err_message,error_id,user_id);
             
                }       
                
                const data8 = await sequelize.query(`select validate_date(${data1[0][i].order_date}) as result`);

                const orderdate = data8[0][0].result;

                if(orderdate == 0){
                   
                    const err_message = 'Row no # '+rowcount+' Incorrect Date Format other than DD-MM-YYYY for purchase order -->  '+ data1[0][i].purchase_order;

                    const errorInsert = await errorInsertService(err_message,error_id,user_id);
                
                }

                if(data1[0][i].order_expected_date != '') {

                    const data9 = await sequelize.query(`select validate_date(${data1[0][i].order_expected_date}) as result`);

                    const orderexpecteddate = data9[0][0].result;

                    if(orderexpecteddate == 0){
                    
                        const err_message = 'Row no # '+rowcount+' Incorrect order expected Date Format other than DD-MM-YYYY for purchase order -->  '+ data1[0][i].purchase_order;

                        const errorInsert = await errorInsertService(err_message,error_id,user_id);
                    
                    }
                }else{

                    data1[0][i].order_expected_date = 'NULL';
                }

                const data9 = await sequelize.query(`SELECT COUNT(*) as checkExists12 FROM orders
                WHERE order_number = '${data1[0][i].purchase_order}' and order_company_key_id  =  ${companykey_id} and is_deleted=0`);

                const checkExists12 = data9[0][0].checkExists12;

                    if(checkExists12 > 0){
                    
                        const err_message = 'Row no # '+rowcount+' Invoice number already exits #  '+ data1[0][i].purchase_order;

                        const errorInsert = await errorInsertService(err_message,error_id,user_id);
                    
                    }

                const data10 = await sequelize.query(`SELECT COUNT(*) INTO checkExists13 FROM order_upload 
                WHERE 	purchase_order = '${data1[0][i].purchase_order}'
                        AND supplier_company_name != '${data1[0][i].supplier_company_name}`);
    
                const checkExists13 = data10[0][0].checkExists13;
    
                        if(checkExists13 > 0){
                        
                            const err_message = 'Row no # '+rowcount+' Invoice number already exits #  '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                        
                        }

                const data11 = await sequelize.query(`SELECT COUNT(*) INTO checkExists14 FROM order_upload 
                        WHERE purchase_order = '${data1[0][i].purchase_order}'
                                AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product}`);
            
                const checkExists14 = data11[0][0].checkExists14;
            
                        if(checkExists14 > 0){
                                
                            const data12 = await sequelize.query(`SELECT sum(quantity) FROM order_upload 
                                WHERE purchase_order = '${data1[0][i].purchase_order}'
                                AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product} group by purchase_order , supplier_company_name , product`);

                               const totalqty = data12[0][0].checkExists14;

                            const data13 = await sequelize.query(`SELECT MIN(id) as min_id FROM order_upload 
                               WHERE purchase_order = '${data1[0][i].purchase_order}'
                               AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product}`);

                              const min_id = data13[0][0].min_id;

                              const data14 = await sequelize.query(`update order_upload SET quantity = ${totalqty} WHERE id = ${min_id}`);

                              const data15 = await sequelize.query(`DELETE FROM order_upload WHERE id NOT IN (min_id) and purchase_order = '${data1[0][i].purchase_order}'
                              AND supplier_company_name != '${data1[0][i].supplier_company_name} and product = '${data1[0][i].product} `);

                                
                        }

                        // shivani service

                        if(orderid = -1 ) {

                            const err_message = 'Row no # '+rowcount+' Order is already placed # '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                        
                        }

                        if(supplier_companyid < 1) {
                           let orderid = -1;
                        }

                    if(orderid == 0 ) {
                   
                        if(data1[0][i].order_description == 'null') { 
                             data1[0][i].order_description = " ";
                        }

                        CALL `usp_create_order`(purchaseorder, companykey_id,supplier_companyid, dataorder_date, orderexpecteddate, orderdescription, 'Open', user_id, orderid);

                        const orderid =   await createOrderServices(data1[0][i].purchase_order, companykey_id,supplier_companyid, data1[0][i].order_date, data1[0][i].order_expected_date, data1[0][i].order_description, 'Open', user_id);

                       // CALL `usp_place_order`(orderid,companykey_id,user_id);

//let order_status = 1;
                    
                    }

                    if(orderid > 0 ){
                        await sequelize.query(`UPDATE  orders SET is_csv = 1 where order_id = ${orderid}`)
					
				      //  let productcategory_id = await sequelize.query(`SELECT product_category_id FROM product_category 
											//	WHERE product_category_name = productcategory`);
												
				       // let productcategorytype_id = await sequelize.query(`SELECT product_type_id FROM product_type 
											//	WHERE product_type_name = product_type`);
				
                        if(data1[0][i].blendpercentage = ''){
                            data1[0][i].blendpercentage = "100";
                        }


                        const b_result_add_order_product = await addOrderProductServices(orderid, companykey_id, data1[0][i].product, '', '', data1[0][i].quantity, data1[0][i].unit, data1[0][i].glm, data1[0][i].mpg, data1[0][i].blend_percentage, user_id,data1[0][i].gpg); // CALLING ANOTHER SP

                        if(b_result_add_order_product = -1 ){

                            const err_message = 'Row no # '+rowcount+' Product # '+ data1[0][i].product+' already added in # '+ data1[0][i].purchase_order;
    
                            const errorInsert = await errorInsertService(err_message,error_id,user_id);
                       
                        }

                        if(b_result_add_order_product = 1 ) { 
                            
                            if(data1[0][i].link_purchase_order != 'NULL' || data1[0][i].link_purchase_order != ''){ 
                             
                                                         
                                const data16 = await sequelize.query(`SELECT COUNT(*) as checkExist4 from orders 
                                                     WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                    AND supplier_company_key_id=${companykey_id} and is_deleted =0`) ;
                                                    
                                    const checkExist4  =  daa16[0][0].checkExist4
                                    
                         
                                if(checkExist4 > 0) {

                                    const data17  = await sequelize.query(`SELECT order_id FROM orders
                                                             WHERE order_number = '${data1[0][i].link_purchase_order}'
                                                                AND supplier_company_key_id=${companykey_id} and is_deleted =0 limit 1`);

                                        const linkedorder_id = data17[0][0].order_id;

                                    const data18  = await sequelize.query(`SELECT order_company_key_id FROM orders
                                                             WHERE order_id=${linkedorder_id} and is_deleted =0 limit 1`);

                                        const linkedcompany_key_id = data18[0][0].order_company_key_id;

                                        if(linkedorder_id > 0){
                            
                                      //  CALL usp_link_order(orderid, companykey_id, linkedorder_id, linkedcompany_key_id, user_id, b_result);
                                    
                                        }else{	
                                            
                                            const err_message = 'Row no # '+rowcount+' Link purchase order # '+ data1[0][i].link_purchase_order+' does not exists for purchase order # '+ data1[0][i].purchase_order;
    
                                            const errorInsert = await errorInsertService(err_message,error_id,user_id);             
                                    
                                        }
                                }
                                }else{

                                        const err_message = 'Row no # '+rowcount+' Found issue in product addition...';
    
                                        const errorInsert = await errorInsertService(err_message,error_id,user_id);  
                                        
                                }

                            }else{

                                const err_message = 'Row no # '+rowcount+' Found issue in creating order...';
    
                                const errorInsert = await errorInsertService(err_message,error_id,user_id);  
      
                            }

         
                                     

                        }

        const data18 = await sequelize.query(`select count(*) as total from csv_errors where user_id = ${user_id}`);

                const errorCount = data18[0][0].total;

                if(errorCount > 0) {

                    await sequelize.query(`update orders set is_deleted=1 WHERE order_id = ${orderid}`);

                    await sequelize.query(`update order_product set is_deleted=1 WHERE order_id = ${orderid}`);


                }
        }

    }
}

const errorInsertService = async (err_message,error_id,user_id) => {

    const inserError = await sequelize.query(`INSERT INTO csv_errors (error_name,error_id,user_id) VALUES ('${pg_escape_string(err_message)}','${error_id}','${user_id}')`);
}


export {
    getincomingorderServices, vieworderServices, getUomServices, createOrderServices, unlinkOrderServices,checkOrderNoDuplicateServices, addOrderProductServices,uploadOrderServices
};