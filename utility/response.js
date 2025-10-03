function sendSuccessResponse(res, data, message, statuscode = 200) {
    return res.status(statuscode).json({ message, data });
}

function sendFailResponse(res, data, message, statuscode = 500) {
    return res.status(statuscode).json({ message, data });
}

module.exports = { sendSuccessResponse, sendFailResponse };