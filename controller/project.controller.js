const mongoose = require("mongoose");
const Project = require("../models/projects");
const ProjectUserAssociation = require("../models/projectUserAssociation");
const User = require("../models/user");
const { sendSuccessResponse, sendFailResponse } = require("../utility/response");

async function createProjectByTenant(req, res) {
    try {
        const { projectName, uploadedFile, assignedUsers } = req.body;
        const tenantId = req.user.tenantId;

        // Validate input
        if (!projectName || !tenantId) {
            return sendFailResponse(res, {}, "Project name and tenant ID are required", 400);
        }

        // Validate assigned users
        const validUsers = await User.find({ _id: { $in: assignedUsers }, tenantId });
        if (validUsers.length !== assignedUsers.length) {
            return sendFailResponse(res, {}, "Some assigned users are invalid or not part of this tenant", 400);
        }

        // Create project
        const projectCreated = await Project.create({ projectName, tenantId, uploadedFile });

        // Create project-user associations
        if (assignedUsers && assignedUsers.length > 0) {
            const userAssociations = assignedUsers.map(userId => ({
                userId: new mongoose.Types.ObjectId(userId),
                projectId: projectCreated._id,
                tenantId
            }));
            await ProjectUserAssociation.insertMany(userAssociations);
        }

        return sendSuccessResponse(res, { project: projectCreated }, "Project created successfully", 201);
    } catch (err) {
        return sendFailResponse(res, {}, `Error creating project: ${err.message}`, 500);
    }
}

async function getProjectByUserId(req, res) {
    try {
        const userId = new mongoose.Types.ObjectId(req.params.userId);
        const tenantId = req.user.tenantId;

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return sendFailResponse(res, {}, "Invalid user ID", 400);
        }

        // Check if user belongs to tenant
        const user = await User.findOne({ _id: userId, tenantId });
        if (!user) {
            return sendFailResponse(res, {}, "User not found or not part of this tenant", 404);
        }

        // Fetch projects for the user
        const getProjectOfUsers = await ProjectUserAssociation.aggregate([
            { $match: { userId, tenantId } },
            { $project: { projectId: 1, _id: 0 } },
            {
                $lookup: {
                    from: "projects",
                    as: "projects",
                    localField: "projectId",
                    foreignField: "_id"
                }
            },
            { $unwind: "$projects" },
            { $project: { project: "$projects" } }
        ]);

        const filterProjects = getProjectOfUsers.map(data => data.project);
        return sendSuccessResponse(res, { projects: filterProjects }, "Projects fetched successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error fetching projects: ${err.message}`, 500);
    }
}

async function updateProject(req, res) {
    try {
        const { projectId } = req.params;
        const { projectName, uploadedFile, assignedUsers } = req.body;
        const tenantId = req.user.tenantId;

        // Validate projectId
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return sendFailResponse(res, {}, "Invalid project ID", 400);
        }

        // Check if project exists
        const project = await Project.findOne({ _id: projectId, tenantId });
        if (!project) {
            return sendFailResponse(res, {}, "Project not found", 404);
        }

        // Validate assigned users
        if (assignedUsers && assignedUsers.length > 0) {
            const validUsers = await User.find({ _id: { $in: assignedUsers }, tenantId });
            if (validUsers.length !== assignedUsers.length) {
                return sendFailResponse(res, {}, "Some assigned users are invalid or not part of this tenant", 400);
            }
        }

        // Prepare update data
        const updateData = {};
        if (projectName) updateData.projectName = projectName;
        if (uploadedFile) updateData.uploadedFile = uploadedFile;

        // Update project
        const updatedProject = await Project.findByIdAndUpdate(projectId, updateData, { new: true });

        // Update project-user associations if provided
        if (assignedUsers && assignedUsers.length > 0) {
            // Remove existing associations
            await ProjectUserAssociation.deleteMany({ projectId, tenantId });

            // Add new associations
            const userAssociations = assignedUsers.map(userId => ({
                userId: new mongoose.Types.ObjectId(userId),
                projectId,
                tenantId
            }));
            await ProjectUserAssociation.insertMany(userAssociations);
        }

        return sendSuccessResponse(res, { project: updatedProject }, "Project updated successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error updating project: ${err.message}`, 500);
    }
}

async function deleteProject(req, res) {
    try {
        const { projectId } = req.params;
        const tenantId = req.user.tenantId;

        // Validate projectId
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return sendFailResponse(res, {}, "Invalid project ID", 400);
        }

        // Check if project exists
        const project = await Project.findOne({ _id: projectId, tenantId });
        if (!project) {
            return sendFailResponse(res, {}, "Project not found", 404);
        }

        // Delete project and its associations
        await Project.deleteOne({ _id: projectId });
        await ProjectUserAssociation.deleteMany({ projectId });

        return sendSuccessResponse(res, {}, "Project and related data deleted successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error deleting project: ${err.message}`, 500);
    }
}

async function getAllProjectsByTenant(req, res) {
    try {
        const tenantId = req.user.tenantId;

        // Validate tenantId
        if (!tenantId) {
            return sendFailResponse(res, {}, "Tenant ID is required", 401);
        }

        // Fetch all projects for the tenant
        const projects = await Project.find({ tenantId });

        // Optionally fetch associated users for each project
        const projectsWithUsers = await Promise.all(
            projects.map(async (project) => {
                const associations = await ProjectUserAssociation.find({ projectId: project._id })
                    .populate('userId', 'firstName lastName email');
                const users = associations.map(assoc => assoc.userId);
                return { ...project._doc, assignedUsers: users };
            })
        );

        return sendSuccessResponse(res, { projects: projectsWithUsers }, "Projects fetched successfully", 200);
    } catch (err) {
        return sendFailResponse(res, {}, `Error fetching projects: ${err.message}`, 500);
    }
}

module.exports = { createProjectByTenant, getProjectByUserId, updateProject, deleteProject, getAllProjectsByTenant };