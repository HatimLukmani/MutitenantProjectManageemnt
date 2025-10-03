const express = require("express");
const { createUser, getAllUsers } = require("../controller/user.controller");
const { authentication, authorization } = require("../middleware/auth");
const route = express.Router();

route.post("/",authentication,authorization(["admin"]),createUser);
route.get("/",authentication,getAllUsers);
// route.post("/signin",signin);
module.exports= route;