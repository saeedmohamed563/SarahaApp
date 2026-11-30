
import { successResponse } from "../../common/utils/success.response.js" 
import { messageModel } from "../../DB/model/message.model.js"
import { userModel } from "../../DB/model/user.model.js"
import * as dbservice from "../../DB/service/db.service.js"

//=======================createMessage=====================================

export const createMessage = async (req, res, next) => { 
    const { content ,userId } = req.body   

    const userExist = await dbservice.findOne({ model : userModel ,
        filter : { _id : userId}
     })  
     if(!userExist) {
        throw new Error("user not exist" , {cause : 400});
     } 

     const message = await dbservice.create({ model : messageModel , 
        data :
         { 
            content, 
            userId 
            } })
 


            successResponse({ res , statusCode : 201 , message : "message created successfully" , data : message })



}

//=======================getMessage=====================================

export const getMessage = async (req, res, next) => { 
    const { id  } = req.params   

  
     const message = await dbservice.findOne({ model : messageModel , 
        filter :
         { 
            _id : id , 
            userId: req.user._id, 
             
            } }) 
            if (!message) {
                throw new Error("message not found or not authorized");
                
            }
 


            successResponse({ res , status : 201 , message : "message created successfully" , data : message })



}
//=======================getMessages=====================================

export const getMessages = async (req, res, next) => { 

   if (!req.params?.userId)
   {
      throw new Error("user id is  required");
      
   }
     const message = await dbservice.find({ 
      model : messageModel , 
        filter :
         { 
            userId: req.params.userId
             
            } }) 
     

            successResponse({ res , status : 201 , message : "message created successfully" , data : message })



}

