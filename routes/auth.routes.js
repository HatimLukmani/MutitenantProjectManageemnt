const express = require("express");
const { signupSubscriber, signinUser } = require("../controller/auth.controller");
const route = express.Router();

route.post("/signup",signupSubscriber);
route.post("/signin",signinUser);
module.exports= route;