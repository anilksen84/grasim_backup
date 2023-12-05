import  sequelize  from "../../config/config.js"


const getAllCompanyS = async() =>{

    // Running a raw SQL query to get all the company
    const company = await sequelize.query(`SELECT * from company`)
    return company;
}


export default getAllCompanyS