import { QueryTypes } from "sequelize";
import sequelize from "../../config/config.js";

const getAdminReport = async () => {
    const res = await sequelize.query(`DROP TABLE IF EXISTS trc_rep;
CREATE TEMPORARY TABLE trc_rep
	AS  
  
SELECT 
distinct
sp.product_id,
st.birla_fibre_names,
st.birla_fibre_qty_per_unit,
sp.product_qty_received as actual_product_qty_received,
pr.product_name,
pr.birla_fibre_name,
pr.product_classification,
pr.count_value,
pt.product_type_name,

CASE
    WHEN pt.product_type_name = 'Fiber Product' THEN '100'
	WHEN pt.product_type_name = 'Pulp Product' THEN '100'
    WHEN pt.product_type_name = 'Yarn'AND sp.blend_percentage is NULL THEN '100'
    WHEN pt.product_type_name = 'Yarn'AND sp.blend_percentage = 0 THEN '100'
	WHEN (sp.product_id = '336' OR sp.product_id = '2111' ) THEN '5'
    WHEN (sp.product_id = '846' OR sp.product_id = '1143' ) THEN '35'
    WHEN (sp.product_id = '2353'  ) THEN '44'
    WHEN (sp.product_id = '4164'  ) THEN '56'
    WHEN (sp.product_id = '2606'  ) THEN '58'
    WHEN (sp.product_id = '2000'  ) THEN '64'
	WHEN (sp.product_id = '2580'  ) THEN '88'
    WHEN (sp.product_id = '1239'  ) THEN '97'
    WHEN (sp.product_id = '3722' OR sp.product_id = '4162' ) THEN '70'
    WHEN (sp.product_id = '2607' OR sp.product_id = '2361' ) THEN '75'
    WHEN (sp.product_id = '2626' OR sp.product_id = '2627' ) THEN '82'
	WHEN (sp.product_id = '1300' OR sp.product_id = '2045' OR sp.product_id = '2046' OR sp.product_id = '2102' OR sp.product_id = '3957' ) THEN '45'
    WHEN (sp.product_id = '237' OR sp.product_id = '1267' OR sp.product_id = '1301' OR sp.product_id = '250' OR sp.product_id = '915' OR sp.product_id = '3992' OR sp.product_id = '4056') THEN '40'
    WHEN (sp.product_id = '1197' OR sp.product_id = '3734' OR sp.product_id = '4159' OR sp.product_id = '4190' OR sp.product_id = '4210' OR sp.product_id = '1987' ) THEN '48'
    WHEN (sp.product_id = '1281' OR sp.product_id = '1160' OR sp.product_id = '2380' ) THEN '49'
	WHEN (sp.product_id = '3842' OR sp.product_id = '4153' OR sp.product_id = '2041' OR sp.product_id = '836' ) THEN '50'
    WHEN (sp.product_id = '890' OR sp.product_id = '883' OR sp.product_id = '1367' OR sp.product_id = '3746' OR sp.product_id = '3808' ) THEN '55'
    WHEN (sp.product_id = '890' OR sp.product_id = '883' OR sp.product_id = '1367' OR sp.product_id = '3746' OR sp.product_id = '3808' ) THEN '55'
    
   
    WHEN pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL THEN '100'
    WHEN pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage = 0 THEN '100'
    WHEN pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL THEN '100'
    WHEN pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 THEN '100'
    WHEN sp.blend_percentage is NULL THEN '0'
	WHEN sp.blend_percentage > 100 THEN '100'
        
        ELSE sp.blend_percentage
    END AS shipment_blend_percentage, 
    
case 
   
    when sp.product_uom = 'kg' and pt.product_type_name = 'Fiber Product' then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Pulp Product' then (sp.product_qty * (100 / 100))/1000
    
	WHEN sp.product_uom = 'kg' and (sp.product_id = '237' OR sp.product_id = '1267' OR sp.product_id = '1301' OR sp.product_id = '250' OR sp.product_id = '915' OR sp.product_id = '3992' OR sp.product_id = '4056') then (sp.product_qty * (40 / 100))/1000
	-- WHEN sp.product_uom = 'Meter' and (sp.product_id = '237' OR sp.product_id = '1267' OR sp.product_id = '1301' OR sp.product_id = '250' OR sp.product_id = '915' OR sp.product_id = '3992' OR sp.product_id = '4056') then ((select SUM(product_qty) from prod_30_may.shipment_product where shipment_id = s.shipment_id group by shipment_id) * (40 / 100))/1000
    
WHEN sp.product_uom = 'kg' and (sp.product_id = '336' OR sp.product_id = '2111') then (sp.product_qty * (5 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '846' OR sp.product_id = '1143') then (sp.product_qty * (35 / 100))/1000
WHEN sp.product_uom = 'kg' and sp.product_id = '2353' then (sp.product_qty * (44 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '1300' OR sp.product_id = '2045' OR sp.product_id = '2046' OR sp.product_id = '2102' OR sp.product_id = '3957') then (sp.product_qty * (45 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '1197' OR sp.product_id = '3734' OR sp.product_id = '4159' OR sp.product_id = '4190' OR sp.product_id = '4210' OR sp.product_id = '1987') then (sp.product_qty * (48 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '1281' OR sp.product_id = '1160' OR sp.product_id = '2380') then (sp.product_qty * (49 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '3842' OR sp.product_id = '4153' OR sp.product_id = '2041' OR sp.product_id = '836' ) then (sp.product_qty * (50 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '4164' ) then (sp.product_qty * (56 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '2606' ) then (sp.product_qty * (58 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '890' OR sp.product_id = '883' OR sp.product_id = '1367' OR sp.product_id = '3746' OR sp.product_id = '3808' ) then (sp.product_qty * (55 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '2000' ) then (sp.product_qty * (64 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '3722' OR sp.product_id = '4162' ) then (sp.product_qty * (70 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '2607' OR sp.product_id = '2361') then (sp.product_qty * (75 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '2626' OR sp.product_id = '2627') then (sp.product_qty * (82 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '2580') then (sp.product_qty * (88 / 100))/1000
WHEN sp.product_uom = 'kg' and (sp.product_id = '1239' ) then (sp.product_qty * (97 / 100))/1000

WHEN sp.product_uom = 'Meter' and (sp.product_id = '237' OR sp.product_id = '1267' OR sp.product_id = '1301' OR sp.product_id = '250' OR sp.product_id = '915' OR sp.product_id = '3992' OR sp.product_id = '4056') then (sp.product_qty * (40 / 100))/1000
WHEN sp.product_uom = 'Meter' and (sp.product_id = '336' OR sp.product_id = '2111') then (sp.product_qty * (5 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '846' OR sp.product_id = '1143') then (sp.product_qty * (35 / 100))
WHEN sp.product_uom = 'Meter' and sp.product_id = '2353' then (sp.product_qty * (44 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '1300' OR sp.product_id = '2045' OR sp.product_id = '2046' OR sp.product_id = '2102' OR sp.product_id = '3957') then (sp.product_qty * (45 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '1197' OR sp.product_id = '3734' OR sp.product_id = '4159' OR sp.product_id = '4190' OR sp.product_id = '4210' OR sp.product_id = '1987') then (sp.product_qty * (48 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '1281' OR sp.product_id = '1160' OR sp.product_id = '2380') then (sp.product_qty * (49 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '3842' OR sp.product_id = '4153' OR sp.product_id = '2041' OR sp.product_id = '836' ) then (sp.product_qty * (50 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '4164' ) then (sp.product_qty * (56 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '2606' ) then (sp.product_qty * (58 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '890' OR sp.product_id = '883' OR sp.product_id = '1367' OR sp.product_id = '3746' OR sp.product_id = '3808' ) then (sp.product_qty * (55 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '2000' ) then (sp.product_qty * (64 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '3722' OR sp.product_id = '4162' ) then (sp.product_qty * (70 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '2607' OR sp.product_id = '2361') then (sp.product_qty * (75 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '2626' OR sp.product_id = '2627') then (sp.product_qty * (82 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '2580') then (sp.product_qty * (88 / 100))
WHEN sp.product_uom = 'Meter' and (sp.product_id = '1239' ) then (sp.product_qty * (97 / 100))

    when sp.product_uom = 'ADMT' and pt.product_type_name = 'Pulp Product' then sp.product_qty
    when sp.product_uom = 'admt' and pt.product_type_name = 'Pulp Product' then sp.product_qty
    
    when sp.product_uom = 'kg' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then sp.product_qty
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then sp.product_qty
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then sp.product_qty
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then sp.product_qty
    
    when sp.product_uom = 'kg' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then (sp.product_qty * (100 / 100))/1000
	when sp.product_uom = 'Meter' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then sp.product_qty
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage = 0 then sp.product_qty
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then sp.product_qty
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage = 0 then sp.product_qty
    
	when sp.product_uom = 'kg' and pt.product_type_name = 'Yarn' AND sp.blend_percentage is NULL then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Yarn' AND sp.blend_percentage = 0 then (sp.product_qty * (100 / 100))/1000
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Yarn' AND sp.blend_percentage = 0 then sp.product_qty
	when sp.product_uom = 'Meter' and pt.product_type_name = 'Yarn' AND sp.blend_percentage is null then sp.product_qty
 
WHEN sp.product_uom = 'Meter' and (sp.product_id = '237' OR sp.product_id = '1267' OR sp.product_id = '1301' OR sp.product_id = '250' OR sp.product_id = '915' OR sp.product_id = '3992' OR sp.product_id = '4056') then (sp.product_qty * (40 / 100))/1000
WHEN sp.product_uom = 'Meter' and (sp.product_id = '336' OR sp.product_id = '2111') then sp.product_qty * (5 / 100)
WHEN sp.product_uom = 'Meter' and (sp.product_id = '846' OR sp.product_id = '1143') then sp.product_qty * (35 / 100)
WHEN sp.product_uom = 'Metric Ton' and sp.product_id = '2353' then sp.product_qty * (44 / 100)
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '1300' OR sp.product_id = '2045' OR sp.product_id = '2046' OR sp.product_id = '2102' OR sp.product_id = '3957') then (sp.product_qty * (45 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '1197' OR sp.product_id = '3734' OR sp.product_id = '4159' OR sp.product_id = '4190' OR sp.product_id = '4210' OR sp.product_id = '1987') then (sp.product_qty * (48 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '1281' OR sp.product_id = '1160' OR sp.product_id = '2380') then (sp.product_qty * (49 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '3842' OR sp.product_id = '4153' OR sp.product_id = '2041' OR sp.product_id = '836' ) then (sp.product_qty * (50 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '4164' ) then (sp.product_qty * (56 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '2606' ) then (sp.product_qty * (58 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '890' OR sp.product_id = '883' OR sp.product_id = '1367' OR sp.product_id = '3746' OR sp.product_id = '3808' ) then (sp.product_qty * (55 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '2000' ) then (sp.product_qty * (64 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '3722' OR sp.product_id = '4162' ) then (sp.product_qty * (70 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '2607' OR sp.product_id = '2361') then (sp.product_qty * (75 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '2626' OR sp.product_id = '2627') then (sp.product_qty * (82 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '2580') then (sp.product_qty * (88 / 100))
WHEN sp.product_uom = 'Metric Ton' and (sp.product_id = '1239' ) then (sp.product_qty * (97 / 100))

 
    when sp.product_uom = 'Metric Ton'  then (sp.product_qty * (sp.blend_percentage / 100))
    when sp.product_uom = 'kg'  then (sp.product_qty * (sp.blend_percentage / 100))/1000
    when sp.product_uom = 'admt' then sp.product_qty * (sp.blend_percentage / 100)
    when sp.product_uom = 'ADMT' then sp.product_qty * (sp.blend_percentage / 100)
    when sp.product_uom = 'Meter' then sp.product_qty * (sp.blend_percentage / 100)
    when sp.product_uom = 'pcs' then sp.product_qty
    when sp.product_uom = 'Pieces' then sp.product_qty
	else sp.product_qty END as Shipped_Birla_Quantity,
case  
	
	
	when sp.product_uom = 'Metric Ton' then sp.product_qty
    when sp.product_uom = 'kg' then sp.product_qty /1000
    when sp.product_uom = 'admt' then sp.product_qty
    when sp.product_uom = 'ADMT' then sp.product_qty 
    when sp.product_uom = 'Meter' then sp.product_qty
	when sp.product_uom = 'Pieces' then sp.product_qty
    when sp.product_uom = 'pcs' then sp.product_qty
    else sp.product_qty END as shipped_prd_qty,
case 
	when sp.product_uom = 'kg' then 'Metric Ton'
    when sp.product_uom = 'pcs' then 'Pieces'
	else sp.product_uom END as shipment_uom,
    
 case 
	  when (op.product_uom = 'Metric Ton' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) 
      
	  when (op.product_uom = 'Metric Ton' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty) 
 
	  when (op.product_uom = 'kg' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) / 1000
      
	  when (op.product_uom = 'kg' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty limit 1) / 1000
      
       when (op.product_uom = 'Meter' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) 
       when (op.product_uom = 'Meter' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty limit 1) 
      
       when (op.product_uom = 'Pieces' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) 
      
	  when (op.product_uom = 'Pieces' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty limit 1) 
      
      when (op.product_uom = 'admt' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) 
      
	  when (op.product_uom = 'admt' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty limit 1) 
      
       when (op.product_uom = 'ADMT' AND (select SUM(product_qty) from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is not null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) 
      
	  when (op.product_uom = 'ADMT' AND (select  SUM(product_qty)  from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) is null) then (
        
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 group by order_id,product_qty limit 1) 
      
	  
	  else (
      
      
      select product_qty from order_product where order_id = os.order_id AND order_product.is_deleted = 0 and product_id =  sp.product_id group by order_id,product_qty limit 1) END as order_product_qty,
     -- op.product_qty as order_product_qty,

CASE
    WHEN pt.product_type_name = 'Fiber Product' THEN '100'
	WHEN pt.product_type_name = 'Pulp Product' THEN '100'
    WHEN op.blend_percentage is NULL THEN '0'
	WHEN op.blend_percentage > 100 THEN '100'
        
        ELSE op.blend_percentage
    END AS order_blendpercentage,
    
case 
	when op.product_uom = 'kg' then 'Metric Ton'
	when op.product_uom = 'pcs' then 'Pieces'
	else op.product_uom END as order_uom,

s.shipment_id,
s.invoice_number,
--s.invoice_date,
TO_CHAR(s.invoice_date, 'DD-MON-YYYY') as invoice_date,
s.shipment_transport_mode,
s.seller_company_key_id,
com.company_name as seller_company_name,
ct1.company_type_name as seller_company_type,
com.country as seller_company_country, 

CASE
        WHEN u2.is_dummy = 'Yes' THEN '1'
        ELSE '0'
    END AS seller_possible_dummy_account,
s.buyer_company_key_id,
com2.company_name as buyer_company_name,
ct2.company_type_name as buyer_company_type,
com2.country as buyer_company_country,
CASE
        WHEN u3.is_dummy = 'Yes' THEN '1'
        ELSE '0'
    END AS buyer_possible_dummy_account,

s.is_linked,
s.is_shipped,
--s.shipment_date, 
TO_CHAR(s.shipment_date, 'DD-MON-YYYY') as shipment_date,
s.is_received,
--s.received_date,
TO_CHAR(s.received_date, 'DD-MON-YYYY') as received_date,
s.is_cancelled,
--s.cancellation_date,
TO_CHAR(s.cancellation_date, 'DD-MON-YYYY') as cancellation_date,
s.is_rejected,
s.rejected_reason,
--s.rejected_date,
TO_CHAR(s.rejected_date, 'DD-MON-YYYY') as rejected_date,
sp.is_deleted,
s.is_read,
--s.created_date,
TO_CHAR(s.created_date, 'DD-MON-YYYY') as created_date,
s.created_by,
u.first_name as created_first_name,
u.last_name as created_last_name,
u.email as created_by_email,
--s.modified_date,
TO_CHAR(s.modified_date, 'DD-MON-YYYY') as modified_date,
s.modified_by,
u1.first_name as modified_by_first_name,
u1.last_name as modified_by_last_name,
u1.email as modified_by_email,
sp.mpg,
sp.glm,
sp.fabric_gsm,
sp.fabric_width,
sp.epi,
sp.ppi,
sp.gpg,
sp.gauge,
sp.yarn_count,
sp.diameter,
sp.stitch_length,
sp.course_length,
sp.process_loss_garmenter,
sp.process_loss_ffm,
sp.process_loss_gfm,
sp.process_loss_spinner,
sp.process_loss_flatknitting,
sp.shipment_product_id,
sp.shipment_product_lot_no,

CASE
        WHEN sp.product_qty_received is NULL THEN '0'
        when sp.product_uom = 'kg' then (sp.product_qty_received / 1000)
        ELSE sp.product_qty_received
    END AS product_qty_received,
    
    CASE 
      
	when sp.product_uom = 'kg' and pt.product_type_name = 'Fiber Product' then (sp.product_qty_received)/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Pulp Product' then (sp.product_qty_received * (100 / 100))/1000
	when sp.product_uom = 'ADMT' and pt.product_type_name = 'Pulp Product' then sp.product_qty_received
    when sp.product_uom = 'admt' and pt.product_type_name = 'Pulp Product' then sp.product_qty_received
    
    when sp.product_uom = 'kg' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then (sp.product_qty_received * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then (sp.product_qty_received * (100 / 100))/1000
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then sp.product_qty_received
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then sp.product_qty_received
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage is NULL then sp.product_qty_received
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Finished Fabric' AND sp.blend_percentage = 0 then sp.product_qty_received
    
    when sp.product_uom = 'kg' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then (sp.product_qty_received * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then (sp.product_qty_received * (100 / 100))/1000
	when sp.product_uom = 'Meter' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then sp.product_qty_received
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage = 0 then sp.product_qty_received
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage is NULL then sp.product_qty_received
    when sp.product_uom = 'Pieces' and pt.product_type_name = 'Greige Fabric' AND sp.blend_percentage = 0 then sp.product_qty_received
    
	when sp.product_uom = 'kg' and pt.product_type_name = 'Yarn' AND sp.blend_percentage is NULL then (sp.product_qty_received * (100 / 100))/1000
    when sp.product_uom = 'kg' and pt.product_type_name = 'Yarn' AND sp.blend_percentage is NULL then (sp.product_qty_received * (100 / 100))/1000
    when sp.product_uom = 'Meter' and pt.product_type_name = 'Yarn' AND sp.blend_percentage = 0 then sp.product_qty_received 
	when sp.product_uom = 'Meter' and pt.product_type_name = 'Yarn' AND sp.blend_percentage is null then sp.product_qty_received
	
   
    when sp.product_uom = 'Metric Ton' then (sp.product_qty_received * (sp.blend_percentage / 100))
    when sp.product_uom = 'kg' then (sp.product_qty_received * (sp.blend_percentage / 100))/1000
	when sp.product_uom = 'admt' then sp.product_qty_received * (sp.blend_percentage / 100)
	when sp.product_uom = 'Meter' then sp.product_qty_received * (sp.blend_percentage / 100)
    when sp.product_uom = 'Pieces' then sp.product_qty_received
    when sp.product_uom = 'pcs' then sp.product_qty_received
	ELSE sp.product_qty_received
    END AS Birla_product_Qty_Received,
    
    CASE
        when pt.product_type_name = 'Garment' AND sp.blend_percentage is NULL THEN 
        (select p.product_name from shipment_product as sp JOIN shipment_product_lots as spl ON spl.shipment_product_id = sp.shipment_product_id
 JOIN product as p ON spl.consume_product_id = p.product_id
where sp.shipment_id = s.shipment_id and sp.is_deleted = 0 limit 1)
        
        ELSE 'NA'
    END AS Garment_consume_product_name,
    
    CASE
        when s.is_linked = '1' THEN
        (select order_number from orders where order_id = op.order_id limit 1)
        
        ELSE 'NA'
    END AS linked_buyer_po_no
    


FROM shipment as s
INNER JOIN vw_shipment_product_data st ON st.shipment_id = s.shipment_id and s.is_shipped = 1 and s.is_cancelled=0
INNER JOIN shipment_product sp on sp.shipment_id = st.shipment_id AND sp.product_id = st.product_id AND sp.is_deleted = 0
LEFT JOIN product as pr ON sp.product_id = pr.product_id and sp.is_deleted = 0
LEFT JOIN users as u ON s.created_by = u.user_id
LEFT JOIN users as u1 ON s.modified_by = u1.user_id 
LEFT JOIN users as u2 ON u2.company_key_id = s.seller_company_key_id AND u2.user_id = 
        (
           SELECT MAX(user_id) 
           FROM users u2 
           WHERE u2.company_key_id = s.seller_company_key_id
        )
LEFT JOIN users as u3 ON u3.company_key_id = s.buyer_company_key_id AND
u3.user_id = 
        (
           SELECT MAX(user_id) 
           FROM users u3 
           WHERE u3.company_key_id = s.buyer_company_key_id
        )
LEFT JOIN company_type_map as c1 ON c1.company_key_id = s.seller_company_key_id
LEFT JOIN company as com ON c1.company_id =com.company_id
LEFT JOIN company_type as ct1 ON ct1.company_type_id = c1.company_type_id
LEFT JOIN company_type_map as c2 ON c2.company_key_id = s.buyer_company_key_id
LEFT JOIN company_type as ct2 ON ct2.company_type_id = c2.company_type_id
LEFT JOIN company as com2 ON c2.company_id =com2.company_id
LEFT JOIN product as p ON sp.product_id = p.product_id
LEFT JOIN product_type as pt ON pt.product_type_id = p.product_type_id
LEFT JOIN order_shipments as os ON s.shipment_id = os.shipment_id AND os.is_deleted = 0
LEFT JOIN order_product as op ON os.order_id = op.order_id 

where  op.is_deleted = 0 AND  
s.is_shipped =1 AND s.is_cancelled =0 AND s.is_rejected =0 ;
-- AND pt.product_type_name = 'Yarn'
 -- AND s.created_date >= '2021-04-01 00:00:01' and s.created_date <= '2022-03-31 23:59:59'
--  AND  s.created_date <= '2023-06-30 23:59:59';

-- group by sp.shipment_id;

 
-- DROP TEMPORARY TABLE IF EXISTS stocktemp2;
TRUNCATE TABLE stocktemp2;

WITH RankedShipments AS (
    SELECT 
        s.shipment_id,
        (SELECT invoice_number FROM shipment WHERE shipment_id = sl.shipment_id LIMIT 1) AS Supplier_invoice_number,
        (SELECT company_name FROM company WHERE company_id = sl.supplier_company_key_id LIMIT 1) AS Supplier_company_name,
        CASE 
            WHEN sl.product_uom = 'kg' AND (SELECT COUNT(*) FROM shipment_product WHERE shipment_id = sp.shipment_id AND is_deleted = 0) > 1 THEN
                (SELECT SUM(spl.consume_product_qty)::numeric / 1000.00 FROM shipment_product_lots WHERE shipment_product_lots.shipment_product_id = sp.shipment_product_id LIMIT 1)
            WHEN sl.product_uom = 'Kg' AND (SELECT COUNT(*) FROM shipment_product WHERE shipment_id = sp.shipment_id AND is_deleted = 0) > 1 THEN
                (SELECT SUM(spl.consume_product_qty::numeric) / 1000 FROM shipment_product_lots WHERE shipment_product_lots.shipment_product_id = sp.shipment_product_id LIMIT 1)
            WHEN spl.consume_product_qty IS NULL THEN '0'
            WHEN sl.product_uom IN ('kg', 'Kg') THEN SUM(spl.consume_product_qty::numeric) / 1000
            ELSE SUM(spl.consume_product_qty)
        END AS consume_product_qty,
        CASE 
            WHEN sl.product_uom = 'kg' THEN 'Metric Ton'
            WHEN sl.product_uom IN ('Pc', 'pcs') THEN 'Pieces'
            ELSE sl.product_uom 
        END AS stock_product_uom,
        p.product_name AS consumed_product_name,
        sl.blend_percentage AS consumed_product_blend,
        p.birla_fibre_name AS consumed_birla_fibre_name,
        p.product_classification AS consumed_product_classification,
        p.count_value AS consumed_count_value,
        ptc.product_type_name AS consumed_product_type,
        ROW_NUMBER() OVER (PARTITION BY s.shipment_id ORDER BY s.shipment_id DESC) AS rn
    FROM shipment s
    LEFT JOIN shipment_product sp ON sp.shipment_id = s.shipment_id AND sp.is_deleted = 0
    LEFT JOIN shipment_product_lots spl ON sp.shipment_product_id = spl.shipment_product_id AND spl.is_deleted = 0
    LEFT JOIN stock_lots sl ON spl.consume_stock_lot_id = sl.stock_lot_id AND spl.is_deleted = 0
    LEFT JOIN product p ON p.product_id = sl.product_id
    LEFT JOIN product_type ptc ON ptc.product_type_id = p.product_type_id
  --  WHERE sp.is_deleted = 0 AND spl.is_deleted = 0 AND s.is_deleted = 0
    GROUP BY s.shipment_id, sl.shipment_id, sp.shipment_id, sl.supplier_company_key_id, sl.product_uom, sp.shipment_product_id, spl.consume_product_qty, p.product_name, p.birla_fibre_name, p.product_classification, p.count_value, sl.blend_percentage, ptc.product_type_name
)
INSERT INTO stocktemp2 (
    shipment_id, Supplier_invoice_number, Supplier_company_name, consume_product_qty, stock_product_uom, consumed_product_name, consumed_product_blend, consumed_birla_fibre_name, consumed_product_classification, consumed_count_value, consumed_product_type
)
SELECT 
    shipment_id, Supplier_invoice_number, Supplier_company_name, consume_product_qty, stock_product_uom, consumed_product_name, consumed_product_blend, consumed_birla_fibre_name, consumed_product_classification, consumed_count_value, consumed_product_type
FROM RankedShipments
ORDER BY shipment_id DESC;
   select distinct trc_rep.*,  
   
   st1.Supplier_invoice_number,st1.Supplier_company_name,
   CASE
   WHEN st1.consume_product_qty is NULL THEN '0.00'
       
        when (st1.stock_product_uom = 'Metric Ton' AND (select count(*) from shipment_product where shipment_id = trc_rep.shipment_id and is_deleted = 0) > 1)  THEN
        (select (SUM(consume_product_qty)  / 1000) as consume_product_qty  from shipment_product_lots where shipment_product_lots.shipment_product_id = trc_rep.shipment_product_id and shipment_product_lots.is_deleted = 0 limit 1)
      when (st1.stock_product_uom = 'Meter' AND (select count(*) from shipment_product where shipment_product.shipment_id = trc_rep.shipment_id and is_deleted = 0) > 1)  THEN
       (select  consume_product_qty from shipment_product_lots where shipment_product_lots.shipment_product_id = trc_rep.shipment_product_id limit 1)
        
	 ELSE st1.consume_product_qty
    END AS consume_product_qty,
    st1.stock_product_uom,st1.consumed_product_name,st1.consumed_product_blend,st1.consumed_birla_fibre_name,st1.consumed_product_classification,st1.consumed_count_value, st1.consumed_product_type
    from trc_rep  JOIN stocktemp2 as st1 ON st1.shipment_id = trc_rep.shipment_id where trc_rep.is_deleted = 0 order by trc_rep.shipment_id ASC;
`,
        {

            type: QueryTypes.SELECT
        })

    return res

}

