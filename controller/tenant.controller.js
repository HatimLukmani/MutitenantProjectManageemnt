const mongoose = require("mongoose");
const { Types } = require("mongoose");
const Tenant = require("../models/tenant");
const User = require("../models/user");
const Project = require("../models/projects");
const ProjectUserAssociation = require("../models/projectUserAssociation");
const { sendSuccessResponse, sendFailResponse } = require("../utility/response");

async function deleteTenant(req, res) {
    try {
        const tenantId = new Types.ObjectId(req.params.tenantId);

        // Validate tenantId
        if (!tenantId) {
            return sendFailResponse(res, {}, "Tenant ID is required", 401);
        }

        // Check if tenant exists
        const findTenant = await Tenant.findOne({ _id: tenantId });
        if (!findTenant) {
            return sendFailResponse(res, {}, "Tenant not found", 404);
        }

        // Delete tenant and related data
        await Tenant.deleteMany({ _id: tenantId });
        await User.deleteMany({ tenantId });
        await Project.deleteMany({ tenantId });
        await ProjectUserAssociation.deleteMany({ tenantId });

        return sendSuccessResponse(res, { tenantId }, "Tenant and related data deleted successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while deleting tenant: ${err.message}`, 500);
    }
}

async function getTenantDetails(req, res) {
    try {
        const tenantId = req.user.tenantId;

        // Validate tenantId
        if (!tenantId) {
            return sendFailResponse(res, {}, "Tenant ID is required", 401);
        }

        // Fetch tenant details with associated users
        const tenant = await Tenant.findOne({ _id: tenantId }).select('-password');
        if (!tenant) {
            return sendFailResponse(res, {}, "Tenant not found", 404);
        }

        // Fetch users for the tenant
        const users = await User.find({ tenantId }).select('-password');

        return sendSuccessResponse(res, { tenant, users }, "Tenant details fetched successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error while fetching tenant details: ${err.message}`, 500);
    }
}

module.exports = { deleteTenant, getTenantDetails };