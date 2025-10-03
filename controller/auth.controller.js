const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Tenant = require("../models/tenant");
const User = require("../models/user");
const { sendSuccessResponse, sendFailResponse } = require("../utility/response");

async function signupSubscriber(req, res) {
    try {
        const { tenantName, email, password, lastName, firstName } = req.body;
        const signUpType = "direct";

        // Check if tenant already exists
        const checkTenantAlreadyThere = await Tenant.findOne({ email });
        if (checkTenantAlreadyThere) {
            return sendFailResponse(res, {}, "Tenant with this email already exists", 400);
        }

        // Hash password
        const hasPassword = await bcrypt.hash(password, 10);

        // Create tenant
        const signupSubscriber = await Tenant.create({ tenantName, signUpType, email, password: hasPassword, lastName, firstName });
        console.log(signupSubscriber, "tenant created");

        // Create admin user for the tenant
        const createUser = await User.create({ email, password: hasPassword, lastName, firstName, tenantId: signupSubscriber._id, role: "admin" });
        console.log(createUser, "user created");

        return sendSuccessResponse(res, {}, "Tenant created successfully", 201);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while creating tenant: ${err.message}`, 500);
    }
}

async function signinUser(req, res) {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const checkUserExists = await User.findOne({ email });
        if (!checkUserExists) {
            return sendFailResponse(res, {}, "Invalid Email or Password", 401);
        }

        // Verify password
        const checkPasswordMatches = await bcrypt.compare(password, checkUserExists.password);
        if (!checkPasswordMatches) {
            return sendFailResponse(res, {}, "Invalid Email or Password", 401);
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                email: checkUserExists.email,
                role: checkUserExists.role,
                tenantId: checkUserExists.tenantId,
            },
            process.env.SECRET_KEY
        );

        return sendSuccessResponse(res, { token }, "User signed in successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while signing in: ${err.message}`, 500);
    }
}

module.exports = { signupSubscriber, signinUser };