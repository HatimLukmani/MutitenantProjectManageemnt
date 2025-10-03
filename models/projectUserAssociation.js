const mongoose = require("mongoose");

const projectUserSchema = new mongoose.Schema({
    tenantId: {
        type: mongoose.Types.ObjectId,
        ref: "Tenant",
    },
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
    },
    projectId: {
        type: mongoose.Types.ObjectId,
        ref: "Project"
    }
});

module.exports = mongoose.model("ProjectUserAssociation", projectUserSchema);