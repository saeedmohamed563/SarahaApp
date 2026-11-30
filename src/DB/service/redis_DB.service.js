import { redis_client } from "../connectionRedis_DB.js";

//=====================revokeTokenKey===============
export const revokeTokenKey = async ({ userId, tokenId } = {}) => {
    return `revoke_token:${userId}:${tokenId}`
}

//=====================getKey===============
export const getKey = async (userId) => {
    return `revoke_token:${userId}`
}

//=====================otpKey===============
export const otpKey = async (email) => {
    return `otp:${email}`
}

//=====================max_otpKey===============
export const max_otpKey = async (email) => {
    return `max_otp:${email}`
}

//=====================blocked_otp===============
export const blocked_otp = async (email) => {
    return `blocked_otp:${email}`
}

//=====================setValue===============
export const setValue = async({key , value , ttl} = {}) =>{  
    try { 
        value = typeof value == "string" ? value: JSON.stringify(value)
   return ttl ?    await redis_client.set(key ,  value , {EX : ttl}) : await redis_client.set(key ,  value)
        
    } catch (error) {
        console.log(error , "\n redis setValue is failed");
        
    }

}

//=====================update===============
export const update = async({key , value , ttl} = {}) =>{  
try {  
    if(! await redis_client.exists(key)) return 0 
        return setValue({key , value , ttl})
        
    } catch (error) {
        console.log(error , "\n redis updateValue is failed");
        
    }

} 

//=====================get===============
export const get = async({key , value , ttl} = {}) =>{  
try {  
       try { 
        return JSON.parse( await redis_client.get(key))

       } catch (error) {
         return await redis_client.get(key)
       }
        
    } catch (error) {
        console.log(error , "\n redis getValue is failed");
        
    }

}

//=====================ttl===============
export const ttl = async({key , value , ttl} = {}) =>{  
try {  
    
                 return await redis_client.ttl(key)
    } 
    catch (error) {
        console.log(error , "\n redis ttl is failed");
        
    }

} 


//=====================exists===============
export const exists = async({key , value , ttl} = {}) =>{  
try {  
    
                 return await redis_client.exists(key)
    } 
    catch (error) {
        console.log(error , "\n redis exists is failed");
        
    }

} 


//=====================expire===============
export const expire = async({key , value , ttl} = {}) =>{  
try {  
    
                 return await redis_client.expire(key , ttl)
    } 
    catch (error) {
        console.log(error , "\n redis expire is failed");
        
    }

} 


//=====================deleteKey===============
export const deleteKey = async({key , value , ttl} = {}) =>{  
try {  
    if(!key?.length) return 0
     return await redis_client.del(key)
    } 
    catch (error) {
        console.log(error , "\n redis delete key is failed");
        
    }

} 

// keys الكود دا دالة اسمها 
// Redis بتدوّر في 
// keys على كل الـ 
// معين pattern اللي بتبدأ بـ  .
//=====================Keys===============
export const Keys = async (pattern) =>{   
try {  
   
     return await redis_client.keys(`${pattern}*`)
    } 
    catch (error) {
        console.log(error , "\n redis get keys is failed");
        
    }

}

//=====================incr===============
export const incr = async (email) =>{   
try {  
   
     return await redis_client.incr(await max_otpKey(email))
    } 
    catch (error) {
        console.log(error , "\n redis incr is failed")} 

    }