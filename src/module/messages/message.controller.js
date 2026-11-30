import * as MS from "./message.service.js" 
import * as MV from "./message.validation.js" 
import { Router } from "express";  
import { validation } from "../../common/middleware/validation.js";
import { authentication } from "../../common/middleware/authentication.js";

export const messageRouter = Router({
    mergeParams: true
}) 






messageRouter.post("/create" ,
    // multerLocal({ customPath: "messages" , customTypes : fileTypes.image}).fields([
    //     {name: "image" , maxCount: 1} , 
    //     {name: "images" , maxCount: 2}
    // ]),
    validation(MV.createMessageSchema),
 MS.createMessage ) 

 messageRouter.get("/" ,authentication,MS.getMessages ) 

messageRouter.get("/:id" ,authentication,MS.getMessage ) 

