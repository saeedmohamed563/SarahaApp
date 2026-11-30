import mongoose , { Types } from "mongoose";
import { UserGender, UserProvider , UserRoles} from "../../enums/user.enum.js";

const userSchema = new mongoose.Schema({

    fName:{
        type : String ,  
        required : true , 
        minlength: 2 , 
        maxlength: 10 , 
        trim : true  

    } , 
    lName:{
        type : String ,  
        required : true , 
        minlength: 2 , 
        maxlength: 10 , 
        trim : true  

    }  , 
    email: { 

        type:String , 
        required: true , 
        unique: true , 
        trim: true
 
    } , 

    password : {

        type:String , 
        required: function(){ 
            return this.provider === UserProvider.system 
        } , 
        trim: true 
    }  , 
     phone : {

        type:String , 
        trim: true 
    } ,

    age : { 
        type : Number ,  
         required: function(){ 
            return this.provider === UserProvider.system 
        }  , 
         min : 18 , 
         max : 60 

    } , 
    
    gender : {

        type : String ,
        enum:Object.values(UserGender), 
        default : UserGender.male
    } 
    ,

    provider : {  // هو عامل signup منين من جوجل ولا من الأبلكيشن 
        type : String ,
        enum:Object.values(UserProvider) , 
        default : UserProvider.system



    } , 
    isConfirmed: {
        type: Boolean 
        
    }  ,
     profilePicture :  { 
        type :String
     } ,  
     coverImage : [String] ,
    
    role : {

        type : String ,
        enum:Object.values(UserRoles), 
        default : UserRoles.user
    }  ,
     changeCredentials: {
    type: Date,
    default: Date.now
} 
,
messages:[{
    content:{type:String , required:true , trim:true} ,
}]
 
} ,{  
    toJSON : {virtuals:true }  ,
    toObject : {virtuals:true }  ,
    timestamps:true , 
    strict: true , 
    strictQuery: true
} )  


userSchema.virtual("fullName")
// // .set(function(v){  
// //     const [ fName , lName ] = v.split(" ") 

// //     this.set({fName , lName })


// })
.get(function(){

     return this.fName + ' ' + this.lName
})


export const userModel = mongoose.models.User || mongoose.model('User' ,userSchema ) 


