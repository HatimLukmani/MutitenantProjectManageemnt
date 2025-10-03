const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    firstName: {
        type: String
    },
    lastName: {
        type: String
    },
    email: {
        type: String
    },
    password: {
        type: String
    },
    role: {
        type: String
    },
    tenantId: {
        type: mongoose.Types.ObjectId,
        ref: "Tenant"
    }
});

const User = mongoose.model("User", UserSchema);
module.exports = User;