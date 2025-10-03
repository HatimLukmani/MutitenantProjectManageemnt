const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    projectName: String,
    tenantId: {
        type: mongoose.Types.ObjectId,
        ref: "Tenant"
    },
    uploadedFile: {
        type: [String]
    },
});

module.exports = mongoose.model("Project", projectSchema);