import{EventEmitter} from "node:events"  


import fs from "fs";
import path from "path";

const otpTemplate = fs.readFileSync(path.resolve("templets.html"), "utf8");



export const eventEmitter = new EventEmitter() 

 export const events_name={
    confirmEmail : "confirmEmail"
 }

eventEmitter.on(events_name.confirmEmail ,  (fn) => {
    Promise.resolve(fn()).catch((err) => console.error(err))

})