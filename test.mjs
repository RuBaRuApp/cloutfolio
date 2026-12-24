import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import site from './worker.mjs'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_waitlist.sql','utf8'))
db.exec(fs.readFileSync('drizzle/0001_welcome.sql','utf8'))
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
