import mongoose , { Types } from "mongoose";

const revokeTokenSchema = new mongoose.Schema({

  
tokenId : {
    type : String ,
    required : true , 
    unique : true , 
    trim : true
} , 
   
     userId :  {
        type : mongoose.Schema.Types.ObjectId , 
        ref : "User" , 
        required : true 
     } ,  
     expiredAt : {
        type : Date ,
     }
 
} ,{  
    
    timestamps:true , 
    strict: true , 
    strictQuery: true
} )   

revokeTokenSchema.index({expiredAt : 1} ,   {expireAfterSeconds : 0} )



export const revokeTokenModel = mongoose.models.revokeToken || mongoose.model('revokeToken' ,revokeTokenSchema ) 


