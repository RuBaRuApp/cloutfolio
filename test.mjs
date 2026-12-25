import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import site from './worker.mjs'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_waitlist.sql','utf8'))
db.exec(fs.readFileSync('drizzle/0001_welcome.sql','utf8'))
db.exec(fs.readFileSync('drizzle/0002_delivery.sql','utf8'))
const env={ASSETS:{fetch:r=>new Response(fs.readFileSync('public'+new URL(r.url).pathname.replace(/\/$/,'/index.html')))},WAITLIST_OWNER:'owner@example.org',DB:{prepare(sql){
 const stmt=db.prepare(sql)
 return {bind(...params){this.params=params;return this},run(){stmt.run(...this.params)},all(){return {results:stmt.all(...this.params||[])}},first(){return stmt.get(...this.params||[])}}
}}}
const origin='https://site.example'
const pending=[]
const request=(path,init)=>site.fetch(new Request(origin+path,init),env,{waitUntil:p=>pending.push(p)})
const signup=(role,email='Sample@example.org',consent=true)=>request('/api/waitlist',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({role,email,consent})})
for(const role of ['creator','creator','brand'])assert.equal((await signup(role)).status,200)
for(const args of [['bogus'],['creator','bad'],['brand','foo@example.org',false]])assert.equal((await signup(...args)).status,400)
const admin='/admin/waitlist',csv=admin+'.csv?role='
assert.equal((await request(csv+'all')).status,403)
const headers={'oai-authenticated-user-email':'wrong@example.org','oai-authenticated-user-id':'local'}
assert.equal((await request(csv+'all',{headers})).status,403)
headers['oai-authenticated-user-email']=env.WAITLIST_OWNER
assert.equal((await request(csv+'all',{headers})).status,403)
assert.equal((await request(admin,{headers})).status,403)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM waitlist').get().n,2)
for(const path of ['/','/creator/','/brand/','/journey.js','/creator/audio/','/Aanya-Passport.pdf'])assert.equal((await request(path)).status,200)
console.log('Waitlist and static route checks passed')
assert.equal(pending.length,0)
env.RESEND_API_KEY='mock'
env.WELCOME_FROM='test@example.org'
const sent=[]
globalThis.fetch=async(url,init)=>{
 assert.equal(url,'https://api.resend.com/emails')
 sent.push(JSON.parse(init.body))
 return new Response('{}',{status:sent.length<=2?200:500})
}
for(const role of ['creator','brand','creator'])await signup(role,'welcome@example.org')
await Promise.all(pending)
assert.equal(sent.length,2)
for(const [i,role] of ['creator','brand'].entries()){
 assert.ok(sent[i].subject.includes(role))
 assert.ok(sent[i].html.includes('/'+role+'/'))
 assert.ok(sent[i].text.includes('/unsubscribe/'))
}
const token=db.prepare("SELECT welcome_token FROM waitlist WHERE email='welcome@example.org' AND role='creator'").get().welcome_token
const leave='/unsubscribe/'+token
assert.equal((await request(leave)).status,200)
assert.equal((await request(leave,{method:'POST',headers:{origin}})).status,200)
assert.deepEqual(db.prepare("SELECT role FROM waitlist WHERE email='welcome@example.org'").all().map(r=>r.role),['brand'])
assert.equal((await signup('brand','failure@example.org')).status,200)
await Promise.all(pending)
assert.equal(db.prepare("SELECT welcome_state FROM waitlist WHERE email='failure@example.org'").get().welcome_state,'failed')
console.log('Welcome automation passed with mock delivery')
for(const [i,role] of ['creator','brand'].entries()){
 const {html,text}=sent[i]
 const expected=role==='creator'?['Aanya Mehta','Influence Score','Reputation Score']:['Northstar Studio','CredScore','25/25']
 for(const part of [...expected,'https://cloutfolio.xyz/'+role+'/']){
  assert.ok(html.includes(part)&&text.includes(part))
 }
 const leaveURL=text.match(/https:\/\/cloutfolio\.xyz\/unsubscribe\/[a-f0-9-]{36}/)[0]
 assert.ok(html.includes(leaveURL))
 assert.ok(!sent[1-i].html.includes(leaveURL))
}
const {configured}=await import('./welcome.mjs')
const {vars}=JSON.parse(fs.readFileSync('wrangler.jsonc','utf8'))
assert.equal(vars.PUBLIC_ORIGIN,'https://cloutfolio.xyz')
assert.equal(vars.WELCOME_FROM,'Cloutfolio <welcome@updates.cloutfolio.xyz>')
assert.equal(configured(vars),false)
assert.equal(configured({...vars,RESEND_API_KEY:'mock'}),true)
console.log('Sender configuration passed')
import {dashboard} from './admin.mjs'
import {Webhook} from 'standardwebhooks'
const query=path=>dashboard(new Request(origin+path),env,new URL(origin+path),(body,status,headers)=>new Response(body,{status,headers}))
const stats=async search=>(await query('/admin/data?'+search)).json()
assert.equal((await request('/admin/data')).status,403)
assert.equal((await stats('role=brand')).total,3)
assert.equal((await stats('q=welcome')).total,1)
assert.equal((await stats('')).growth.reduce((n,x)=>n+x.lost,0),1)
db.prepare("INSERT INTO waitlist(email,role,consent) VALUES('=formula@example.org','brand','test')").run()
assert.match(await (await query(csv+'brand')).text(),/"'=formula/)
assert.equal((await query(csv+'bogus')).status,400)
env.RESEND_WEBHOOK_SECRET='whsec_'+Buffer.from(crypto.randomUUID()).toString('base64')
db.prepare("UPDATE waitlist SET message_id='item1' WHERE email='welcome@example.org'").run()
async function emit(type,invalid=false){
 const now=new Date()
 const body=JSON.stringify({type:'email.'+type,created_at:now.toISOString(),data:{email_id:'item1'}})
 const sig=new Webhook(env.RESEND_WEBHOOK_SECRET).sign('event',now,body)
 return request('/api/resend',{method:'POST',body:invalid?body+' ':body,headers:{'svix-id':'event','svix-timestamp':String(Math.floor(+now/1000)),'svix-signature':sig}})
}
assert.equal((await emit('delivered',true)).status,401)
for(const e of ['opened','delivered','delivered','clicked','delivery_delayed'])assert.equal((await emit(e)).status,200)
assert.equal((await stats('status=delivered')).total,1)
assert.equal((await stats('status=clicked')).total,1)
assert.equal((await stats('role=creator&status=opened')).total,0)
assert.equal((await stats('days=7')).mail.find(m=>m.status==='delivered').delivered,1)
assert.equal((await (await query(csv+'brand&status=delivered')).text()).trim().split('\n').length,2)
console.log('Dashboard, CSV, access and signed event checks passed')

// Isolated admin OTP flow with a simulated Resend endpoint.
for(const name of ['0003_admin_auth','0004_admin_codes'])db.exec(fs.readFileSync('drizzle/'+name+'.sql','utf8'))
const host='https://cloutfolio.xyz'
const call=(path,init)=>site.fetch(new Request(host+path,init),env,{waitUntil:p=>pending.push(p)})
const post=(action,fields,cookie='',origin=host)=>call('/admin/'+action,{method:'POST',headers:{cookie,origin},body:new URLSearchParams(fields)})
const owner='rubaruprimary@gmail.com'
const issue=(email=owner,cookie='')=>post('auth/request',{email},cookie)
const verify=(code,cookie)=>post('auth/verify',{code},cookie)
const jar=r=>r.headers.get('set-cookie').split(';')[0]
const get=(path,cookie)=>call(path,{headers:{cookie}})
const mails=[]
globalThis.fetch=async(url,opts)=>{
 assert.equal(url,'https://api.resend.com/emails')
 assert.equal(opts.redirect,'manual')
 const mail=JSON.parse(opts.body)
 assert.deepEqual(mail.to,[owner])
 mails.push(mail)
 return Response.json({id:'test'})
}
const loginPage=await call(admin)
assert.match(await loginPage.text(),/Send sign-in code/)
assert.equal(loginPage.headers.get('referrer-policy'),'same-origin')
assert.equal((await post('auth/request',{email:owner},'','null')).status,403)
assert.equal((await call('/admin/data')).status,403)
assert.equal((await post('auth/request',{email:owner},'','https://other.example')).status,403)
assert.equal((await issue('someone@example.org')).status,303)
assert.equal(mails.length,0)
const advance=n=>db.exec('UPDATE admin_codes SET issued=issued-'+n)
async function begin(cookie=''){
 const res=await issue(owner,cookie)
 assert.equal(res.status,303)
 assert.match(res.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/)
 const otp=mails.at(-1).text.match(/\d{6}/)[0]
 assert.ok(mails.at(-1).html.includes(otp))
 return {cookie:jar(res),otp}
}
const a=await begin()
assert.equal((await issue()).status,429)
assert.equal((await verify(a.otp,'fake=1')).status,400)
assert.equal((await verify(a.otp,'__Host-cloutfolio_challenge=fake')).status,401)
const both=await Promise.all([verify(a.otp,a.cookie),verify(a.otp,a.cookie)])
assert.deepEqual(both.map(r=>r.status).sort(),[303,401])
const sid=jar(both.find(r=>r.status===303))
assert.equal((await get(admin,sid)).headers.get('referrer-policy'),'same-origin')
for(const path of [admin,'/admin/data',csv+'all'])assert.equal((await get(path,sid)).status,200)
assert.equal((await post('logout',{},sid,'https://other.example')).status,403)
assert.equal((await post('logout',{},sid)).status,303)
assert.equal((await get(csv+'all',sid)).status,403)
advance(61)
const b=await begin()
for(let i=0;i<5;i++)assert.equal((await verify(b.otp==='000000'?'111111':'000000',b.cookie)).status,401)
assert.equal((await verify(b.otp,b.cookie)).status,401)
advance(61)
const c=await begin()
advance(301)
assert.equal((await verify(c.otp,c.cookie)).status,401)
const d=await begin()
advance(61)
const e=await begin(d.cookie)
assert.equal((await verify(d.otp,d.cookie)).status,401)
const last=jar(await verify(e.otp,e.cookie))
db.exec('UPDATE admin_auth SET expires=0')
assert.equal((await get('/admin/data',last)).status,403)
advance(61)
assert.equal((await issue()).status,429)
assert.equal(mails.length,5)
advance(3601)
await begin()
await Promise.all(pending)
console.log('Resend OTP recipient, limits, browser binding, replay, expiry, logout and admin gates passed')
advance(3601)
const logs=[],requests=[]
const originalError=console.error
try{
 console.error=(...args)=>logs.push(args)
 globalThis.fetch=async(url,opts)=>{
  requests.push(opts)
  return requests.length===1?new Response('temporary',{status:503}):Response.json({id:'ok'})
 }
 const res=await issue()
 await Promise.all(pending)
 assert.equal(requests.length,2)
 assert.equal(requests[0].headers['Idempotency-Key'],requests[1].headers['Idempotency-Key'])
 assert.equal(requests[0].body,requests[1].body)
 const retryCode=JSON.parse(requests[0].body).text.match(/\d{6}/)[0]
 assert.equal((await verify(retryCode,jar(res))).status,303)
 advance(61)
 globalThis.fetch=async(url,opts)=>{
  requests.push(opts)
  return Response.json({name:'validation_error',message:'private diagnostic data'},{status:403})
 }
 await issue()
 await Promise.all(pending)
 assert.equal(requests.length,3)
 assert.equal(db.prepare('SELECT proof FROM admin_codes ORDER BY issued DESC LIMIT 1').get().proof,null)
 assert.match(JSON.stringify(logs),/validation_error/)
 assert.ok(!JSON.stringify(logs).includes('private diagnostic data'))
 assert.ok(!JSON.stringify(logs).includes(owner))
}finally{console.error=originalError}
console.log('OTP retry, rejection and redacted logs passed')
