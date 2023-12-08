import Joi from 'joi'
// to validate incoming orders
const validateOrderincoming = Joi.object().keys({
  companykey_id: Joi.number().required(),
  from_date: Joi.number(),
  to_date: Joi.number(),
  search_text: Joi.string().default(''),
  db_param_text: Joi.string().default(''),
  page_size: Joi.number().required(),
  page_number: Joi.number().required(),
  
});
// to validate view order
const validateViewOrder = Joi.object().keys({
  orderid: Joi.number().required()
});
// to validate if any new order
const validategetnewOrder = Joi.object().keys({
  company_keyid: Joi.number().required()
});

export {validateOrderincoming , validateViewOrder , validategetnewOrder}