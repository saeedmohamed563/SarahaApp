import { create } from "../../DB/service/db.service.js" 
import {UserProvider} from "../../enums/user.enum.js"
import * as dbservice from "../../DB/service/db.service.js"
import { userModel } from "../../DB/model/user.model.js" 
import { decrypt, encrypt } from "../../common/security/encrypt.js"
import { Compare, Hash } from "../../common/security/hash.js"  
import { generateToken, verifyToken } from "../../common/utils/token/token.js"
import {OAuth2Client} from 'google-auth-library';  
 import joi from "joi"
import { successResponse } from "../../common/utils/success.response.js"
import { randomUUID } from "node:crypto"
import { revokeTokenModel } from "../../DB/model/revokedToken.model.js"
import { redis_client } from "../../DB/connectionRedis_DB.js"
import { revokeTokenKey, setValue } from "../../DB/service/redis_DB.service.js"
import * as redis_service from "../../DB/service/redis_DB.service.js"
import { generateOtp, sendEmail } from "../../common/service/send_email.js"
import { eventEmitter, events_name } from "../../common/utils/events/sendEmail.event.js"
import fs from "fs";
import path from "path";
import { REFRESH_SECRETKEY,   SALT_ROUNDS,  SECRETKEY, ACCESS_EXPIRES_IN, REFRESH_EXPIRES_IN, GOOGLE_CLIENT_ID } from "../../../config/config.service.js"

const otpTemplate = fs.readFileSync(path.resolve("templets.html"), "utf8");






//=======================signUp=====================================

export const signUp = async (req, res, next) => { 



        const { fName , lName , email, password, age, gender , phone } = req.body 

       
        const emailExist = await userModel.findOne({ email })
        if (emailExist) { 
            throw new Error("email already exist" , {cause: 409});
            
        } 
        // let arr_pathes = []
        // if(req?.files?.images?.length ) {
        //     for (const file of req.files.images) {
        //         arr_pathes.push(file.path)
        //     }
        // } 


        const otp = generateOtp() 
        const hashedOtp = Hash({ plainText : otp.toString() })

        eventEmitter.emit(events_name.confirmEmail , async () => {
        const emailSent = await sendEmail({ 
            to: email ,
            subject: "your otp code is" ,
            html: otpTemplate.replace(/{{otp}}/g, otp).replace(/{{expiry}}/g, 10)

        }) 

        if (!emailSent){
            throw new Error("failed to send verification email" , {cause: 500});
        } 

        })


        
        await redis_service.setValue({
            key : await redis_service.otpKey(email) ,
            value : hashedOtp  ,
            ttl :  60*2
        }) 
        
        await redis_service.setValue({
            key : await redis_service.max_otpKey(email) ,
            value : "1"  ,
            ttl :  60
        })
        const user =  await dbservice.create({
          model:userModel ,  
          data: {
            fName,
             lName, 
             email, 
              password:Hash({plainText:password , salt_round: SALT_ROUNDS})
            , age 
            , gender 
            ,phone :phone ? encrypt(phone) : undefined   , 
            profilePicture :req?.files? req.files.path : null  ,
            // profilePicture :req?.files?.image.length > 0 ? req.files.image[0].path : null  ,
            //  coverImage: arr_pathes
        
        }
        }) 



        console.log({files : req.files});
        
                successResponse({res ,status: 201 , data : user})

    
} 




//=======================confirmEmail=====================================

export const confirmEmail = async (req, res, next) => { 



        const {email , otp } = req.body   
        const hashedOtp = await redis_service.get({key :  await redis_service.otpKey(email)})
        
        if (!hashedOtp) { 
            throw new Error("otp expired or not found" , {cause: 400});
        }
        
        if(!Compare(otp, hashedOtp)) {
            throw new Error("invalid otp" , {cause: 400});
        }
        else{}

       
        const user = await dbservice.findOneAndUpdate({ 
            model:userModel ,
            filter: { email, isConfirmed: { $ne: true } } ,
            updateData : { isConfirmed : true }
         })
        if (!user) { 
            throw new Error("email  not exist or already confirmed" , {cause: 400});
            
        }  
        await redis_service.deleteKey({key : await redis_service.otpKey(email)})
      
        
                successResponse({res ,status: 200 , data : {message : "email confirmed successfully✅"}})

    
} 
//=======================resendOtp=====================================

