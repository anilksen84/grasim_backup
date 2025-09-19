import companyService from './companyService.js';
import rmService from '../rmUser/rmService.js';
import httpStatus from 'http-status';
import companyValidator from './companyValidator.js';
import { fileURLToPath } from "url";
import { LoggerMessages } from '../../utils/Messages.js';
import { logger } from '../../config/logger.js';
import { COMPANIES, EMAIL_SUBJECTS } from '../../helpers/commonStrings.js';
import CompanyDTOMapper from '../../utils/dtoMapper/CompanyDTOMapper.js';
import CertificateDTOMapper from '../../utils/dtoMapper/CertificateDTOMapper.js';
import bcrypt from 'bcryptjs'
import emailController from '../email/emailController.js';
import CompanyHistoryDTOMapper from '../../utils/dtoMapper/CompanyHistoryDTOMapper.js';
import UserDTOMapper from '../../utils/dtoMapper/UserDTOMapper.js';
const filePath = fileURLToPath(import.meta.url);

const getCompaniesByTypeId = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompaniesByTypeId`, { filepath: filePath })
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
    logger.info(`${LoggerMessages.infoMessages.exited} getCompaniesByTypeId`, { filepath: filePath })
}




const getCompanyById = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyById`, { filepath: filePath })
    const action = req.query
    var result
    if (action.type == COMPANIES.PENDING_COMPANIES) {
        logger.info(`${LoggerMessages.infoMessages.entered} getPendingCompanies`, { filepath: filePath })
        result = await companyValidator.companyIDvalidator.validateAsync({ companyId: req.params.companyId })// WILL BE FETCHED FROM USER DETAILS OBJECT

        // GETTING THE COMPANY DETAILS 
        var data = await companyService.getPendingCompanies(result);
        // GETTING ARRAY OF COMPANY ROLES IDs
        const companyRolesId = await companyService.getCompanyRolesIdArray(result)

        // RESPONSE VARIABLE
        let responseData = data.map((company) => new CompanyDTOMapper().map(company, companyRolesId))

        res.status(httpStatus.OK).
            send(
                {
                    success: true,
                    msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                    data: responseData
                }
            );
        logger.info(`${LoggerMessages.infoMessages.exited} getPendingCompanies`, { filepath: filePath })

    } else if (action.type == COMPANIES.CERTIFICATES) {
        logger.info(`${LoggerMessages.infoMessages.entered}getCompanyCertificates`, { filepath: filePath });
        let values = req.query;
        const companyId = req.params.companyId;
        let validatorResult = ''
        if (typeof values.certificateId !== 'undefined') {
            console.log('here')
            validatorResult =
                await companyValidator.validateForCertificateDataFetchWithId.validateAsync(
                    {
                        pageSize: values.pageSize,
                        pageNumber: values.pageNumber,
                        companyKeyId: companyId,
                        certificateId: values.certificateId

                    }
                );
        } else {
            validatorResult =
                await companyValidator.validateForCertificateDataFetch.validateAsync(
                    {
                        pageSize: values.pageSize,
                        pageNumber: values.pageNumber,
                        searchText: values.searchText,
                        companyKeyId: companyId

                    }
                );

        }
        const data = await companyService.getCertificateDataByCompanyKeyId(
            validatorResult
        );
        const responseData = data.map((certificate) => new CertificateDTOMapper().map(certificate))
        res.status(httpStatus.OK).send({
            error: 0,
            msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
            data: responseData
        });
        logger.info(`${LoggerMessages.infoMessages.entered}getCompanyCertificates`, { filepath: filePath });
    }
    else {
        logger.info(`${LoggerMessages.infoMessages.entered} getCompanyDetails`, { filepath: filePath })
        // Validate the request parameter
        const result = await companyValidator.getCompanyDetailValidator.validateAsync(req.params);

        // GETTING THE COMPANY DETAILS 
        const data = await companyService.getCompanyDetailService(result);
        // GETTING ARRAY OF COMPANY ROLES IDs
        const companyRolesId = await companyService.getCompanyRolesIdArray(result);

        let responseData = data.map((company) => new CompanyDTOMapper().map(company, companyRolesId))
        
        // Getting users of the current company, on behalf of company id.
        const userData = await companyService.getCompanyUsers(result);
       
        var userDTO = userData ? userData?.map((user) => new UserDTOMapper().map(user)) : null
       // console.log('userData',userDTO)

        //    Getting child company detials for the current company, on behalf of current company's id.
        const companyChildData = await companyService.getChildCompany(result);
       // console.log('companyChildData',companyChildData)
        
        var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null
        //console.log('companyChildData',childCompanyData)

        // Getting the list of child company's users, on behalf of child company data fetched in variable childCompanyData.
        const enriched = await Promise.all(
            childCompanyData.map(async (company, index) => {
              // Fetch user details from SQL query using company_key_id
              const users = await companyService.getCompanyUsers({ companyId: company.companyKeyId });
              var userList = users ? users?.map((user) => new UserDTOMapper().map(user)) : null
              // Attach user data to the company object
              return {
                ...company,
                userList: userList // assuming users is an array of user objects
              };
            })
          );
        //  console.log('companyChildData2',enriched)

    //    Adding user details and child company details along with its users into the response data object
        responseData[0]['userDetails'] = userDTO
        responseData[0]['childCompanyDetails'] = enriched

       // const final = responseData.concat(userDTO,childCompanyData)

        // Sending the response with the fetched data and appropriate status
        res.status(httpStatus.OK).send({
            error: 0,
            msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
            data: responseData
        });
        logger.info(`${LoggerMessages.infoMessages.exited} getCompanyDetails`, { filepath: filePath })
    }

    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyById`, { filepath: filePath })
}



// Controller to fetch company role IDs
const getCompanyRoleIds = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyRoleIds`, { filepath: filePath })
    const result = await companyValidator.getCompanyRoleIdsValidator.validateAsync(req.params);
    const data = await companyService.getCompanyRoleIdsService(result);
    const responseData = data.map((company) => new CompanyDTOMapper().map(company))
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: responseData
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyRoleIds`, { filepath: filePath })
}

// Controller to link parent company or update external company to normal
const patchCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} patchCompany`, { filepath: filePath })
    //Extracting action provided in the request body
    const action = req.body.action;
    switch (action) {
        // To import from the string array
        case COMPANIES.LINK_PARENT:   //Linking Parent Company
            var toValidate = { companyKeyId: req.params.companyId, parentCompanyId: req.body.parentCompanyId };
            const result = await companyValidator.linkParentCompanyValidator.validateAsync(toValidate);
            const data = await companyService.linkParentCompanyService(result);

            // Sending the response with the linked parent company data and appropriate status
            res.status(httpStatus.OK).
                send({
                    error: 0,
                    msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
                    data: data
                });
            break;

        // To import from the string array
        case COMPANIES.UPDATE_TO_NORMAL:  //Updating External Company To Normal
            var toValidate = { companyKeyId: req.params.companyId, userId: req.user.userId };
            const result1 = await companyValidator.updateExternalCompanyToNormalValidator.validateAsync(toValidate);
            const data1 = await companyService.updateExternalCompanyToNormalService(result1);

            // Sending the response with the updated external company data and appropriate status
            res.send({
                error: 0,
                msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
                data: data1
            });
            break;

        case COMPANIES.APPROVE:
            console.log("body", req.body)

            var toValidate = { companyId: req.params.companyId, status: req.body.status, rejectReason: req.body.rejectReason };
            const validationData = await companyValidator.approveCompany.validateAsync(toValidate);

            // GENERATING RANDOM PASSWORD 
            var pass = (Math.random() + 1).toString(36).substring(2);
            var salt = bcrypt.genSaltSync(10);
            var hash = bcrypt.hashSync(pass, salt);
            validationData.hash = hash
            const result2 = await companyService.approveCompany(validationData);
            console.log('request.body.status', req.body.status)
            if (req.body.status == 1) {
                // SENDING EMAIL AFTER USER APPROVED
                const emailData = {}

                // ADDING ALL THE RELEVANT INFORMATION LIKE THE FIRST NAME, EMAIL ETC. FOR THE TEMPLATE
                emailData.subject = EMAIL_SUBJECTS.USER_APPROVED
                emailData.email = result2.email
                emailData.firstName = result2.first_name
                emailData.password = pass
                emailData.companyName = result2?.company_name || '-'
                emailData.companyTypeName = result2?.company_type_name || '-'
                emailData.fullName = `${result2?.first_name || ''} ${result2?.last_name || ''}`.trim();
                // Added isTrader key to check for the company type as Trader
                emailData.isTrader = result2?.company_type_name == 'Trader' ? true : false
                // Added isManufacturer key to check for the company type as any of the following: Spinner, GFM, FFM, GM, IP
                emailData.isManufacturer = (result2?.company_type_name == 'Integrated Player' || result2?.company_type_name == 'Spinner' || result2?.company_type_name == 'Greige Fabric Manufacturer' || result2?.company_type_name == 'Finish Fabric Manufacturer' || result2?.company_type_name == 'Garment Manufacturer') ? true : false
                // Added isTraderOrManufacturer key to check whether it is (Trader or Manufacturer) or not.
                emailData.isTraderOrManufacturer = (emailData.isTrader || emailData.isManufacturer) ? true : false;
                // console.log("emailData ", emailData)
                // ADDING THE KEY FOR TEMPLATE RENDERING
                emailData.user_approve = true
                // {
                //     user_id: 2646,
                //     email: 'nairajith1507@gmaail.com',
                //     first_name: 'Ajith',
                //     last_name: 'Nair',
                //     notify_users_email: null,
                //     company_name: 'ASDFGHKn',
                //     password: '123456'
                // }

                // data.companyData = {};
                // data.companyData.recv_email = email_db;
                // data.email = email_db;
                // // data.password= pass;
                // data.password = pass;
                // data.user_approve = true;
                // data.first_name = first_name_db;

                res.status(httpStatus.OK).send({
                    error: 0,
                    msg: COMPANIES.APRROVE_SUCCESS_MESSAGE,
                    data: result2,
                    result: true,
                });
                emailController.sendEmail(emailData)
            } else {
                // console.log("REQUEST BODY ", req.body.rejectReason)
                const emailData = {};
                emailData.email = result2.email;
                emailData.firstName = result2.first_name;
                emailData.companyName = result2.company_name;
                emailData.rejectReason = req.body.rejectReason;
                emailData.subject = EMAIL_SUBJECTS.USER_REJECTED;
                emailData.companyTypeName = result2?.company_type_name || '-'
                emailData.fullName = `${result2?.first_name || ''} ${result2?.last_name || ''}`.trim();

                // ADDING THE KEY FOR TEMPLATE RENDERING
                emailData.RejectReason = true;
                // console.log("emailData for reject ", emailData)
                res.status(httpStatus.OK).send({
                    error: 0,
                    msg: COMPANIES.REJECT_SUCCESS_MESSAGE,
                    data: result2,
                    result: true,
                });

                emailController.sendEmail(emailData)
            }

            break;


    }
    logger.info(`${LoggerMessages.infoMessages.exited} patchCompany`, { filepath: filePath })
}

