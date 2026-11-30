import joi from "joi";
import { Types } from "mongoose";

export const general_rules = {
  id: joi.string().custom((value, helper) => {
    const isValid = Types.ObjectId.isValid(value)
    return isValid ? value : helper.message("invalid user id")
  }),

  password: joi.string().pattern(new RegExp(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)).messages({
    "string.pattern.base": "password must be at least 8 characters and contain uppercase, lowercase and a number"
  }),

  file: joi.object({
    fieldname: joi.string().required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    destination: joi.string().required(),
    filename: joi.string().required(),
    path: joi.string().required(),
    size: joi.number().required()
  }).required().messages({
    "any.required": "file is required"
  })
}