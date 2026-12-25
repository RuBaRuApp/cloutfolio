import {base64url} from 'jose'
import {configured} from './welcome.mjs'

const origin='https://cloutfolio.xyz'
const owner='rubaruprimary@gmail.com'
const session='__Host-cloutfolio_otp_session'
const flow='__Host-cloutfolio_challenge'
const ttl=8*3600
const now=()=>Math.floor(Date.now()/1000)
const random=()=>base64url.encode(crypto.getRandomValues(new Uint8Array(32)))
const digest=async value=>base64url.encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))))
const cookie=(key,value,age)=>key+'='+value+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age
const read=(req,key)=>(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(key+'='))?.slice(key.length+1)
const policy={'Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}

function code(){
 const n=new Uint32Array(1)
 do{crypto.getRandomValues(n)}while(n[0]>=4294000000)
 return String(n[0]%1000000).padStart(6,'0')
}
function login(reply,verify=false,message='',status=200){
 const request='<form method="post" action="/admin/auth/request"><label>Admin email<input type="email" name="email" required autocomplete="email" maxlength="254" placeholder="you@example.com"></label><button>Send sign-in code →</button></form>'
 const check='<form method="post" action="/admin/auth/verify"><label>Six-digit code<input class="code" type="text" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required autofocus placeholder="000000"></label><button>Open dashboard →</button></form><a href="/admin/auth/new">Request another code</a>'
 return reply(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Admin sign-in · Cloutfolio</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 70% 10%,#213e33,transparent 60%),#091316;color:#f5fbf9;font:16px/1.55 system-ui;padding:18px}main{width:min(430px,100%);padding:clamp(22px,6vw,40px);border:1px solid #39514a;background:#102022;border-radius:24px;min-width:0}a{color:#c5ff30;text-decoration:none;font-size:14px}img{vertical-align:middle;border-radius:10px}strong{color:white;font-size:24px;letter-spacing:-1px}small{display:block;color:#c5ff30;letter-spacing:2px;font:bold 11px Arial;margin-top:36px}h1{font-size:29px;line-height:1.15;letter-spacing:-1.1px;margin:12px 0}p{color:#bbceca;margin:14px 0 22px}label{font-size:14px}input,button{display:block;border-radius:12px;padding:14px;width:100%;font:16px system-ui}input{color:white;background:#091619;border:1px solid #58716c;margin:6px 0 14px}input:focus{outline:2px solid #bcf953}.code{font:24px monospace;letter-spacing:6px;text-align:center}button{background:#c8ff00;color:#102020;font-weight:650;cursor:pointer;border:0;margin-bottom:14px}footer{font-size:13px;color:#acc3bf;margin-top:24px}[role=alert]{color:#ffe3ab}</style>
<main><a href="/"><img src="/logo.png" width="38" height="38" alt=""> <strong>cloutfolio</strong></a>
<small>ADMIN ACCESS</small><h1>${verify?'Check your inbox':'Waitlist dashboard'}</h1>
<p>${verify?'If the address is authorized, a code is on its way. Enter it here within five minutes.':'Enter your authorized email address to receive a one-time sign-in code.'}</p>
${message?'<p role="alert">'+message+'</p>':''}
${status===503?'':verify?check:request}
<footer>Private workspace · Sessions expire after 8 hours.<br><a href="/">Return to Cloutfolio ↗</a></footer></main></html>`,status,{...policy,'Content-Type':'text/html; charset=utf-8'})
}
async function send(env,otp){
 const text='Your Cloutfolio admin sign-in code is '+otp+'. It expires in five minutes. Never share this code. If you didn’t request it, ignore this email.'
 const html=`<div style="background:#091316;padding:28px 12px;font:16px/1.55 Arial;color:#ecf6ef"><div style="max-width:420px;margin:auto;background:#122525;padding:26px;border-radius:18px"><b style="font-size:22px">cloutfolio</b><p style="color:#a2e6d4;letter-spacing:2px;font-size:12px">ADMIN SIGN-IN</p><h1 style="font-size:24px">Your one-time code</h1><div style="color:#c8ff00;font:bold 32px monospace;letter-spacing:5px">${otp}</div><p>Enter this code in the browser where you requested it. It expires in five minutes.</p><p style="font-size:14px;color:#bcd0cd">Never share this code. If you didn’t request it, ignore this email.</p></div></div>`
 const requestId='admin-otp-'+crypto.randomUUID()
 const body=JSON.stringify({from:env.WELCOME_FROM,to:[owner],subject:'Your Cloutfolio admin sign-in code',text,html})
 for(let attempt=1;attempt<=2;attempt++){
  let res
  try{
   res=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(10000),
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':requestId},body})
  }catch(err){
   console.error('Admin OTP transport error',{attempt,reason:err?.name==='TimeoutError'?'timeout':'fetch_failed'})
   if(attempt===2)throw Error('Delivery failed')
  }
  if(res?.ok)return
  if(res){
   const detail=await res.json().catch(()=>null)
   const name=typeof detail?.name==='string'&&/^[a-z_]{2,60}$/.test(detail.name)?detail.name:'unknown'
   console.error('Admin OTP Resend error',{attempt,status:res.status,name})
   if(attempt===2||res.status<500)throw Error('Delivery failed')
  }
  await new Promise(resolve=>setTimeout(resolve,750))
 }

}
export async function authorize(req,env,url,reply,ctx){
 const db=env.DB,p=url.pathname
 if(url.origin!==origin)return reply('Use https://cloutfolio.xyz/admin/waitlist',403)
 const redirect=(location,value)=>reply(null,303,{...policy,Location:location,'Set-Cookie':value})
 const home='/admin/waitlist'
 if(req.method==='POST'&&req.headers.get('origin')!==origin)return reply('Forbidden',403)
 const sid=read(req,session)
 if(p==='/admin/logout'){
  if(req.method!=='POST')return reply('POST only',405)
  if(sid)await db.prepare("DELETE FROM admin_auth WHERE digest=? AND kind='session'").bind(await digest(sid)).run()
  return redirect(home,cookie(session,'',0))
 }
 const screen=p===home||p===home+'/'
 if(!configured(env))return screen?login(reply,false,'Email sign-in is not configured.',503):reply('Forbidden',403)
 const browser=read(req,flow)
 if(p==='/admin/auth/request'||p==='/admin/auth/verify'){
  if(req.method!=='POST')return reply('POST only',405)
  if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||Number(req.headers.get('content-length'))>1024)return reply('Invalid form',400)
  const form=new URLSearchParams(await req.text())
  if(p.endsWith('/request')){
   const secret=random()
   if(form.get('email')?.trim().toLowerCase()===owner){
    const t=now(),otp=code(),key=await digest(secret)
    await db.prepare('DELETE FROM admin_codes WHERE issued<=?').bind(t-3600).run()
    await db.prepare('DELETE FROM admin_auth WHERE expires<=?').bind(t).run()
    // Enforce the mailbox cooldown and rolling hourly quota in one write.
    const added=await db.prepare(`INSERT INTO admin_codes(challenge,proof,issued)
      SELECT ?,?,? WHERE NOT EXISTS(SELECT 1 FROM admin_codes WHERE issued>?)
      AND (SELECT count(*) FROM admin_codes WHERE issued>?)<5 RETURNING challenge`)
     .bind(key,await digest(secret+':'+otp),t,t-60,t-3600).first()
    if(!added)return login(reply,!!browser,'Wait at least 60 seconds between requests. The limit is five per hour.',429)
    if(browser)await db.prepare('UPDATE admin_codes SET proof=NULL WHERE challenge=?').bind(await digest(browser)).run()
    ctx.waitUntil(send(env,otp).catch(async()=>{
     console.error('Admin sign-in email delivery failed')
     await db.prepare('UPDATE admin_codes SET proof=NULL WHERE challenge=?').bind(key).run()
    }))
   }
   return redirect(home,cookie(flow,secret,300))
  }
  const otp=form.get('code')||''
  if(!browser||!/^\d{6}$/.test(otp))return login(reply,!!browser,'Enter all six digits in the original browser, or request a new code.',400)
  const proof=await digest(browser+':'+otp)
  // Atomically consume the proof or charge a failed attempt. No concurrent replay.
  const won=await db.prepare(`UPDATE admin_codes SET attempts=attempts+1,
    proof=CASE WHEN proof=? THEN 'used' WHEN attempts>=4 THEN NULL ELSE proof END
    WHERE challenge=? AND issued>? AND attempts<5 AND proof IS NOT NULL AND proof!='used'
    RETURNING proof='used' AS ok, attempts`).bind(proof,await digest(browser),now()-300).first()
  if(!won?.ok)return login(reply,!!won&&won.attempts<5,'Incorrect or expired code. Request a new one if needed.',401)
  const next=random()
  await db.prepare("INSERT INTO admin_auth(digest,kind,expires,subject) VALUES(?,'session',?,?)").bind(await digest(next),now()+ttl,owner).run()
  const result=redirect(home,cookie(session,next,ttl))
  result.headers.append('Set-Cookie',cookie(flow,'',0))
  return result
 }
 if(req.method!=='GET')return reply('Method not allowed',405)
 if(p==='/admin/auth/new')return login(reply)
 if(sid&&await db.prepare("SELECT 1 FROM admin_auth WHERE digest=? AND kind='session' AND subject=? AND expires>?").bind(await digest(sid),owner,now()).first())return null
 return screen?login(reply,!!browser):reply('Forbidden',403)
}