const getAdminUserData = async () => {
    const res = await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY c.company_id ASC) AS  s_no , vc.company_name, 
         rm.rm_name, rm.rm_email, rm.rm_isd, rm.rm_phone_number, rm.rm_notify_mail,u.isd_code, u.additional_isd_code,c.company_gst, c.is_dummy_company, u.additional_phone, 
        -- Adding Transaction and Tracer Email Notifications values to the user data sheet - Date 25.11.25
         CASE 
            WHEN u.txn_notification = 0 THEN 'ON'
            WHEN u.txn_notification = 1 THEN 'OFF'
            
            END as txn_notification,

        CASE 
            WHEN u.trf_notification = 0 THEN 'ON'
            WHEN u.trf_notification = 1 THEN 'OFF'
            
            END as trf_notification,

        -- If the company is an Integrated Player mention what combination of Integrated player it is.
CASE 
        WHEN vc.company_type_id = 9 THEN 
            CONCAT(
                'IP (',
                (
                    SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                    FROM (
                        SELECT DISTINCT
                            CASE 
                                WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                ELSE cr.company_role_shortname
                            END AS label,
                            CASE 
                                WHEN cr.company_role_shortname = 'SPG' THEN 1
                                WHEN cr.company_role_shortname = 'GFM' THEN 2
                                WHEN cr.company_role_shortname = 'FFM' THEN 3
                                WHEN cr.company_role_shortname = 'Garment' THEN 4
                                ELSE 5
                            END AS sort_order
                        FROM company_roles_mapping crm
                        JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                        WHERE crm.company_key_id = c.company_id
                    ) AS mapped
                ),
                ')'
            )
        ELSE vc.company_type_name
    END AS company_type_name, 
