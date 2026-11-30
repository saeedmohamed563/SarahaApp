import {verifyToken} from "../../common/utils/token/token.js" 
import { findOne } from "../../DB/service/db.service.js";
import {userModel} from "../../DB/model/user.model.js" 
import *as redis_service from "../../DB/service/redis_DB.service.js";
import * as dbservice from "../../DB/service/db.service.js"
import { get } from "../../DB/service/redis_DB.service.js";


export const authentication = async(req , res , next ) => {

    const { authorization } = req.headers   

     if (!authorization) {
                throw new Error("token not exist" , {cause: 400});
            } 

    const decoded = verifyToken({ token : authorization , secretKey : "Must@123"})   
     
    if(!decoded?.id) {
        throw new Error("invalid payload token" , {cause: 400});
    }



    const user = await userModel.findOne({ _id: decoded.id ,isConfirmed:{ $exists: true } })

if (!user) { 
    throw new Error("user not exist or not confirmed yet" , {cause: 400});
}    
  

if (user?.changeCredentials?.getTime() > decoded?.iat * 1000) {
    throw new Error("you are logged out please login again")
}   

// if(await get({key : `revokeToken:${user._id}:${decoded?.jti}`})) 
// {
//     throw new Error("you are logged out please login again ...." , {cause: 400});
// } 

if (await redis_service.get({ key : await redis_service.revokeTokenKey({userId : user._id , tokenId : decoded?.jti}) })) {

    throw new Error("you are logged out please login again ...." , {cause: 400});
}

req.user = user 
req.decoded = decoded

next()
}