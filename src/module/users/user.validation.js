import joi from "joi";  
import {UserGender} from "../../enums/user.enum.js"
import { now, Types } from "mongoose";
import { general_rules } from "../../common/utils/generalRules.js";
 








// =====================signupSchema====================

export const signupSchema = {
    body : joi.object({
    fName: joi.string().required(),
    lName: joi.string().required(),
    email: joi.string().email().required(),
    password: joi.string().required().regex(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/), 
    confirmPassword: joi.string().valid(joi.ref("password")).required(), 
    gender : joi.string().valid(UserGender.male , UserGender.female).required() , 
    age :joi.number().min(18).max(60).integer().positive().multiple(3).required() , 
    phone : joi.string().required()
    
    
  }).required() , 

 
//   files: joi.object({
//     image:joi.array().items(
//     general_rules.file.required()
// ).required().messages({
//     "any.required": "file is required"
// }).length(1).required() ,  

// images:joi.array().items(
//    general_rules.file.required()
// ).required().messages({
//     "any.required": "file is required"
// }).max(5).required()
//   }).required()
}  



// =====================updateSchema===========================

export const updateSchema = {
    body : joi.object({
    fName: joi.string(),
    lName: joi.string(),
    confirmPassword: joi.string().valid(joi.ref("password")), 
    gender : joi.string().valid(UserGender.male , UserGender.female) , 
    age :joi.number().min(18).max(60).integer().positive().multiple(3) , 
    phone : joi.string()
    
    
  }).required() , 

 
}



// =====================signinSchema===================

export const signinSchema = 
{
  body : joi.object({
    email: joi.string().required(),
    password: joi.string().required(),
  })
  .required()};  

// =====================confirmEmailSchema===================

export const confirmEmailSchema = 
{
  body : joi.object({
    email: joi.string().required(),
    otp: joi.string().length(6).pattern(/^[0-9]{6}$/).required(),
  })
  .required()};  



// =====================updatePasswordSchema==================
export const updatePasswordSchema = 
{
  body : joi.object({
    
    oldPassword: general_rules.password.required(), 
    newPassword: general_rules.password.required(),
    confirmNewPassword: joi.string().valid(joi.ref("newPassword")).required()
  })
  .required()}; 











// =====================idSchema========================

// دي سكيما تحقق 
// (validation)
//  بمكتبة Joi
// ، وظيفتها تتأكد إن الـ 
// id اللي جاي في الـ URL params 
// هو MongoDB ObjectId
//  صحيح 
// قبل ما الطلب يوصل للـ controller.
export const idSchema = 
{
  params : joi.object({
    id: general_rules.id.required(),
  })
  .required()}; 




export const logoutSchema = 
{
  query : joi.object({
    flag: joi.string().valid("all", "single" ,"same"),
  })
  .required()};
 