COALESCE(NULLIF(TRIM(CONCAT(u.first_name, ' ', u.last_name)), ''), '') AS name, u.email,u.is_dummy, u.phone_number, TO_CHAR(u.created_date, 'DD-MON-YYYY') as user_created_date, c.company_address,c.country , c.state, c.city,c.zip, TO_CHAR(c.created_date, 'DD-MON-YYYY') as company_created_date,
(CASE 

                    WHEN (c.is_active = 0 ) THEN 'Rejected'
                    WHEN (c.is_active = 1 ) THEN 'Active'
                    WHEN (c.is_active = 2 ) THEN 'Pending'
                END) AS company_status,
(CASE 

                    WHEN (u.is_active = 0 ) THEN 'In-Active'
                    WHEN (u.is_active = 1 ) THEN 'Active'
                END) AS user_status,
u.user_type as user_role, 
(CASE 

                    WHEN (u.last_login IS null ) THEN COALESCE(TO_CHAR(u.login_time::timestamp, 'DD-MON-YYYY HH24:MI:SS'),'')
                    ELSE COALESCE(TO_CHAR(u.last_login::timestamp, 'DD-MON-YYYY HH24:MI:SS'), '')
                END) AS last_login,

-- Adding a key for parent/child classification. The comany for which the parent_company_id exists will be treated as Parent company, others as Child company.
(CASE 
    WHEN c.parent_company_id IS NOT NULL AND c.parent_company_id != 0 THEN 'Child'
    ELSE 'Parent' 
END) as parent_child_classification,

