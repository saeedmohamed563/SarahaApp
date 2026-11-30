
 import {checkConnectionDB} from "./DB/connectionDB.js" 
 import { userModel } from "./DB/model/user.model.js" 
 import { userRouter } from "./module/users/user.controller.js"  
 import  { checkConnectionDB_redis } from "./DB/connectionRedis_DB.js"
 import  { redis_client } from "./DB/connectionRedis_DB.js"
 import { messageRouter } from "./module/messages/message.controller.js"
 import { PORT } from "../config/config.service.js" 
import  {rateLimit}  from 'express-rate-limit'
import helmet from "helmet";
 import cors from "cors"
 import express from 'express'
 const app = express()
 const port = PORT
 




const whitList = ["http://localhost:4200", "http://localhost:3000"];
export const bootstrap = async() =>  
 {  
  const limiter =rateLimit({
    windowMs:60*30*1000 ,
    limit:3 ,
    message:"Game Over🤦" ,
    requestPropertyName:"rate_Limit",
    handler:(req, res ,next)=>{
      return res.status(401).json({message:"Game Over"})
    }, 
    // legacyHeaders: false 

  })

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || whitList.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("not allow by cors"));
    }
  },
};
     app.set("case sensetive routing", true)
    
    app.use(cors(corsOptions),
    // limiter, 
    helmet()
    ,express.json())  
    app.get('/', (req, res) => res.json({message: "hello in my saraha app 🤗"})) 
    await checkConnectionDB() 
    await checkConnectionDB_redis() 

    await redis_client.set("name" , "saraha5")

    app.use("/users" , userRouter)  
    app.use("/messages" , messageRouter)
    
    



    app.use("{/*demo}" , (req , res , next )=> {
       throw new Error(`the url ${req.originalUrl} and method: ${req.method} not found ` , {cause : 404});
       
    }) 

    app.use((err , req , res , next) =>{
        res.status(err.cause || 500 ).json({
            message: err.message , 
            statusCode :err.cause || 500 ,
            stack : err.stack  
        })
    })
     app.listen(port, () => console.log(`Example app listening on port ${port}!`))


 }
