import getAllCompanyS from './companyService.js'

const getAllCompany = async (req, res) => {
    // req = error('')
    try {
        
        // Calling the service file to fetch all the company
        const company = await getAllCompanyS()
        // Sending the correct error code and the data
        res.send({
            error: 0,
            data: company
        })
    }
    catch (err) {
        // Sending the correct error code and error message;
        res.send({
            error: 1,
            data :err
        })
    }
}

const getAllCompanyByID = async (req, res) => {
    req = error('')
    try {
        // Calling the service file to fetch all the company
        const company = await companyService.getAllCompany()
        // Sending the correct error code and the data
        res.send({
            error: 0,
            data: company[0].length
        })
    }
    catch (err) {
        // Sending the correct error code and error message;
        res.send({
            error: 1,
            data: "Error has occured"
        })
    }
}


export {
    getAllCompany,
    getAllCompanyByID
  };