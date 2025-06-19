import sequelize from "../../config/config.js";
import { QueryTypes } from 'sequelize'

// Sent Orders Details

const getSentOrderStatus = async (value) => {
    console.log('weHere',value)
    return await sequelize.query(`select order_status,count(order_status) as total from orders
    where order_company_key_id = $companyId and is_deleted = 0
    
    group by order_status 
    UNION ALL
    SELECT 'Total', COUNT(order_status)
    FROM orders
    WHERE order_company_key_id = $companyId AND is_deleted = 0;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSentOrderknitsStatus = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_status,
    COUNT(*) FILTER (WHERE p.product_classification LIKE 'Knit') AS total_knits,
    'Knit' AS product_classification,
    SUM(CASE WHEN p.product_classification LIKE 'Knit' THEN op.product_qty ELSE 0 END) AS knits_volume
FROM orders o
LEFT JOIN order_product op 
    ON op.order_id = o.order_id AND op.is_deleted = 0
LEFT JOIN product p 
    ON p.product_id = op.product_id
WHERE o.order_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY o.order_status;


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getSentOrderWovenStatus = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_status,
    COUNT(*) FILTER (WHERE p.product_classification LIKE 'Woven') AS total_woven,
    'Woven' AS product_classification,
SUM(CASE WHEN p.product_classification LIKE 'Woven' THEN op.product_qty ELSE 0 END) AS woven_volume
FROM orders o
LEFT JOIN order_product op 
    ON op.order_id = o.order_id AND op.is_deleted = 0
LEFT JOIN product p 
    ON p.product_id = op.product_id 
WHERE o.order_company_key_id = $companyId
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY o.order_status;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const uniqueSuppliersCount = async (value) => {
    return await sequelize.query(`SELECT 
    order_status,
    COUNT(order_status) AS total_orders,
    COUNT(DISTINCT supplier_company_key_id) AS unique_supplier_count
FROM orders
WHERE order_company_key_id = $companyId AND is_deleted = 0 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification) ? "AND orders.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""}

GROUP BY order_status
UNION ALL
SELECT 'total_orders',COUNT(order_status),COUNT(DISTINCT supplier_company_key_id)
FROM orders
WHERE order_company_key_id = $companyId AND is_deleted = 0 
AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (orders.order_date >= CAST($fromDate::DATE AS DATE)  
AND orders.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
${(value?.productClassification) ? "AND orders.order_id IN (select order_id from order_product op LEFT JOIN product p ON op.product_id = p.product_id where p.product_classification = $productClassification)" : ""};



    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as total_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.order_company_key_id = $companyId
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
AND (	$productClassification::varchar is null 
    OR p.product_classification ilike concat('%',$productClassification::varchar, '%')               
)
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as knit_fibre_count,birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Knit'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenCountSentOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name) as woven_fibre_count,
    birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.order_company_key_id = $companyId AND p.product_classification = 'Woven'
    AND ( $fromDate :: VARCHAR = '' OR $toDate :: VARCHAR = '' 
OR (o.order_date >= CAST($fromDate::DATE AS DATE)  
AND o.order_date < DATE_ADD(CAST($toDate::DATE AS DATE), INTERVAL '1 DAY'))
)
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}





// Received Orders details

const getReceivedOrderStatus = async (value) => {
    return await sequelize.query(`select order_status,count(order_status) as total from orders
    where supplier_company_key_id = $companyId and is_deleted = 0
    group by order_status;
    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedOrderknitsStatus = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_status,
    COUNT(*) FILTER (WHERE p.product_classification LIKE 'Knit') AS total,
    'Knit' AS product_classification
FROM orders o
LEFT JOIN order_product op 
    ON op.order_id = o.order_id AND op.is_deleted = 0
LEFT JOIN product p 
    ON p.product_id = op.product_id AND p.is_deleted = 0
WHERE o.supplier_company_key_id = $companyId
GROUP BY o.order_status;


    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getReceivedOrderWovenStatus = async (value) => {
    return await sequelize.query(`SELECT 
    o.order_status,
    COUNT(*) FILTER (WHERE p.product_classification LIKE 'Woven') AS total,
    'Woven' AS product_classification
FROM orders o
LEFT JOIN order_product op 
    ON op.order_id = o.order_id AND op.is_deleted = 0
LEFT JOIN product p 
    ON p.product_id = op.product_id AND p.is_deleted = 0
WHERE o.supplier_company_key_id = $companyId
GROUP BY o.order_status;



    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const uniqueSuppliersCountReceviedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    order_status,
    COUNT(order_status) AS total_orders,
    COUNT(DISTINCT supplier_company_key_id) AS unique_supplier_count
FROM orders
WHERE supplier_company_key_id = $companyId AND is_deleted = 0
GROUP BY order_status;;



    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name),birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseKnitsCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name),birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId AND p.product_classification = 'Knit'
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const birlaFibreWiseWovenCountReceivedOrders = async (value) => {
    return await sequelize.query(`SELECT 
    count(birla_fibre_name),birla_fibre_name
FROM product p
LEFT JOIN order_product op 
    ON p.product_id = op.product_id AND op.is_deleted = 0
Inner JOIN orders o
    ON o.order_id = op.order_id AND o.is_deleted = 0
    WHERE o.supplier_company_key_id = $companyId AND p.product_classification = 'Woven'
GROUP BY p.birla_fibre_name;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}


const getBirlaFibreNames = async () => {
    return await sequelize.query(`SELECT * from birla_fibre_names order by birla_fibre_name;`,  {
        type: QueryTypes.SELECT
    })
}

const getTopSupplierNames = async (value) => {
    return await sequelize.query(`select o.supplier_company_key_id, COUNT(o.supplier_company_key_id) as total, c.company_name from orders o
    JOIN company c ON c.company_id = o.supplier_company_key_id
    where order_company_key_id = $companyId
  
    group by supplier_company_key_id,c.company_name order by total DESC limit 3;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}

const getTopBuyerNames = async (value) => {
    return await sequelize.query(`select s.buyer_company_key_id, COUNT(s.buyer_company_key_id) as total, c.company_name from shipment s
    JOIN company c ON c.company_id = s.buyer_company_key_id
    where s.seller_company_key_id = $companyId
   
    group by s.buyer_company_key_id,c.company_name order by total DESC limit 3;

    `,  {
        type: QueryTypes.SELECT,
        bind: value
    })
}



export default {
  
    getSentOrderStatus,
    getSentOrderknitsStatus,
    getSentOrderWovenStatus,
    uniqueSuppliersCount,
    getReceivedOrderStatus,
    uniqueSuppliersCountReceviedOrders,
    getReceivedOrderWovenStatus,
    getReceivedOrderknitsStatus,
    birlaFibreWiseWovenCountSentOrders,
    birlaFibreWiseKnitsCountSentOrders,
    birlaFibreWiseCountSentOrders,
    birlaFibreWiseWovenCountReceivedOrders,
    birlaFibreWiseKnitsCountReceivedOrders,
    birlaFibreWiseCountReceivedOrders,
    getBirlaFibreNames,
    getTopBuyerNames,
    getTopSupplierNames
   
}