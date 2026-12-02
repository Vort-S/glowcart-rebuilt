import 'server-only';
import {Resend} from 'resend';
export async function sendEmail(to:string,subject:string,html:string){
 if(!process.env.RESEND_API_KEY){console.info('[MAIL STUB]',{to,subject});return;}
 const r=new Resend(process.env.RESEND_API_KEY);await r.emails.send({from:process.env.EMAIL_FROM||'GlowCart <orders@example.com>',to,subject,html});
}
