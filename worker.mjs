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
function cell(value){
 const safe=/^[=+@-]/.test(value)?"'"+value:value
 return '"'+safe.replaceAll('"','""')+'"'
}
async function admin(req,env,url){
 if(req.method!=='GET')return reply('Method not allowed',405)
 const csv=url.pathname.endsWith('.csv')
 if(!await owner(req,env))return reply('Cloudflare Access required',403)
 const db=env.DB
 if(!csv){
  const {results}=await db.prepare('SELECT role,count(*) AS n FROM waitlist GROUP BY role').all()
  const counts={creator:0,brand:0}
  for(const {role,n} of results)counts[role]=n
  counts.all=counts.creator+counts.brand
  const failed=await db.prepare("SELECT count(*) AS n FROM waitlist WHERE welcome_state='failed'").first()
  return page('<p>Welcome emails · '+(configured(env)?'Configured':'Paused · sender setup required')+' · '+failed.n+' failed</p><p>Download CSV · One row per email and role, including consent and UTC signup time.</p>'+[['creator','Creators'],['brand','Brands & agencies'],['all','All subscriptions']].map(([key,name])=>'<a href="/admin/waitlist.csv?role='+key+'">'+name+' · '+counts[key]+'<span>CSV ↓</span></a>').join(''))
 }
 const role=url.searchParams.get('role')
 if(![...roles,'all'].includes(role))return reply('Invalid role',400)
 const last=await db.prepare('SELECT COALESCE(MAX(id),0) AS id FROM waitlist').first()
 const rows=['email,role,joined_at_utc,consent']
 let cursor=0
 while(cursor<last.id){
  const {results}=await db.prepare("SELECT id,email,role,joined_at,consent FROM waitlist WHERE id>? AND id<=? AND (?='all' OR role=?) ORDER BY id LIMIT 500").bind(cursor,last.id,role,role).all()
  for(const r of results){rows.push([r.email,r.role,r.joined_at,r.consent].map(cell).join(','));cursor=r.id}
  if(results.length<500)break
 }
 return reply(rows.join('\r\n')+'\r\n',200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="cloutfolio-'+role+'.csv"'})
}
export default {async fetch(req,env,ctx){
 const url=new URL(req.url),p=url.pathname
 try{
  if(/^\/unsubscribe\/[a-f0-9-]{36}$/.test(p))return await unsubscribe(req,env,url,page,reply)
  if(p==='/api/waitlist')return await signup(req,env,url,ctx)
  if(['/admin/waitlist','/admin/waitlist/','/admin/waitlist.csv'].includes(p))return await admin(req,env,url)
  if(!['GET','HEAD'].includes(req.method))return reply('Method not allowed',405)
  return env.ASSETS.fetch(req)
 }catch{return reply('Temporarily unavailable',503)}
}}