// Controller to get company listing based on VCP for admin
const getCompanyListingBasedOnVCPForAdmin = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyListingBasedOnVCPForAdmin`, { filepath: filePath })
    const result = await companyValidator.getCompanyListingBasedOnVCPForAdminValidator.validateAsync(req.query);
    const data = await companyService.getCompanyListingBasedOnVCPForAdminService(result);
    const responseData = data[1].map((company) => new CompanyDTOMapper().map(company))

    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: [data[0], responseData]
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyListingBasedOnVCPForAdmin`, { filepath: filePath })
}


// Controller to get VCP partner company types - MERGED IN THE GETCOMPANY CONTROLLER
// const getVcpPartnerCompanyTypes = async (req, res) => {
//     logger.info(`${LoggerMessages.infoMessages.entered} getVcpPartnerCompanyTypes`, { filepath: filePath })
//     // Validate the request parameter
//     const result = await companyValidator.getVcpPartnerCompanyTypesValidator.validateAsync({inCompanyKeyId : req.user.companyId});
//     const data = await companyService.getVcpPartnerCompanyTypesService(result);
//     const responseData = data.map((company) => new CompanyDTOMapper().map(company))

//     // Sending the response with the fetched data and appropriate status
//     res.status(httpStatus.OK).send({
//         error: 0,
//         msg: COMPANIES.SUCCESS_MESSAGE,
//         data: responseData
//     });
//     logger.info(`${LoggerMessages.infoMessages.exited} getVcpPartnerCompanyTypes`, { filepath: filePath })
// };