-- Adding case for rm_status
(CASE 
                    WHEN (rm.is_active = 0 ) THEN 'In-Active'
                    WHEN (rm.is_active = 1 ) THEN 'Active'
                END) AS rm_status,

-- Adding case for rm_prefix
(CASE 
                    WHEN (rm.rm_prefix = '1' ) THEN 'Ms'
                    WHEN (rm.rm_prefix = '2' ) THEN 'Mr'
 					WHEN (rm.rm_prefix = '3' ) THEN 'Mrs'
                END) AS rm_prefix,

-- Adding a key to fetch the name of the parent company, for the cases where the parent company exists, and null for others.
(CASE 
    WHEN c.parent_company_id IS NOT NULL AND c.parent_company_id != 0 THEN (SELECT company_name from company where company_id = c.parent_company_id)
    ELSE null 
END) as parent_company_name

--Modified the below join, to show the details for all companies, irrespective of user's presence for that company.
--FROM vw_companies vc , company c , users u
FROM vw_companies vc
JOIN company c ON vc.company_id = c.company_id
LEFT JOIN users u ON vc.company_key_id = u.company_key_id AND u.is_deleted = 0
LEFT JOIN company_rm_mapping ON company_rm_mapping.company_id = c.company_id AND company_rm_mapping.is_deleted = 0
LEFT JOIN rm_users rm ON rm.rm_id = company_rm_mapping.rm_id
and u.is_deleted = 0 and c.is_deleted=0 order by c.company_id ASC`, {
        type: QueryTypes.SELECT
    })

    return res
}


const getAdminProductData = async () => {
    const res = await sequelize.query(`SELECT
    ROW_NUMBER() OVER (ORDER BY product_name) AS  s_no,
    product_name,
    product_description,
    product_type_name,
    product_qty,
    product_uom,
	birla_fibre_name,
	count_value,
	product_classification
