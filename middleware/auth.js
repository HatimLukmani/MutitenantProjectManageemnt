const { sendFailResponse } = require("../utility/response");
const jwt = require("jsonwebtoken")
async function authentication(req,res,next){
    let token = req.headers["authorization"].split(" ")[1];
    console.log(token,"token")
    if(!token)
    {
        sendFailResponse(res,{},"Unauthenticated",401)
    }
    const {tenantId,role,email} = await jwt.decode(token);
    req.user = {tenantId,role,email};
    console.log(req.user,"req.user")
    next();

}
 function authorization(allowedRoles=[]){
return async (req,res,next)=>{
    if (allowedRoles.includes(req.user.role))
    {
        next();
    }
    else{
        sendFailResponse(res,{},"you are not authorized",403)
    }
}
}
module.exports={authentication,authorization}