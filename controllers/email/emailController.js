import nodemailer from 'nodemailer'
import "dotenv"
import mustache from 'mustache'
import fs from 'fs'
import path from 'path'
import { EMAIL_SUBJECTS } from '../../helpers/commonStrings.js'
import companyService from '../company/companyService.js'



// IMPORTING THE TEMPLATE
const template = fs.readFileSync(path.join('controllers/email/template.hjs'), 'utf-8');

// ADDED TO SHOW THE LOGO AT THE END OF THE MAIL
// const logoPath = path.resolve(process.cwd(), '../grasim-revamp-ui/src/assets/images/ABG logo_pdf.png')
const logoPath = path.resolve(process.cwd(), '../grasim/controllers/email/ABG logo_pdf.png')
const imageAsBase64 = fs.readFileSync(logoPath, 'base64');
const imageSrc = `data:image/png;base64,${imageAsBase64}`;
console.log(logoPath, "chchchch")


// const emailHost = process.env.EMAIL_HOST || 'localhost'
// const emailPort = process.env.EMAIL_PORT || 1025

const emailHost = process.env.EMAIL_HOST
const emailPort = process.env.EMAIL_PORT

// const emailHost = 'greentrack-vm.centralindia.cloudapp.azure.com'
// const emailPort = 1025

// CREATING A TRANSPORT USING NODE MAILER AND ADDING CREDENTIALS
// const transport = nodemailer.createTransport({
    
//     host: emailHost,
//     port: emailPort,
  
// });


