import nodemailer from 'nodemailer'
import "dotenv"
import mustache from 'mustache'
import fs from 'fs'
import path from 'path'

// IMPORTING THE TEMPLATE
const template = fs.readFileSync(path.join(__dirname, '../template.hjs'), 'utf-8');

// CREATING A TRANSPORT USING NODE MAILER AND ADDING CREDENTIALS
const transport = nodemailer.createTransport({
    host: 'smtp.sendgrid.net',
    port: 587,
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


    switch (data.subject) {
        case "TRF Tested & Verified":
            if (data.tracer_region === "India") {
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: indiaCcMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: chinaCcMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            }
            break
        case "TRF Tested & Not Verified":
            if (data.tracer_region === "India") {
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: indiaCcMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            } else {
                //  for china tracer region
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: chinaCcMaillist,
                    subject: data.subject,
                    html: mustache.render(template, data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            }
            break
        case "TRF created and submitted":
            if (data.tracer_region === "India") {
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: indiaCcMaillist,
                    subject: data.subject,
                    html: compiled.render(data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            } else {
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: chinaCcMaillist,
                    subject: data.subject,
                    html: compiled.render(data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            }
            break
        case "TRF application REJECTED":
            if (data.tracer_region === "India") {
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: indiaCcMaillist,
                    subject: data.subject,
                    html: compiled.render(data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            } else {
                // for china
                mailOptions = {
                    to: data.companyData.recv_email,
                    from: '"Green Track" <greentrack@adityabirla.com>',
                    cc: chinaCcMaillist,
                    subject: data.subject,
                    html: compiled.render(data),
                    attachments: [{
                        filename: 'logo.png',
                        path: `${__dirname}/../images/logo.png`,
                        cid: 'logo1' //same cid value as in the html img src
                    }]
                };
            }
            break
        case "GreenTrack™ - Registration request pending approval":
            var mailOptions = {
                to: data.companyData.recv_email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                cc: registerCcMaillist,
                subject: data.subject,
                html: compiled.render(data),
                attachments: [{
                    filename: 'logo.png',
                    path: `${__dirname}/../images/logo.png`,
                    cid: 'logo1' //same cid value as in the html img src
                }]
            };
            break;
        case "Welcome to Green Track™ | Account approved":
            mailOptions = {
                to: data.companyData.recv_email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                cc: registerCcMaillist,
                subject: data.subject,
                html: compiled.render(data),
                attachments: [{
                    filename: 'logo.png',
                    path: `${__dirname}/../images/logo.png`,
                    cid: 'logo1' //same cid value as in the html img src
                }]
            };
            break
        default:
            mailOptions = {
                to: data.companyData.recv_email,
                from: '"Green Track" <greentrack@adityabirla.com>',
                cc: '"Green Track" <greentrack@adityabirla.com>',
                subject: data.subject,
                html: compiled.render(data),
                attachments: [{
                    filename: 'logo.png',
                    path: `${__dirname}/../images/logo.png`,
                    cid: 'logo1' //same cid value as in the html img src
                }]
            };
            break;
    }


    return await transport.sendMail(mailOptions)
}




export default {
    sendEmail
}