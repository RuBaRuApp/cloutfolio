// Local preview contains only synthetic data. Never serve the live database here.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import {dashboard} from './admin.mjs'
const db=new DatabaseSync(':memory:')
for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'))
let seed=43
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=1;i<=638;i++){
 const time=new Date(Date.now()-random()**1.45*29*86400000).toISOString()
 const roll=random(),role=random()<.68?'creator':'brand'
 const state=roll<.02?'disabled':roll<.03?'failed':'accepted'
 const name=['rhea','sam','leo','jay','maya','avery','jordan','alex'][i%8]
 db.prepare('INSERT INTO waitlist(email,role,consent,joined_at,welcome_state,message_id) VALUES(?,?,?,?,?,?)').run(name+i+'@example.org',role,'Sample consent',time,state,String(i))
 if(state==='accepted'){
 const add=e=>db.prepare('INSERT INTO mail_events VALUES(?,?,?)').run(String(i),e,time)
 if(roll<.05)add('bounced')
 else if(roll>.06){add('delivered');if(roll>.35)add('opened');if(roll>.8)add('clicked')}
 }
}
db.exec('DELETE FROM waitlist WHERE id%43=0')
const env={RESEND_API_KEY:'demo',WELCOME_FROM:'demo',RESEND_WEBHOOK_SECRET:'demo',DB:{prepare(sql){
 const stmt=db.prepare(sql)
 return {bind(...args){this.args=args;return this},first(){return stmt.get(...this.args||[])},all(){return {results:stmt.all(...this.args||[])}}}
}}}
createServer(async(req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1:8779')
 if(u.pathname==='/logo.png'){res.setHeader('content-type','image/png');return res.end(fs.readFileSync('public/logo.png'))}
 try{
 const out=await dashboard(new Request(u),env,u,(body,status,headers)=>new Response(body,{status,headers}))
 res.writeHead(out.status,Object.fromEntries(out.headers))
 res.end((await out.text()).replace('<div id="sample" hidden>','<div id="sample">'))
 }catch(e){console.error(e);res.writeHead(500);res.end()}
}).listen(8779,'127.0.0.1',()=>console.log('http://127.0.0.1:8779/admin/waitlist'))