// Controller to get company history
const getCompanyHistory = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyHistory`, { filepath: filePath })
    const data = await companyService.getCompanyHistoryService();
    const responseData = data.map((company) => new CompanyHistoryDTOMapper().map(company))
    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: responseData
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyHistory`, { filepath: filePath })
}

// Controller to get company listing for brand
const getCompanyListingForBrand = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyListingForBrand`, { filepath: filePath })
    const result = await companyValidator.getCompanyListingForBrandValidator.validateAsync(req.query);
    const data = await companyService.getCompanyListingForBrandService(result);
    const responseData = data[1].map((company) => new CompanyDTOMapper().map(company))

    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: [data[0], responseData]
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyListingForBrand`, { filepath: filePath })
}

// Controller to get company by role
// added isDummy for check dummy company - 25-06-2025
const getCompanyByRole = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyByRole`, { filepath: filePath })
    const result = await companyValidator.getCompanyByRoleValidator.validateAsync({ ...req.params, isDummy: req.user.isDummy });
    const data = await companyService.getCompanyByRoleService(result);
    const responseData = data.map((company) => new CompanyDTOMapper().map(company))

    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: responseData
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyByRole`, { filepath: filePath })
}

const getCompanyByRoleDummy = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyByRoleDummy`, { filepath: filePath })
    // Adding isDummy key to the validator for excluding dummy users for real users login only - Changes made on: 02.05.25
    const result = await companyValidator.getCompanyByRoleValidator.validateAsync({ isDummy: req.user.isDummy, ...req.params });
    const data = await companyService.getCompanyByRoleDummyService(result);
    const responseData = data.map((company) => new CompanyDTOMapper().map(company))

    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: responseData
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyByRoleDummy`, { filepath: filePath })
}


