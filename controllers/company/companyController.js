import companyService from './companyService.js'
import httpStatus from 'http-status';
import companyValidator from './companyValidator.js';
import { fileURLToPath } from "url";
import { LoggerMessages } from '../../utils/Messages.js';
import { logger } from '../../config/logger.js';
import { COMPANIES } from '../../helpers/commonStrings.js';
import CompanyDTOMapper from '../../utils/dtoMapper/CompanyDTOMapper.js';
const filePath = fileURLToPath(import.meta.url);

const getCompaniesByTypeId = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompany`, { filepath: filePath })
    const result = await companyValidator.companyTypeIDvalidator.validateAsync({ companyTypeId: req.params.companyTypeId })
    const companies = await companyService.getCompaniesByCompanyTypeId(result);
    const data = companies.map((company) => new CompanyDTOMapper().map(company))
    res.status(httpStatus.OK).
        send(
            {
                success: true,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: data,
            }
        );
    logger.info(`${LoggerMessages.infoMessages.exited} getCompany`, { filepath: filePath })
}




const getCompanyById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyById`, { filepath: filePath })
    const action = req.query
    var result
    if (action.type == COMPANIES.PENDING_COMPANIES) {
        logger.info(`${LoggerMessages.infoMessages.entered} getPendingCompanies`, { filepath: filePath })
        result = await companyValidator.companyIDvalidator.validateAsync({ companyId: req.params.companyId })// WILL BE FETCHED FROM USER DETAILS OBJECT
        const company = await companyService.getPendingCompanies(result);
        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                    data: company
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getPendingCompanies`, { filepath: filePath })

    } else {
        // TODO : TO ADD OTHER GET BY ID ROUTES
        res.send({
            success: true,
            msg: "TBD"
        })
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyById`, { filepath: filePath })
}

const updateCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateCompany`, { filepath: filePath })
    const result = await companyValidator.updateCompanyValidator.validateAsync({ companyId: req.params.companyId, companyUrl: req.body.companyUrl, companyDesc: req.body.companyDesc, companyGst: req.body.companyGst, companyLogo: req.body.companyLogo, awards: req.body.awards, additionalIsdCode: req.body.additionalIsdCode, additionalPhone: req.body.additionalPhone, additionalEmail: req.body.additionalEmail, userId: req.user.userId });
    await companyService.updateCompany(result)
    res.send(
        {
            success: true,
            msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
            data: 1
        }
    )
    logger.info(`${LoggerMessages.infoMessages.exited} updateCompany`, { filepath: filePath })
}

const deleteCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteCompany`, { filepath: filePath })
    const result = await companyValidator.deleteCompanyValidator.validateAsync({ companyId: req.params.companyId, userId: req.user.userId })
    await companyService.deleteCompany(result);
    res.send(
        {
            success: true,
            msg: COMPANIES.DELETED_SUCCESS_MESSAGE,
            data: 1
        })
    logger.info(`${LoggerMessages.infoMessages.exited} deleteCompany`, { filepath: filePath })
}



export default {
    getCompaniesByTypeId,
    deleteCompany,
    updateCompany,
    getCompanyById
};