export const resendOtp = async (req, res, next) => { 



        const {email  } = req.body   
        const isBlocked = await redis_service.ttl({key : await redis_service.blocked_otp(email)})
        if (isBlocked> 0) {
            throw new Error(`you  blocked and you can resend otp after  ${isBlocked} seconds` , {cause: 400});
        }


        const otpTtl = await redis_service.ttl({key : await redis_service.otpKey(email)}) 
        if (otpTtl > 0 ) {
            throw new Error(`otp already sent please wait for ${otpTtl} seconds` , {cause: 400});
        } 

        const maxOtp = await redis_service.get({key : await redis_service.max_otpKey(email)}) 
        if (maxOtp >= 3 ) {
            await redis_service.setValue({key : await redis_service.blocked_otp(email) , value : "1" , ttl : 60})
            throw new Error(`you have reached the maximum number of otp requests please try again after 1 minute` , {cause: 400});
        }
       
       
        const user = await dbservice.findOne({ 
            model:userModel ,
            filter: { email, isConfirmed: { $ne: true } }
            
         })
        if (!user) { 
            throw new Error("email  not exist or already confirmed" , {cause: 400});
            
        }   
        const otp = generateOtp() 
        const hashedOtp = Hash({ plainText : otp.toString() })
        const emailSent = await sendEmail({ 
            to: email ,
            subject: "your otp code is" ,
            html: `<h1>your otp code is : ${otp}</h1>`

        })  
        
        if (!emailSent){
            throw new Error("failed to send verification email" , {cause: 500});
        } 

         await redis_service.setValue({
            key : await redis_service.otpKey(email) ,
            value : hashedOtp  ,
            ttl :  60*2
        }) 
        
const attempts = await redis_service.incr(email)
if (attempts === 1) {
    await redis_service.expire({ key: await redis_service.max_otpKey(email), ttl: 60 * 60 })
}
        
      
        
                successResponse({res ,status: 200 , data : {message : "otp sent successfully✅"}})

    
} 


//=======================signIn=====================================

export const signIn = async (req, res, next) => { 

        const { email, password } = req.body  

         const signupSchema = joi.object({

            
            email : joi.string().required() ,
            password : joi.string().required() 
            
        }).required() 

        const result =  signupSchema.validate(req.body , { abortEarly: false }) 


         
        
        if(result?.error) 
        {
            return res.status(400).json({ message :"validation error" , error : result.error.details[0].message})
        }  


        const user = await dbservice.findOne({
            model:userModel , 
            filter: {
                email,
                 provider: UserProvider.system ,
                 isConfirmed : true
                
            } })
        if (!user) {
            return res.status(400).json({ message: "user not exist or not confirmed yet " })
        }

        if (!Compare(password ,user.password)) {
            return res.status(400).json({ message: "password not match" })
        }  

        let idToken = randomUUID()
        const access_token = generateToken({ payload : { id : user._id } , 
            secretKey :SECRETKEY   ,     
            option : { 
                expiresIn : ACCESS_EXPIRES_IN , 
                jwtid : idToken
             } 
        }) 


        const refresh_token = generateToken({ payload : { id : user._id } , 
            secretKey : REFRESH_SECRETKEY     , 
            option : { expiresIn : REFRESH_EXPIRES_IN 
                , jwtid : idToken
            } 
        })

        

        successResponse({ res , data:{ access_token , refresh_token} })

   
} 

//===============================getProfile==================

export const getProfile = async (req, res, next) => { 
 
      let phone = req.user.phone ? decrypt(req.user.phone) : undefined
      
       
       

        
        successResponse({res , data : {...req.user._doc , phone}})

   
}  


//===============================share Profile==================

export const shareProfile = async (req, res, next) => { 
 
      const { id } = req.params 
      const user = await dbservice.findById({model : userModel , id , options : { select :"-password"}})  


      if (!user) {  
        throw new Error("user not found" , {cause: 404});
      }   



 

      successResponse({res , data : user})

   
}
//===============================update  Profile==================

export const updateProfile = async (req, res, next) => { 
      const { fName , lName , age, gender , phone } = req.body  


      let updateQuery = {}

        if (fName !== undefined) updateQuery.fName = fName
        if (lName !== undefined) updateQuery.lName = lName
        if (age !== undefined) updateQuery.age = age
        if (gender !== undefined) updateQuery.gender = gender
        if (phone !== undefined) 
            {
                updateQuery.phone = encrypt(phone)

            }  
            const user = await dbservice.findOneAndUpdate({model : userModel , filter : { _id : req.user._id} , updateData : updateQuery})

      successResponse({res , data : user})

   
}
//===============================update  password==================

export const updatePassword = async (req, res, next) => { 
      const { oldPassword , newPassword } = req.body  

     if (!Compare( oldPassword , req.user.password)) 
     { 
        throw new Error("old password not match" , {cause: 400});

     } 

     req.user.password = Hash({ plainText : newPassword }) 
          await req.user.save()

     


      successResponse({res , data : req.user})

   
} 
// =================================resetPassword==========================


