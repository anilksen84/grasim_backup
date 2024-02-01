const uploadFile = (file, uploadPath) => {
    return new Promise((resolve, reject) => {
        file.mv(uploadPath, (err) => {
            if (err) {
                reject("UNABLE TO UPLOAD THE FILE")
            }
            resolve("SUCCESS");
        });
    });
};

export default {
    uploadFile
}