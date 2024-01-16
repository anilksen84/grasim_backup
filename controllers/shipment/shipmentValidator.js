import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { exceptions } from 'winston';

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyer_company_keyid: myJoi.number().required(),
});

const downloadShipmentsValidator = Joi.object().keys({
    id: Joi.number().required(),
    search_text: Joi.string().allow("").required(),
    shipment_status: Joi.string().allow("").required()
});

const getShipmentsValidator = Joi.object().keys({
    id: Joi.number().required(),
    search_text: Joi.string().allow("").required(),
    page_size: Joi.number().required(),
    page_number: Joi.number().required(),
    search_text: Joi.string().required().allow("").default(""),
    from_date: Joi.date().format('YYYY-MM-DD HH:mm:ss').raw().allow(""),
    to_date: Joi.date().format('YYYY-MM-DD HH:mm:ss').raw().allow(""),
    shipment_status: Joi.string().allow("").required()
});


export default { getNewShipmentCount, downloadShipmentsValidator, getShipmentsValidator }