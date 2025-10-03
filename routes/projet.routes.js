const express = require("express");
const { createProjectByTenant,getProjectByUserId } = require("../controller/project.controller");
const { authentication } = require("../middleware/auth");
// const { createTenanat, signin } = require("../controller/auth.controller");
const route = express.Router();

route.post("/",authentication,createProjectByTenant);
route.get("/:userId",authentication,getProjectByUserId);

module.exports= route;