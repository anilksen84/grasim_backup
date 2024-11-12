import nodemailer from 'nodemailer'
import "dotenv"
import mustache from 'mustache'
import fs from 'fs'
import path from 'path'
import { EMAIL_SUBJECTS } from '../../helpers/commonStrings.js'

// IMPORTING THE TEMPLATE
const template = fs.readFileSync(path.join('controllers/email/template.hjs'), 'utf-8');
console.log("process.env", process.env)
// CREATING A TRANSPORT USING NODE MAILER AND ADDING CREDENTIALS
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
    console.log("process.env.EMAIL_HOST", process.env)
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
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    // cc: india//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: china//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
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
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: india//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: china//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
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
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: india//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                mailOptions = {
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: china//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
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
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: india//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    // attachments: [{
                    //     filename: 'logo.png',
                    //     path: `${__dirname}/../images/logo.png`,
                    //     cid: 'logo1' //same cid value as in the html img src
                    // }]
                };
            } else {
                // for china
                mailOptions = {
                    to: data.email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    //cc: china//ccMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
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
                to: data.email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                //cc: register//ccMaillist,
                subject: data.subject,
                html: mustache.render(template, data),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break;
        case EMAIL_SUBJECTS.TRF_SHORTLISTED:
            var mailOptions = {
                to: data.email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                //cc: register//ccMaillist,
                subject: data.subject,
                html: mustache.render(template, data),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break;
        case EMAIL_SUBJECTS.USER_APPROVED:
            mailOptions = {
                to: data.email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                // //cc: register//ccMaillist,
                subject: data.subject,
                html: mustache.render(template, data),
                // attachments: [{
                //     filename: 'logo.png',
                //     path: `${__dirname}/../images/logo.png`,
                //     cid: 'logo1' //same cid value as in the html img src
                // }]
            };
            break
        case EMAIL_SUBJECTS.USER_REGISTERED:
            mailOptions = {
                to: data.email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                // //cc: register//ccMaillist,
                subject: data.subject,
                html: mustache.render(template, data),
            }
        default:
            mailOptions = {
                to: data.email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                //cc: '"Green Track" <greentrack@adityabirla.com>',
                subject: data.subject,
                html: mustache.render(template, data),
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
    return await transport.sendMail(mailOptions)
    // return
}




export default {
    sendEmail
}