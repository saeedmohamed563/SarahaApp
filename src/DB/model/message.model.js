import mongoose , { Types } from "mongoose";

const messageSchema = new mongoose.Schema({

    content:{
        type : String ,  
        required : true , 
        minlength: 2 , 
        maxlength: 10000 , 
        trim : true  

    } ,   
// الشخص اللي بيتبعتله الرساله  
    userId : {
        type: Types.ObjectId ,
        ref: "User" ,
        required : true

    } , 





 images:[],
 
},
{  
    timestamps:true , 
    strict: true , 
    strictQuery: true,
    toJSON : {virtuals:true }  ,
    toObject : {virtuals:true }  ,
} )  


messageSchema.virtual("fullName")
// // .set(function(v){  
// //     const [ fName , lName ] = v.split(" ") 

// //     this.set({fName , lName })


// })
.get(function(){

     return this.fName + ' ' + this.lName
})


export const messageModel = mongoose.models.message || mongoose.model('message' ,messageSchema ) 


