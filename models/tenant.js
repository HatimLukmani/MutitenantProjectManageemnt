const mongoose = require("mongoose");

const TenantSchema = new mongoose.Schema({
    tenantName: {
        type: String
    },
    signUpType: {
        type: String,
        enum: ["direct", "google"]
    },
    email: {
        type: String
    },
    password: {
        type: String
    },
});

const Tenant = mongoose.model("Tenant", TenantSchema);
module.exports = Tenant;