// Controller to get company listing based on VCP
const getCompanyListingBasedOnVCP = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyListingBasedOnVCP`, { filepath: filePath })
    const result = await companyValidator.getCompanyListingBasedOnVCPForAdminValidator.validateAsync(req.query);
    const data = await companyService.getCompanyListingBasedOnVCPService(result);
    const responseData = data[1].map((company) => new CompanyDTOMapper().map(company))
    // Sending the response with the fetched data and appropriate status
    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.SUCCESS_MESSAGE,
            data: [data[0], responseData]
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyListingBasedOnVCP`, { filepath: filePath })
}

// // Controller to get buyer companies - MERGED IN THE GETCOMPANY CONTROLLER.
// const getBuyerCompanies = async (req, res) => {

//     logger.info(`${LoggerMessages.infoMessages.entered} getBuyerCompanies`, { filepath: filePath })
//     const result = await companyValidator.getCompanyDetailValidator.validateAsync(req.user.companyId);
//     const data = await companyService.getBuyerCompaniesService(result);
//     const responseData = data.map((company) => new CompanyDTOMapper().map(company))

//     // Sending the response with the fetched data and appropriate status
//     res.status(httpStatus.OK).
//         send({
//             error: 0,
//             msg: COMPANIES.SUCCESS_MESSAGE,
//             data: responseData
//         });
//         logger.info(`${LoggerMessages.infoMessages.exited} getBuyerCompanies`, { filepath: filePath })
// }

const updateCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateCompany`, { filepath: filePath })
    const result = await companyValidator.updateCompanyValidator.validateAsync({ companyId: req.params.companyId, companyUrl: req.body.url, companyDesc: req.body.description, companyGst: req.body.gst, companyLogo: req.body.companyLogo, awards: req.body.awards, additionalIsdCode: req.body.additionalIsdCode, additionalPhone: req.body.additionalPhone, additionalEmail: req.body.additionalEmail, userId: req.user.userId });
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

// CONTROLLER FOR BUYER COMPANIES, PARTNER ROLES
const getCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompany`, { filepath: filePath })
    //Extracting action provided in the request body
    const type = req.query.type; // type can be buyer-companies
    let data
    let validatedData
    let companies
    switch (type) {
        // imported from the string array
        case COMPANIES.BUYER_COMPANIES:   //Linking Parent Company
            validatedData = await companyValidator.getCompanyDetailValidator.validateAsync({ companyId: req.user.companyId });
            data = await companyService.getBuyerCompaniesService(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))

            // Sending the response with the fetched data and appropriate status
            res.status(httpStatus.OK).
                send({
                    error: 0,
                    msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                    data: companies
                });
            break;
        case COMPANIES.SUPPLIER_COMPANIES:   //Linking Parent Company
            validatedData = await companyValidator.getCompanyDetailValidator.validateAsync({ companyId: req.user.companyId });
            data = await companyService.getSupplierCompanies(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))

            // Sending the response with the fetched data and appropriate status
            res.status(httpStatus.OK).
                send({
                    error: 0,
                    msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                    data: companies
                });
            break;
        // imported from the string array
        case COMPANIES.PARTNER_ROLES:  //Updating External Company To Normal
            validatedData = await companyValidator.getVcpPartnerCompanyTypesValidator.validateAsync({ inCompanyKeyId: req.user.companyId });
            data = await companyService.getVcpPartnerCompanyTypesService(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))

            // Sending the response with the fetched data and appropriate status
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: companies
            });
            break;
        case COMPANIES.ACTIVE:
            validatedData =
                await companyValidator.validateForActiveCompaniesList.validateAsync(
                    {
                        searchText: req.query.searchText,
                        pageSize: req.query.pageSize,
                        pageNumber: req.query.pageNumber,
                        companyTypeName: req.query.companyTypeName,
                        country: req.query.country,
                    }
                );
            data = await companyService.getAllActiveCompanies(validatedData);
            const totalRecords = await companyService.getAllActiveCompaniesCount(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.SUCCESS_MESSAGE,
                data: companies,
                totalRecords: totalRecords
            });
            break;
        case COMPANIES.PENDING:
            validatedData =
                await companyValidator.validateForPendingCompaniesList.validateAsync(
                    {
                        searchText: req.query.searchText,
                        pageSize: req.query.pageSize,
                        pageNumber: req.query.pageNumber,
                        companyTypeName: req.query.companyTypeName,
                        country: req.query.country,
                        approvalStatus: req.query.approvalStatus,
                    }
                );
            data = await companyService.getAllPendingCompanies(validatedData);
            const dataCount = await companyService.getAllPendingCompaniesCount(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: companies,
                totalRecords: dataCount
            });
            break;
        case COMPANIES.BRANDS:
            data = await companyService.getAllBrandCompanies();
            companies = data.map((company) => new CompanyDTOMapper().map(company))
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: companies
            });
            break;

        case COMPANIES.PARTNER:
            validatedData =
                await companyValidator.getCompaniesListingBasedOnVcp.validateAsync(
                    {
                        searchText: req.query.searchText,
                        pageSize: req.query.pageSize,
                        pageNumber: req.query.pageNumber,
                        companyTypeName: req.query.companyTypeName,
                        country: req.query.country,
                        companyId: req.user.companyId,
                        companyTypeId: req.user.companyTypeId,
                        userId: req.user.userId,
                        isDummy: req.user.isDummy // Passing isDummy key for excluding dummy users for real users login only - Changes made on: 02.05.25
                    }
                );
            data = await companyService.getCompaniesListingBasedOnVcp(validatedData);
            const totalCount = await companyService.getCompaniesListingBasedOnVcpCount(validatedData);
            companies = data.map((company) => new CompanyDTOMapper().map(company))
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: companies,
                totalRecords: totalCount
            });
            break;

        default:
            data = await companyService.getAllCompanyNamesIds();
            companies = data.map((company) => new CompanyDTOMapper().map(company))
            res.status(httpStatus.OK).send({
                error: 0,
                msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
                data: companies
            });
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getCompany`, { filepath: filePath })
}

// CONTROLLER for /companies:id/documents and realted Route
const getForestDocumentsByID = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getForestDocumentsByID`, { filepath: filePath });
    // variable decleration
    var data = "";
    var validatorResult = "";
    let values = { companyKeyId: req.user.companyId };
    validatorResult =
        await companyValidator.validateForForestDocument.validateAsync(values);
    data = await companyService.getForestDoecumentsByCompanyKeyId(
        validatorResult
    );
    if (data.length > 0) {
        res.send({
            error: 0,
            message: COMPANIES.FETCHED_SUCCESS_MESSAGE,
            data: data,
            totalRecords: data.length,
        });
    } else {
        res.send({
            error: 0,
            message: COMPANIES.FETCHED_SUCCESS_MESSAGE,
            data: data,
            totalRecords: data.length,
        });
    }
    logger.info(`${LoggerMessages.infoMessages.exited}getForestDocumentsByID`, { filepath: filePath });
};

const createCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createCompany`, { filepath: filePath })
    req.body.userId = req.user.userId
    const validationData = await companyValidator.register.validateAsync(req.body);
    const result = await companyService.createCompany(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.CREATED_SUCCESS_MESSAGE,
        data: result,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} createCompany`, { filepath: filePath })
};

const updateCompanyAdmin = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateCompanyAdmin`, { filepath: filePath })
    req.body.userId = req.user.userId
    delete req.body.rmName
    delete req.body.rmEmail
    delete req.body.rmNotifyEmail
    delete req.body.rmPhoneNumber
    delete req.body.rmPrefix
    delete req.body.rmIsd
    const validationData = await companyValidator.updateCompanyAdmin.validateAsync(req.body);

    const result = await companyService.updateCompanyAdmin(validationData);
    //await companyService.createCompanyHistory(validationData.companyId);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
        data: result,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} updateCompanyAdmin`, { filepath: filePath })
};

const updatePendingCompanyAdmin = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updatePendingCompanyAdmin`, { filepath: filePath })
    // console.log("lllllllllllllllllllllll",req)
    delete req.body.rmName
    delete req.body.rmEmail
    delete req.body.rmNotifyEmail
    delete req.body.rmPhoneNumber
    delete req.body.rmPrefix
    delete req.body.rmIsd


    //req.body.firstName = req.body.user.firstName
    //  req.body.lastName = req.body.user.lastName
    //  req.body.prefix = req.body.user.prefix

    // delete req.body.user


    const validationData = await companyValidator.updatePendingCompanyAdmin.validateAsync(req.body);
    const result = await companyService.updatePendingCompanyAdmin(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
        data: result,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} updatePendingCompanyAdmin`, { filepath: filePath })
};


const checkCompanyName = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} checkCompanyName`, { filepath: filePath })

    const validationData = await companyValidator.companyName.validateAsync(req.query);
    const result = await companyService.isCompanyNameDuplicateService(validationData);

    res.status(httpStatus.OK).send({
        error: 0,
        data: result,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} checkCompanyName`, { filepath: filePath })
};

const getParentCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getParentCompany`, { filepath: filePath })

    const validationData = await companyValidator.getParentCompany.validateAsync(req.query);
    const result = await companyService.getCompanyPerentService(validationData);
    const totalRecords = await companyService.getCompanyPerentCountService(validationData);
    const responseData = result.map((company) => new CompanyDTOMapper().map(company))
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
        data: responseData,
        totalRecords: totalRecords,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} getParentCompany`, { filepath: filePath })
};

const approveCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} approveCompany`, { filepath: filePath })
    req.body.userId = req.user.userId
    const validationData = await companyValidator.approveCompany.validateAsync(req.body);
    const result = await companyService.approveCompany(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.APRROVE_SUCCESS_MESSAGE,
        data: result,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} approveCompany`, { filepath: filePath })
};

const deleteCertificate = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} deleteCertificate`, { filepath: filePath })
    req.body.userId = req.user.userId
    req.body.companyId = req.user.companyId
    req.body.certificateId = req.params.certificateId
    const validationData = await companyValidator.deleteCertificate.validateAsync(req.body);
    const result = await companyService.deleteCertificate(validationData);
    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.DELETED_SUCCESS_MESSAGE,
        data: result,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} deleteCertificate`, { filepath: filePath })
};

const getCertList = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCertList`, { filepath: filePath })
    let responseData
    if (req.query.type == COMPANIES.CERTIFICATES && req.query.type !== undefined) {
        const data1 = await companyService.getCertList();
        responseData = data1.map((company) => new CertificateDTOMapper().map(company))
    } else {
        const data = await companyService.getCertBodyList();
        responseData = data.map((company) => new CertificateDTOMapper().map(company))
    }


    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
            data: responseData
        });
    logger.info(`${LoggerMessages.infoMessages.exited} getCertList`, { filepath: filePath })
}

const uploadCertificate = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} uploadCertificate`, { filepath: filePath })
    req.body.userId = req.user.userId
    req.body.companyId = req.user.companyId

    const validationData = await companyValidator.upoadCertificate.validateAsync(req.body);

    const data1 = await companyService.uploadCertificate(validationData);

    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
            data: true
        });
    logger.info(`${LoggerMessages.infoMessages.exited} uploadCertificate`, { filepath: filePath })
}