FROM (
    SELECT 
        p.product_name,
        p.product_description,
        pt.product_type_name,
	p.birla_fibre_name,
	p.count_value,
	p.product_classification,
        SUM(
            CASE 
                WHEN trim(LOWER(sp.product_uom)) = 'kg' THEN (sp.product_qty / 1000)
			
                ELSE sp.product_qty
            END 
        ) AS product_qty,
        (CASE 
            WHEN trim(LOWER(sp.product_uom)) = 'kg' THEN 'metric ton'
           
            ELSE LOWER(sp.product_uom) 
        END) AS product_uom
    FROM product p     
    INNER JOIN product_type pt ON p.product_type_id = pt.product_type_id
    LEFT OUTER JOIN shipment_product sp ON sp.product_id = p.product_id AND sp.is_deleted = 0
    LEFT JOIN shipment s ON s.shipment_id = sp.shipment_id
    LEFT JOIN users u1 ON u1.company_key_id = s.seller_company_key_id
    LEFT JOIN users u2 ON u2.company_key_id = s.buyer_company_key_id
    WHERE p.is_deleted = 0 and sp.is_deleted = 0 and s.is_deleted = 0
    AND u1.user_id NOT IN (
        2,3,4,5,6,7,8,9,10,24,43,59,61,62,63,64,65,66,67,86,92,99,100,123,164,165,168,169,176,177,178,179,180,
        181,182,183,184,185,186,187,188,211,212,225,227,228,229,230,231,234,235,236,237,239,246,247,249,250,258,
        274,276,280,281,282,283,286,298,303,304,305,306,317,318,319,320,321,322,323,324,325,326,337,338,339,340,
        356,381,387,388,389,390,391,393,399,421,422,423,424,425,426,427,433,435,436,437,452,456,462,567,571,581,
        582,729,730,736,741
    )
    AND u2.user_id NOT IN (
        2,3,4,5,6,7,8,9,10,24,43,59,61,62,63,64,65,66,67,86,92,99,100,123,164,165,168,169,176,177,178,179,180,
        181,182,183,184,185,186,187,188,211,212,225,227,228,229,230,231,234,235,236,237,239,246,247,249,250,258,
        274,276,280,281,282,283,286,298,303,304,305,306,317,318,319,320,321,322,323,324,325,326,337,338,339,340,
        356,381,387,388,389,390,391,393,399,421,422,423,424,425,426,427,433,435,436,437,452,456,462,567,571,581,
        582,729,730,736,741
    )
    GROUP BY (CASE 
            WHEN trim(LOWER(sp.product_uom)) = 'kg' THEN 'metric ton'
           
            ELSE LOWER(sp.product_uom) 
        END) , p.product_name,  pt.product_type_name,p.product_description,p.birla_fibre_name,
	p.count_value,
	p.product_classification
) AS shippedproduct_temp
GROUP BY product_uom,product_name,  product_type_name,product_description,product_qty,birla_fibre_name,
	count_value,
	product_classification
