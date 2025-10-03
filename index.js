require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose")
const app = express();
const authRoute = require("./routes/auth.routes");
const userRoute = require("./routes/user.routes");
const projectRoute = require("./routes/projet.routes");
const tenantRoute = require("./routes/tenant.routes");
app.use(express.json());
app.use("/",authRoute)
app.use("/user",userRoute)
app.use("/project",projectRoute)
app.use("/tenant",tenantRoute)
app.listen(process.env.PORT,(err)=>{
    if(err)
    {
        console.error("smething went wrong")
    }
    else{
        console.log("Listening at port 3000")
    }
})

mongoose.connect("mongodb://localhost:27017/pmmultitenantdb")
