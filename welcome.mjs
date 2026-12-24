import {welcome} from './template.mjs'
const siteHome='https://cloutfolio.xyz'
function configured(env){return Boolean(env.RESEND_API_KEY && env.WELCOME_FROM)}
async function deliver(env,email,role,token){
 const home=env.PUBLIC_ORIGIN?new URL(env.PUBLIC_ORIGIN).origin:siteHome
 const message=welcome(role,token,home)
 let state='failed',messageId=null
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'welcome-'+token},
    body:JSON.stringify({from:env.WELCOME_FROM,to:[email],...message}),
    signal:AbortSignal.timeout(8000)
   })
   if(response.ok){
    state='accepted'
    const data=await response.json().catch(()=>null)
    messageId=data?.id??null
    break
   }
   if(response.status<500)break
  }catch{}
 }
 await env.DB.prepare('UPDATE waitlist SET welcome_state=?,message_id=? WHERE welcome_token=?').bind(state,messageId,token).run()
}
async function unsubscribe(req,env,url,page,reply){
 const token=url.pathname.split('/').pop()
 if(req.method==='GET')return page('<p>Remove this address from the waitlist linked in your email?</p><form method="post"><button style="padding:14px;background:#c8ff00;border:0;border-radius:20px">Unsubscribe</button></form>')
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return reply('Forbidden',403)
 await env.DB.prepare('DELETE FROM waitlist WHERE welcome_token=?').bind(token).run()
 return page('<p>This subscription is no longer active. Your other waitlist preferences have not changed.</p>')
}

export {welcome,configured,deliver,unsubscribe}