HAVING product_name <> ''
ORDER BY s_no,product_qty DESC`, {
        type: QueryTypes.SELECT
    })

    return res
}

//Converted Product Qty and Product UOM KG to Metric Ton - 20-06-25
const getAllStockProductData = async () => {
    const res = await sequelize.query(`SELECT  
            s.Invoice_number,
            p.product_name,
            p.birla_fibre_name,
            p.product_classification,
            p.count_value,
            vwc.company_name,           
            pt.product_type_name,
           -- (sl.product_qty - sl.product_consume_qty) as product_qty,
          --  sl.product_uom,
            CASE       
                when sl.product_uom = 'kg' then (sl.product_qty - sl.product_consume_qty)/1000   
                ELSE sl.product_qty
                END AS product_qty,

            CASE       
                when sl.product_uom = 'kg' then 'Metric Ton'    
                ELSE sl.product_uom
                END AS product_uom,

            sl.lot_number,
            sl.blend_percentage,
            
            -- Fetching company roles breakdown to get the associated roles when the company type is Integrated Player 

            CASE 
                WHEN vwc.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = sl.company_key_id
                            ) AS mapped
                        ),
                        ')'
                    )
                ELSE vwc.company_type_name
            END AS company_roles,
			  CASE 
                WHEN vwc.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(mapped.label, ', ' ORDER BY mapped.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = sl.supplier_company_key_id
                            ) AS mapped
                        ),
                        ')'
                    )
                ELSE vwc.company_type_name
            END AS supplier_company_roles,
			vwc2.company_name as supplier_Name,
			sl.product_qty as invoice_qty,
        sl.product_consume_qty,
		(sl.product_qty - sl.product_consume_qty) as balance_product_qty,
		TO_CHAR(s.invoice_date, 'DD-MM-YYYY') as invoice_date,
		TO_CHAR(s.received_date, 'DD-MM-YYYY') as shipment_received_date,
		o.order_number as buyers_PO_Number
            
        FROM stock_lots sl
        INNER JOIN product p ON p.product_id = sl.product_id
        INNER JOIN product_type pt ON p.product_type_id = pt.product_type_id
        INNER JOIN vw_companies vwc ON vwc.company_key_id = sl.company_key_id
		INNER JOIN vw_companies vwc2 ON vwc2.company_key_id = sl.supplier_company_key_id
        INNER JOIN shipment s ON s.shipment_id = sl.shipment_id
		INNER JOIN order_shipments os ON os.shipment_id = s.shipment_id and os.is_deleted = 0
	    INNER JOIN orders o ON o.order_id = os.order_id
    
        WHERE  (sl.product_qty - sl.product_consume_qty) >0     
            AND sl.is_deleted=0
           
        ORDER BY product_name`, {
        type: QueryTypes.SELECT
    })

    return res
}

//Converted Product Qty Recevied and Product UOM KG to Metric Ton - 20-06-25
const getOrderShipmentData = async () => {
    const res = await sequelize.query(`SELECT 	orders.order_number, 
			
            
            vwc.company_name as buyer_company_name,
           -- orders.order_date, 
           TO_CHAR(orders.order_date, 'DD-MON-YYYY') as order_date, TO_CHAR(orders.order_expected_date::DATE, 'DD-MON-YYYY') as order_expected_date,
           -- orders.order_expected_date, 
            orders.order_description,
            (CASE 
				WHEN order_status = 'Fulfilled' THEN 'Completed'
                When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Declined'
                    When orders.order_description = 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by = orders.modified_by THEN 'Cancelled'
                    WHEN orders.order_description != 'AUTO-GENERATED Order by system' AND orders.order_status = 'Cancelled' and orders.created_by != orders.modified_by THEN 'Declined'
			
				when s.asset_id = orders.asset_id AND s.is_shipped=1 AND s.is_deleted=0 AND s.is_cancelled=0 AND s.is_rejected=0  THEN 'In Progress'
				ELSE 'Not Linked'
			 END) AS order_status,
            vwc1.company_name as supplier_company_name,
            s.Invoice_number,
            p.product_name,
            p.birla_fibre_name,
            p.product_classification,
            p.count_value,
           -- sp.product_qty_received,
           -- sp.product_uom,
                  
            CASE       
                when sp.product_uom = 'kg' and sp.product_qty_received > 0  then (sp.product_qty_received)/1000   
                ELSE sp.product_qty_received
                END AS product_qty_received,
            CASE       
                when sp.product_uom = 'kg' then 'Metric Ton'   
                ELSE sp.product_uom
                  END AS product_uom,
            sp.product_description,

             -- Fetching supplier company roles breakdown to get the associated roles when the supplier company type is Integrated Player 

            CASE 
                WHEN vwc1.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(role_map.label, ', ' ORDER BY role_map.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = vwc1.company_key_id
                            ) AS role_map
                        ),
                        ')'
                    )
                ELSE vwc1.company_type_name
            END AS supplier_company_roles,

             -- Fetching buyer company roles breakdown to get the associated roles when the buyer company type is Integrated Player 
            
            CASE 
                WHEN vwc.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(role_map.label, ', ' ORDER BY role_map.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = vwc.company_key_id
                            ) AS role_map
                        ),
                        ')'
                    )
                ELSE vwc.company_type_name
            END AS buyer_company_roles
            
	FROM orders
    
    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
    LEFT OUTER JOIN order_shipments os ON orders.order_id = os.order_id
    INNER JOIN shipment s ON s.shipment_id = os.shipment_id 
    INNER JOIN shipment_product sp ON sp.shipment_id = s.shipment_id
    INNER JOIN product p ON p.product_id = sp.product_id
    
	WHERE 
		orders.is_deleted = 0 and s.is_rejected=0 and s.is_deleted=0 
			
		Order by orders.created_date DESC`, {
        type: QueryTypes.SELECT
    })

    return res
}

// DAO to get the order data in the Admin Reports
//Converted Product Qty and Product UOM KG to Metric Ton - 20-06-25
const getOrderData = async () => {
    const res = await sequelize.query(`SELECT orders.order_number,  
            vwc.company_name as buyer_company_name,
           TO_CHAR(orders.order_date::DATE, 'DD-MON-YYYY') as order_date, 
           TO_CHAR(orders.order_expected_date::DATE, 'DD-MON-YYYY') as order_expected_date,
           orders.order_description,
           orders.order_status,
            vwc1.company_name as supplier_company_name,
            p.product_name,
           -- op.product_qty as product_order_qty,
           -- op.product_uom,
            CASE       
	    when op.product_uom = 'kg' and op.product_qty > 0 then (op.product_qty)/1000   
	    ELSE op.product_qty
        END AS product_order_qty,

        CASE       
	    when op.product_uom = 'kg' then 'Metric Ton'   
	    ELSE op.product_uom
        END AS product_uom,
            op.product_description,
            TO_CHAR(orders.created_date, 'DD-MON-YYYY') as created_date,
		   TO_CHAR(orders.modified_date, 'DD-MON-YYYY') as modified_date,
        
             -- Fetching supplier company roles breakdown to get the associated roles when the supplier company type is Integrated Player 

            CASE 
                WHEN vwc1.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(role_data.label, ', ' ORDER BY role_data.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = vwc1.company_key_id
                            ) AS role_data
                        ),
                        ')'
                    )
                ELSE vwc1.company_type_name
            END AS supplier_company_roles,

             -- Fetching buyer company roles breakdown to get the associated roles when the buyer company type is Integrated Player 
            
            CASE 
                WHEN vwc.company_type_id = 9 THEN 
                    CONCAT(
                        'IP (',
                        (
                            SELECT STRING_AGG(role_data.label, ', ' ORDER BY role_data.sort_order)
                            FROM (
                                SELECT DISTINCT
                                    CASE 
                                        WHEN cr.company_role_shortname = 'Garment' THEN 'GM'
                                        WHEN cr.company_role_shortname = 'SPG' THEN 'Spn'
                                        WHEN cr.company_role_shortname = 'FFM' THEN 'FFM'
                                        WHEN cr.company_role_shortname = 'GFM' THEN 'GFM'
                                        ELSE cr.company_role_shortname
                                    END AS label,
                                    CASE 
                                        WHEN cr.company_role_shortname = 'SPG' THEN 1
                                        WHEN cr.company_role_shortname = 'GFM' THEN 2
                                        WHEN cr.company_role_shortname = 'FFM' THEN 3
                                        WHEN cr.company_role_shortname = 'Garment' THEN 4
                                        ELSE 5
                                    END AS sort_order
                                FROM company_roles_mapping crm
                                JOIN company_roles cr ON cr.company_role_id = crm.company_role_id
                                WHERE crm.company_key_id = vwc.company_key_id
                            ) AS role_data
                        ),
                        ')'
                    )
                ELSE vwc.company_type_name
            END AS buyer_company_roles
            
	FROM orders 
    
    INNER JOIN vw_companies vwc ON vwc.company_key_id = orders.order_company_key_id
    INNER JOIN vw_companies vwc1 ON vwc1.company_key_id = orders.supplier_company_key_id
    INNER JOIN order_product op ON op.order_id = orders.order_id
    INNER JOIN product p ON p.product_id = op.product_id
    
    
	WHERE 
			orders.is_deleted = 0 and orders.is_order_placed = 1 and op.is_deleted=0 
		Order by orders.created_date DESC`, {
        type: QueryTypes.SELECT
    })

    return res
}
const getProductMasterData = async () => {
    return await sequelize.query(`SELECT ROW_NUMBER() OVER (ORDER BY product_id) AS  s_no,
        p.product_id, p.product_name, p.product_description,pt.product_type_id,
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
                                            p.blend_percentage,
                                            p.is_deleted,
											(CASE
                                            when p.is_deleted=0 then 'Active'
                                            when p.is_deleted =1 then 'Inactive'
											 END)
                                            as status
                                            FROM product p
                                            INNER JOIN product_type pt ON pt.product_type_id = p.product_type_id
                                            INNER JOIN product_access_map pam ON pam.product_type_id = pt.product_type_id
                                            INNER JOIN company_type ct ON ct.company_type_id = pam.company_type_id            
                                            WHERE  pam.map_type = 'SHP' AND ct.company_type_name <> 'Trader'
                                            
                                            GROUP BY p.product_id, p.product_name, p.product_description,pt.product_type_name,pt.product_type_id
                                            ORDER BY p.product_id asc;`, {
        type: QueryTypes.SELECT,
    })
}

export default {
    getAdminReport,
    getAdminUserData,
    getAdminProductData,
    getAllStockProductData,
    getOrderShipmentData,
    getOrderData,
    getProductMasterData
}