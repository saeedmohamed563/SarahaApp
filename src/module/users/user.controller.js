import * as US from "./user.service.js" 
import * as UV from "./user.validation.js" 
import { Router } from "express";  
import { authentication  } from "../../common/middleware/authentication.js"; 
import { authorization  } from "../../common/middleware/authorization.js";
import { UserRoles } from "../../enums/user.enum.js";
import { validation } from "../../common/middleware/validation.js";
import { signupSchema } from "./user.validation.js";
import { multerLocal } from "../../common/middleware/multer.middelware.js";
import { fileTypes } from "../../enums/multer.enum.js";
import { messageRouter } from "../messages/message.controller.js";
export const userRouter = Router({
    caseSensitive:true ,
    strict: true, 

})  
userRouter.use("/:userId/messages" , messageRouter)





userRouter.post("/signup" ,
    // multerLocal({ customPath: "users" , customTypes : fileTypes.image}).fields([
    //     {name: "image" , maxCount: 1} , 
    //     {name: "images" , maxCount: 2}
    // ]),
    validation(UV.signupSchema),
 US.signUp ) 
userRouter.patch("/confirmEmail" ,validation(UV.confirmEmailSchema), US.confirmEmail )  
userRouter.post("/resendOtp" , US.resendOtp )  
userRouter.post("/signup/gmail" , US.signUpWithGmail )  

userRouter.post('/signin' ,validation(UV.signinSchema),US.signIn)

userRouter.get('/profile' , authentication , authorization(Object.values(UserRoles)) ,  US.getProfile)

userRouter.get('/profile/:id'  ,validation(UV.idSchema) ,  US.shareProfile) 

userRouter.post('/refresh-token'  ,  US.refreshToken) 

userRouter.patch('/update/profile'  ,validation(UV.updateSchema), authentication ,  US.updateProfile)  

userRouter.patch('/update/password'  ,validation(UV.updatePasswordSchema), authentication ,  US.updatePassword)  

userRouter.patch('/forget_password'  , US.forgetPassword)  

userRouter.patch('/reset_password'  , US.resetPassword)  

userRouter.patch('/logout'  ,validation(UV.logoutSchema) , authentication ,  US.logout) 



