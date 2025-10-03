const express = require("express");
const { authentication } = require("../middleware/auth");
const { deleteTenant } = require("../controller/tenant.controller");
const route = express.Router();

route.delete("/:tenantId",authentication,deleteTenant);

module.exports= route;