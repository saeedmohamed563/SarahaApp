import { createClient } from "redis"
import { REDIS_URL } from "../../config/config.service.js";

export const redis_client = createClient({
  url: REDIS_URL
}); 


export const checkConnectionDB_redis = async() => 
  {
    try {
      await redis_client.connect()
      console.log("redis connected successfully");
      
    } catch (error) { 
      console.log(error , "\nredis connection faild");
      
      
    }
 
  } 