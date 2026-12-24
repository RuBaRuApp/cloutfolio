import {dashboard,events} from './admin.mjs'
import {configured,deliver,unsubscribe} from './welcome.mjs'
import {createRemoteJWKSet,jwtVerify} from 'jose'
let keys
async function owner(req,env){
 const token=req.headers.get('Cf-Access-Jwt-Assertion')
 const issuer=env.ACCESS_ISSUER
 if(!token||!env.ACCESS_AUD||!env.WAITLIST_OWNER||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer))return false
 try{
  keys??=createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'))
  const {payload}=await jwtVerify(token,keys,{issuer,audience:env.ACCESS_AUD,algorithms:['RS256'],requiredClaims:['exp','email']})
  return payload.email.toLowerCase()===env.WAITLIST_OWNER.toLowerCase()
 }catch{return false}
}
const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"}
const reply=(body,status=200,headers={})=>new Response(body,{status,headers:{...privateHeaders,...headers}})
const page=html=>reply(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Waitlist · Cloutfolio</title>
<style>body{background:#0b1216;color:white;font:16px/1.6 system-ui;margin:10vh auto;padding:20px;max-width:640px}a{color:#c8ff00}main a{display:flex;justify-content:space-between;background:#152329;padding:18px;border-radius:14px;margin:12px 0;text-decoration:none}main a:hover{outline:1px solid}p{color:#bbcccf}</style>
<a href="/">← Cloutfolio</a><h1>Launch waitlist</h1><main>${html}</main></html>`,200,{'Content-Type':'text/html; charset=utf-8'})
const roles=['creator','brand']
const consentText='Send me launch news and early access invitations.'
async function signup(req,env,url,ctx){
 if(req.method!=='POST')return reply('Method not allowed',405)
 if(req.headers.get('Origin')!==url.origin)return reply('Forbidden',403)
 if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply('JSON required',415)
 if(Number(req.headers.get('content-length'))>2048)return reply('Too large',413)
 const reader=req.body?.getReader()
 let size=0,body='',decoder=new TextDecoder()
 while(reader){
  const {done,value}=await reader.read()
  if(done)break
  if((size+=value.length)>2048){await reader.cancel();return reply('Too large',413)}
  body+=decoder.decode(value,{stream:true})
 }
 let data
 try{data=JSON.parse(body+decoder.decode())}catch{return reply('Invalid request',400)}
 const email=typeof data?.email==='string'?data.email.trim().toLowerCase():''
 const [local,domain]=email.split('@')
 if(!roles.includes(data?.role)||data?.consent!==true||email.length>254||!domain||local.length>64||
 !/^[a-z0-9!#$%&'*+/=?^_{}|~.-]+@[a-z0-9.-]+$/.test(email)||local.startsWith('.')||local.endsWith('.')||email.includes('..')||
 !domain.includes('.')||domain.split('.').some(label=>!label||label.length>63||label.startsWith('-')||label.endsWith('-')))return reply('Invalid signup',400)
 const token=crypto.randomUUID()
 const active=configured(env)
 const added=await env.DB.prepare('INSERT INTO waitlist(email,role,consent,welcome_token,welcome_state) VALUES(?,?,?,?,?) ON CONFLICT(role,email) DO NOTHING RETURNING id').bind(email,data.role,consentText,token,active?'pending':'disabled').first()
 if(added && active)ctx.waitUntil(deliver(env,email,data.role,token))
 return Response.json({ok:true},{headers:privateHeaders})
}
export default {async fetch(req,env,ctx){
 const url=new URL(req.url),p=url.pathname
 try{
  if(/^\/unsubscribe\/[a-f0-9-]{36}$/.test(p))return await unsubscribe(req,env,url,page,reply)
  if(p==='/api/waitlist')return await signup(req,env,url,ctx)
  if(p==='/api/resend')return await events(req,env,reply)
  if(['/admin/waitlist','/admin/waitlist/','/admin/waitlist.csv','/admin/data'].includes(p)){
   if(!await owner(req,env))return reply('Cloudflare Access required',403)
   return await dashboard(req,env,url,reply)
  }
  if(!['GET','HEAD'].includes(req.method))return reply('Method not allowed',405)
  return env.ASSETS.fetch(req)
 }catch{return reply('Temporarily unavailable',503)}
}}
