 import bcrypt from "bcrypt"


 export const Hash = ({plainText , salt_round= process.env.SALT_ROUND} )=> { 

    return  bcrypt.hashSync(plainText , Number(salt_round));  // salt rounds = 5 w cost factor = 5 Sync: يعني العملية synchronous، بتوقف التنفيذ لحد ما تخلص.

 }
 export const Compare = (plainText, hashedText)=> { 

    return  bcrypt.compareSync(plainText , hashedText);

 }