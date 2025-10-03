const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const { sendSuccessResponse, sendFailResponse } = require("../utility/response");

async function createUser(req, res) {
    try {
        const { email, password, lastName, firstName, role } = req.body;

        // Check if requester is admin
        if (req.user.role !== "admin") {
            return sendFailResponse(res, {}, "You are not authorized to create the user", 401);
        }

        // Check if user already exists
        const checkUserExists = await User.findOne({ email, tenantId: req.user.tenantId });
        if (checkUserExists) {
            return sendFailResponse(res, {}, "User already exists", 400);
        }

        // Hash password
        const hasPassword = await bcrypt.hash(password, 10);

        // Create user
        const createUser = await User.create({ email, password: hasPassword, lastName, firstName, tenantId: req.user.tenantId, role });
        console.log(createUser, "user created");

        return sendSuccessResponse(res, { user: createUser }, "User created successfully", 201);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while creating user: ${err.message}`, 500);
    }
}

async function getAllUsers(req, res) {
    try {
        const tenantId = req.user.tenantId;
        if (!tenantId) {
            return sendFailResponse(res, {}, "Tenant ID is required", 401);
        }

        // Fetch all users for the tenant
        const getAllTenantUsers = await User.find({ tenantId }).select('-password');
        return sendSuccessResponse(res, { users: getAllTenantUsers }, "Users fetched successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while fetching users: ${err.message}`, 500);
    }
}

async function updateUser(req, res) {
    try {
        const { userId } = req.params;
        const { email, firstName, lastName, role, password } = req.body;

        // Check if requester is admin
        if (req.user.role !== "admin") {
            return sendFailResponse(res, {}, "You are not authorized to update users", 401);
        }

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return sendFailResponse(res, {}, "Invalid user ID", 400);
        }

        // Find user
        const user = await User.findOne({ _id: userId, tenantId: req.user.tenantId });
        if (!user) {
            return sendFailResponse(res, {}, "User not found", 404);
        }

        // Prepare update data
        const updateData = {};
        if (email) updateData.email = email;
        if (firstName) updateData.firstName = firstName;
        if (lastName) updateData.lastName = lastName;
        if (role) updateData.role = role;
        if (password) updateData.password = await bcrypt.hash(password, 10);

        // Check if email is already taken
        if (email && email !== user.email) {
            const checkEmail = await User.findOne({ email, tenantId: req.user.tenantId });
            if (checkEmail) {
                return sendFailResponse(res, {}, "Email already in use", 400);
            }
        }

        // Update user
        const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');
        return sendSuccessResponse(res, { user: updatedUser }, "User updated successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while updating user: ${err.message}`, 500);
    }
}

async function deleteUser(req, res) {
    try {
        const { userId } = req.params;

        // Check if requester is admin
        if (req.user.role !== "admin") {
            return sendFailResponse(res, {}, "You are not authorized to delete users", 401);
        }

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return sendFailResponse(res, {}, "Invalid user ID", 400);
        }

        // Find user
        const user = await User.findOne({ _id: userId, tenantId: req.user.tenantId });
        if (!user) {
            return sendFailResponse(res, {}, "User not found", 404);
        }

        // Delete user and their project associations
        await User.deleteOne({ _id: userId });
        await ProjectUserAssociation.deleteMany({ userId });

        return sendSuccessResponse(res, {}, "User and related data deleted successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while deleting user: ${err.message}`, 500);
    }
}

module.exports = { createUser, getAllUsers, updateUser, deleteUser };