const updateCertificate = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateCertificate`, { filepath: filePath })
    req.body.userId = req.user.userId
    req.body.companyId = req.user.companyId
    const validationData = await companyValidator.updateCertificate.validateAsync(req.body);

    const data1 = await companyService.updateCertificate(validationData);

    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.UPDATED_SUCCESS_MESSAGE,
            data: true
        });
    logger.info(`${LoggerMessages.infoMessages.exited} updateCertificate`, { filepath: filePath })
}

const createExtVendorCompany = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} createExtVendorCompany`, { filepath: filePath })
    req.body.userId = req.user.userId
    req.body.companyId = req.user.companyId
    req.body.companyName = req.body.companyName
    const validationData = await companyValidator.createExtVendorCompany.validateAsync(req.body);

    const data1 = await companyService.createExtCompany(validationData);

    res.status(httpStatus.OK).
        send({
            error: 0,
            msg: COMPANIES.CREATED_SUCCESS_MESSAGE,
            data: {
                vendorCompanyId: data1
            }
        });
    logger.info(`${LoggerMessages.infoMessages.exited} updateCertificate`, { filepath: filePath })
}

const checkCompanyBuName = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} checkCompanyBuName`, { filepath: filePath })

    const validationData = await companyValidator.companyName.validateAsync(req.query);
    const result = await companyService.checkBucompany(validationData);

    res.status(httpStatus.OK).send({
        error: 0,
        data: result,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} checkCompanyBuName`, { filepath: filePath })
};

const getCompanyProfile = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getCompanyProfile`, { filepath: filePath })

    req.body.companyId = req.user.companyId
    req.body.userId = req.user.userId


    const validationData = await companyValidator.getCompanyProfile.validateAsync(req.body);
    const data = await companyService.getCompanyDetailService(validationData);
    const responseData1 = data.map((company) => new CompanyDTOMapper().map(company))

    // Fetching the child companies of the company which we are currently viewing, on behalf of company id.
    const companyChildData = await companyService.getChildCompany({companyId:req.body.companyId});
    var childCompanyData = companyChildData ? companyChildData.map((company) => new CompanyDTOMapper().map(company)) : null

    const companyRolesId = await companyService.getCompanyRolesIdArray(validationData);
    
    var rmDetails = []
    if (responseData1[0].rmId) {
        var rmDetails = await rmService.getRmUserById({ rmId: responseData1[0].rmId });
        // console.log("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",rmDetails)
        // var responseData1 = responseData1.concat(rmDetails)
    }
    if (responseData1.length > 0) {
        responseData1[0]['companyRolesIds'] = companyRolesId;
        responseData1[0]['childCompanyDetails'] = childCompanyData   // Appending the child company details in the response data.

    }
    var responseData = responseData1.concat(rmDetails)

    const validatorResult =
        await companyValidator.validateForCertificateDataFetch.validateAsync(
            {
                pageSize: 50,
                pageNumber: 1,
                searchText: '',
                companyKeyId: req.user.companyId

            }
        );


    const dataCert = await companyService.getCertificateDataByCompanyKeyId(
        validatorResult
    );

    if (dataCert) {
        const cartificate = dataCert.map((certificate) => new CertificateDTOMapper().map(certificate))
        responseData[0]['certificateList'] = cartificate;
    }

    res.status(httpStatus.OK).send({
        error: 0,
        msg: COMPANIES.FETCHED_SUCCESS_MESSAGE,
        data: responseData,
        result: true,
    });

    logger.info(`${LoggerMessages.infoMessages.exited} getCompanyProfile`, { filepath: filePath })
};


export default {
    updateCertificate,
    uploadCertificate,
    deleteCertificate,
    getCertList,
    getCompaniesByTypeId,
    deleteCompany,
    updateCompany,
    getCompanyById,
    getCompanyRoleIds,
    patchCompany,
    getCompanyListingBasedOnVCPForAdmin,
    getCompanyHistory,
    getCompanyListingForBrand,
    getCompanyByRole,
    getCompanyListingBasedOnVCP,
    getCompany,
    getForestDocumentsByID,
    createCompany,
    checkCompanyName,
    updateCompanyAdmin,
    getParentCompany,
    updatePendingCompanyAdmin,
    getCompanyByRoleDummy,
    approveCompany,
    createExtVendorCompany,
    checkCompanyBuName,
    getCompanyProfile
};