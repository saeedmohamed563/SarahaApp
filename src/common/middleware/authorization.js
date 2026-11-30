
import { userModel } from "../../DB/model/user.model.js"
import {verifyToken} from "../utils/token/token.js"


export const authorization = (roles=[]) => { 




    return  async (req, res, next) => { 
        if(!roles.includes(req.user.role)) 
        {
            throw new Error("unauthorized" , {cause: 403});
        }


        next()
        
    }
    

            
}