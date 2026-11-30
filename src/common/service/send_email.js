import nodemailer from "nodemailer";
import { randomInt } from "crypto"
import { EMAIL, PASSWORD } from "../../../config/config.service.js"



export const sendEmail = async ({
    to,
     subject="hello from sa3ood😎",
     html=`<h1>hello from sa3ood😎</h1>`, 
     attachments=[]}={}) => {


const transporter = nodemailer.createTransport({
service: "Gmail",
  auth: {
    user:EMAIL,
    pass: PASSWORD,
  },
}); 


try {
  const info = await transporter.sendMail({
    from: '"sa3ed" <saeedmohamed2042005@gmail.com>', 
    to, 
    subject,
    html,  
    attachments
  });

  console.log("Message sent: %s", info.accepted); 
  return info.accepted.length > 0 ? true : false 
 
} catch (err) {
  console.error("Error while sending mail:", err);
  return false
}
} 


// export const otp = () => {
//     return Math.floor(Math.random() * 9000000) + 1000000
// }


export const generateOtp = () => randomInt(100000, 1000000)