const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// FUNCTION TO SEND EMAIL
const sendEmail = async (data) => {
    // ADDING CC MAIL LIST 
    var indiaCcMaillist = 'birlatest.in@adityabirla.com,greentrack@adityabirla.com,gt.support@adityabirla.com';

    var chinaCcMaillist = 'birlatest.cn@adityabirla.com,greentrack@adityabirla.com,gt.support@adityabirla.com';

    var registerCcMaillist = 'greentrack@adityabirla.com,gt.support@adityabirla.com';

    var mailOptions = {}


    // SENDING DIFFERENT EMAILS ON THE BASIS OF THE SUBJECT
    switch (data.subject) {
        case EMAIL_SUBJECTS.TRF_VERIFIED:
            if (data.tracer_region === "India") {
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    subject: data.subject,
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'ABG logo_pdf.png',
                    //     // path: `${__dirname}/../images/ABG logo_pdf.png`,
                    //     path: logoPath,
                    //     cid: 'logo1', //same cid value as in the html img src
                    //     contentType: 'image/png'
                    // }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            }
            break
        case EMAIL_SUBJECTS.TRF_NOT_VERIFIED:
            if (data.tracer_region === "India") {
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            }
            break
        case EMAIL_SUBJECTS.TRF_SUBMITTED:
            if (data.tracer_region === "India") {
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            }
            break
        case EMAIL_SUBJECTS.TRF_REJECTED:
            if (data.tracer_region === "India") {
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                // for china
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: "'birlatest.in@adityabirla.com','greentrack@adityabirla.com','gt.support@adityabirla.com'",
                    subject: data.subject,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            }
            break
        case EMAIL_SUBJECTS.USER_REJECTED:
            var mailOptions = {
                // to: data.email,
                to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // from: '"Green Track" <greentrack@adityabirla.com>',
                from: "Ishika.Kansal@IN.GT.COM",

                cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // cc: 'greentrack@adityabirla.com',
                subject: data.subject,
                // html: mustache.render(template, data),
                html: mustache.render(template, {...data, imageSrc}),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break;
        case EMAIL_SUBJECTS.TRF_SHORTLISTED:
            var mailOptions = {
                // to: data.email,
                to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // from: '"Green Track" <greentrack@adityabirla.com>',
                from: "Ishika.Kansal@IN.GT.COM",

                cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // cc: 'greentrack@adityabirla.com',
                subject: data.subject,
                // html: mustache.render(template, data),
                html: mustache.render(template, {...data, imageSrc}),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break;
        case EMAIL_SUBJECTS.USER_APPROVED:
            mailOptions = {
                // to: data.email,
                to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // from: '"Green Track" <greentrack@adityabirla.com>',
                from: "Ishika.Kansal@IN.GT.COM",

                cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // cc: 'greentrack@adityabirla.com',
                subject: data.subject,
                // html: mustache.render(template, data),
                html: mustache.render(template, {...data, imageSrc}),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break
        case EMAIL_SUBJECTS.USER_REGISTERED:
            mailOptions = {
                // to: data.email,
                to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // from: '"Green Track" <greentrack@adityabirla.com>',
                from: "Ishika.Kansal@IN.GT.COM",

                cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // cc: 'greentrack@adityabirla.com',
                subject: data.subject,
                // html: mustache.render(template, data),
                html: mustache.render(template, {...data, imageSrc}),
            }
            break;
            case EMAIL_SUBJECTS.ORDER_PLACED:
                const companyData = await companyService.getCompanyDetailService({companyId: data.companyKeyId});
                data.companyData = companyData[0];
                console.log("data data data",data)
                console.log("companyData companyData v",companyData);
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: 'greentrack@adityabirla.com',
                    subject: data.subject+data.orderNumber,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                }
            
            break;
            case EMAIL_SUBJECTS.ORDER_CANCELLED:
                const companyData1 = await companyService.getCompanyDetailService({companyId: data.companyKeyId});
                data.companyData = companyData1[0];
                console.log("data data data",data)
                console.log("companyData1 companyData v",companyData1);
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // cc: 'greentrack@adityabirla.com',
                    subject: data.subject+data.orderNumber,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                }
            break;

            case EMAIL_SUBJECTS.SHIPMENT_PLACED:
                const companyData2 = await companyService.getCompanyDetailService({companyId: data.companyKeyId});
                data.companyData = companyData2[0];
                console.log("data data data",data)
                console.log("companyData2 companyData v",companyData2);
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    // cc: 'greentrack@adityabirla.com',
                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",

                    subject: data.subject+data.invoiceNumber,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                }
            break;

            case EMAIL_SUBJECTS.SHIPMENT_CANCELLED:
                const companyData4 = await companyService.getCompanyDetailService({companyId: data.companyKeyId});
                data.companyData = companyData4[0];
                console.log("data data data",data)
                console.log("companyData4 companyData v",companyData4);
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    // cc: 'greentrack@adityabirla.com',
                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",

                    subject: data.subject+data.invoiceNumber,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                }
            break;

            case EMAIL_SUBJECTS.SHIPMENT_REJECTED:
                const companyData5 = await companyService.getCompanyDetailService({companyId: data.companyKeyId});
                data.companyData = companyData5[0];
                console.log("data data data",data)
                console.log("companyData5 companyData v",companyData5);
                mailOptions = {
                    // to: data.email,
                    to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                    // from: '"Green Track" <greentrack@adityabirla.com>',
                    from: "Ishika.Kansal@IN.GT.COM",

                    // cc: 'greentrack@adityabirla.com',
                    cc:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",

                    subject: data.subject+data.invoiceNumber,
                    // html: mustache.render(template, data),
                    html: mustache.render(template, {...data, imageSrc}),
                }
            break;
        default:
            mailOptions = {
                // to: data.email,
                to:"'Ishika.Kansal@IN.GT.COM', 'Ajith.Nair@IN.GT.COM', 'Shivani.Tyagi@IN.GT.COM', 'Furkhan.Pasha@IN.GT.COM'",
                // from: '"Green Track" <greentrack@adityabirla.com>',
                from: "Ishika.Kansal@IN.GT.COM",

                //cc: '"Green Track" <greentrack@adityabirla.com>',
                //subject: data.subject+data.orderNumber,
                subject: data.subject,
                // html: mustache.render(template, data),
                html: mustache.render(template, {...data, imageSrc}),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break;
    }

    console.log("mailOptions", mailOptions)

    // TODO : FUNCTION TO SEND EMAIL 
    // TODO : CHANGE THE FUNCTION CALL ACCORDING TO ENVIRONMENT WHEN PROPER CREDS ARE RECEIVED
    //  return await transport.sendMail(mailOptions)
    return
}




export default {
    sendEmail
}