export const resetPassword = async (req, res, next) => {
    const { email, code, newPassword } = req.body

    const otpValue = await redis_service.get({ key: await redis_service.otpKey(email) })
    if (!otpValue) {
        throw new Error("otp expired or not found", { cause: 400 })
    }

    const isValidOtp = Compare(code.toString(), otpValue)
    if (!isValidOtp) {
        throw new Error("invalid otp", { cause: 400 })
    }

    const user = await dbservice.findOneAndUpdate({
        model: userModel,
        filter: { email, isConfirmed: true },
        updateData: { password: Hash({ plainText : newPassword }) , changeCredentials: new Date() } ,
    })
    if (!user) {
        throw new Error("email not exist or not confirmed yet", { cause: 400 })
    }

    await redis_service.deleteKey({ key: await redis_service.otpKey(email) })

    successResponse({ res, message: "password reset successfully" })
}
// =================================forgetPassword==========================
export const forgetPassword = async (req, res, next) => {
    const { email } = req.body

    const isBlocked = await redis_service.ttl({ key: await redis_service.blocked_otp(email) })
    if (isBlocked > 0) {
        throw new Error(`you blocked and you can resend otp after ${isBlocked} seconds`, { cause: 400 })
    }

    const otpTtl = await redis_service.ttl({ key: await redis_service.otpKey(email) })
    if (otpTtl > 0) {
        throw new Error(`otp already sent please wait for ${otpTtl} seconds`, { cause: 400 })
    }

    const maxOtp = await redis_service.get({ key: await redis_service.max_otpKey(email) })
    if (Number(maxOtp) >= 3) {
        await redis_service.setValue({ key: await redis_service.blocked_otp(email), value: "1", ttl: 60 * 60 })
        throw new Error("you have reached the maximum number of otp requests please try again after 1 hour", { cause: 400 })
    }

    const user = await dbservice.findOne({
        model: userModel,
        filter: { email, isConfirmed: true }
    })
    if (!user) {
        throw new Error("email not exist or not confirmed yet", { cause: 400 })
    }

    const otp = generateOtp()
    const hashedOtp = await Hash({ plainText : otp.toString() })

    const emailSent = await sendEmail({
        to: email,
        subject: "your reset password otp code",
        html: `<h1>your otp code is : ${otp}</h1>`
    })
    if (!emailSent) {
        throw new Error("failed to send verification email", { cause: 500 })
    }

    await redis_service.setValue({
        key: await redis_service.otpKey(email),
        value: hashedOtp,
        ttl: 60 * 2
    })

    const attempts = await redis_service.incr(email)
    if (attempts === 1) {
        await redis_service.expire({ key: await redis_service.max_otpKey(email), ttl: 60 * 60 })
    }

    successResponse({ res, message: "otp sent to your email" })
}

//=======================signUpWithGmail=====================================

export const signUpWithGmail = async (req, res, next) => {
    
const { idToken } = req.body  
 


const client = new OAuth2Client(); 
const ticket = await client.verifyIdToken({
         idToken , 
    audience : GOOGLE_CLIENT_ID })  
const payload = ticket.getPayload() 
const { email , picture , family_name , given_name , email_verified} = payload; 


 const emailExist = await dbservice.findOne({
           model:userModel , 
           filter: { email }
       })   

       let user ; 
       if (!emailExist) {  


         user =  await dbservice.create({
          model:userModel , 
          data: { 
            
            fName:given_name ,
            lName:family_name ,
            email,
            gender : "male",
            profilePicture : picture , 
            isConfirmed : email_verified  ,
            provider : UserProvider.google
            
            
            
            }
        }) 
        return res.status(200).json({ message: "done", user })
    
       }   
       
        const access_token = generateToken({ payload : { id : emailExist._id } , 
            secretKey : "Must@123" , 
            option : { expiresIn : "1y" } 
        })

        successResponse({res , data : access_token })

       
        



}



    // =================================================refreshToken================================

export const refreshToken = async (req, res, next) => { 
 
          const { authorization } = req.body   

     if (!authorization) {
                throw new Error("token not exist" , {cause: 400});
            } 

    const decoded = verifyToken({ token : authorization , secretKey : "refresh@123"})   
     
    if(!decoded?.id) {
        throw new Error("invalid payload token" , {cause: 400});
    }



    const user = await userModel.findOne({ _id: decoded.id })

if (!user) { 
    throw new Error("user not exist" , {cause: 400});
}  
 const access_token = generateToken({ payload : { id : user._id } , 
            secretKey : "Must@123" , 
            option : { expiresIn : "1y" } 
        })
       
       

        
        successResponse({res , data :{access_token}})

   
} 

    // =================================================logout================================


export const logout = async (req, res, next) => {  

    const {flag} = req.query 

    if( flag === "all") 
    {
         req.user.changeCredentials = new Date()
          await req.user.save()
          await redis_service.deleteKey({ key : await redis_service.Keys(await redis_service.getKey(req.user._id)) })
    } 
    else
    { 

        await redis_service.setValue ({
            key :  await redis_service.revokeTokenKey({userId : req.user._id , tokenId : req.decoded.jti})  , 
            value : `${req.decoded.jti}` , 
            ttl :req.decoded.exp -Math.floor(Date.now() / 1000)
        })

            // await dbservice.create({
            //     model : revokeTokenModel , 
            //     data : {
            //         tokenId : req.decoded.jti ,
            //         userId : req.user._id ,
            //         expiredAt : new Date(req.decoded.exp * 1000)
            //     }
            // }) 

    }
     


      successResponse({
        res
         , message :flag =="all" ?
          "logout success from devices" :
         "logout success from this device"
        })

   
}
