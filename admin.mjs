import {Webhook} from 'standardwebhooks'
import {configured} from './welcome.mjs'
import {shell} from './dashboard.mjs'

const kinds=['delivered','delivery_delayed','failed','bounced','complained','opened','clicked','suppressed']
export async function events(req,env,reply){
 if(req.method!=='POST')return reply('POST only',405)
 if(!env.RESEND_WEBHOOK_SECRET)return reply('Not configured',503)
 if(Number(req.headers.get('content-length'))>262144)return reply('Too large',413)
 let payload
 try{
  const headers=Object.fromEntries(['id','signature','timestamp'].map(k=>['webhook-'+k,req.headers.get('svix-'+k)]))
  payload=new Webhook(env.RESEND_WEBHOOK_SECRET).verify(await req.text(),headers)
 }catch{return reply('Invalid signature',401)}
 const kind=payload?.type?.replace(/^email\./,'')
 if(!kinds.includes(kind))return reply('Ignored')
 const id=payload.data?.email_id
 if(typeof id!=='string'||!id||id.length>128||!Number.isFinite(Date.parse(payload.created_at)))return reply('Invalid event',400)
 // First event per message and kind. Delivery can arrive before the send response.
 await env.DB.prepare('INSERT OR IGNORE INTO mail_events VALUES(?,?,?)').bind(id,kind,new Date(payload.created_at).toISOString()).run()
 return reply('OK')
}

const statuses=['accepted','pending','disabled','failed','delivered','bounced','complained','delayed','suppressed','unknown']
const source=`WITH activity AS (SELECT message_id,
 ${kinds.map(k=>"max(event='"+k+"') AS "+k).join(',')}
 FROM mail_events GROUP BY message_id),
 members AS (SELECT w.id,w.role,w.email,w.joined_at,w.consent,w.welcome_state,
 coalesce(a.opened,0) AS opened,coalesce(a.clicked,0) AS clicked,coalesce(a.delivered,0) AS delivered,
 CASE WHEN a.complained THEN 'complained' WHEN a.bounced THEN 'bounced'
 WHEN a.suppressed THEN 'suppressed' WHEN a.failed THEN 'failed' WHEN a.delivered THEN 'delivered'
 WHEN a.delivery_delayed THEN 'delayed' ELSE coalesce(w.welcome_state,'unknown') END AS status
 FROM waitlist w LEFT JOIN activity a ON w.message_id=a.message_id)`
const cell=v=>'"'+(/^[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"'
export async function dashboard(req,env,url,reply){
 if(req.method!=='GET')return reply('GET only',405)
 const csv=url.pathname.endsWith('.csv')
 if(!csv&&url.pathname!=='/admin/data'){
  const nonce=crypto.randomUUID()
  return reply(shell(nonce),200,{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'same-origin',
   'Content-Security-Policy':"default-src 'none'; connect-src 'self'; img-src 'self'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; frame-ancestors 'none';base-uri 'none'"})
 }
 const q=url.searchParams,role=q.get('role')||'all',status=q.get('status')||'all'
 const range=q.get('days')||'all',search=(q.get('q')||'').trim().slice(0,254)
 if(!['all','creator','brand'].includes(role)||!['all',...statuses,'opened','clicked'].includes(status)||!['7','30','90','all'].includes(range))return reply('Invalid filter',400)
 const from=range==='all'?'':new Date(Date.now()-(Number(range)-1)*86400000).toISOString().slice(0,10)
 const where=" WHERE joined_at>=? AND (?='all' OR role=?) AND instr(lower(email),lower(?))>0 AND "+
  (['opened','clicked'].includes(status)?status+"=1":"(?='all' OR status=?)")
 const args=[from,role,role,search,...(['opened','clicked'].includes(status)?[]:[status,status])]
 const db=env.DB
 const list=source+' SELECT id,email,role,joined_at,consent,status,opened,clicked,delivered FROM members'+where
 if(csv){
  const lines=['email,role,joined_at_utc,consent,welcome_status,delivery_confirmed,open_recorded,click_recorded']
  let cursor=0
  do{
   const {results}=await db.prepare(list+' AND id>? ORDER BY id LIMIT 1000').bind(...args,cursor).all()
   for(const r of results){
    lines.push([r.email,r.role,r.joined_at,r.consent,r.status,r.delivered,r.opened,r.clicked].map(cell).join(','))
    cursor=r.id
   }
   if(results.length<1000)break
  }while(true)
  return reply(lines.join('\r\n')+'\r\n',200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="cloutfolio-'+role+'-'+new Date().toISOString().slice(0,10)+'.csv"'})
 }
 const total=(await db.prepare(source+' SELECT count(*) AS n FROM members'+where).bind(...args).first()).n
 const page=Math.min(Math.max(1,Math.floor(Number(q.get('page'))||1)),Math.max(1,Math.ceil(total/15)))
 const {results:rows}=await db.prepare(list+' ORDER BY id DESC LIMIT 15 OFFSET ?').bind(...args,(page-1)*15).all()
 const data={rows:rows.map(({email,role,joined_at,status,opened,clicked})=>({email,role,joined_at,status,opened,clicked})),total,page}
 if(q.get('list')!=='1'){
  data.growth=(await db.prepare(`SELECT substr(joined_at,1,10) AS day,role,count(*) AS n,0 AS lost FROM waitlist WHERE joined_at>=? GROUP BY day,role
    UNION ALL SELECT signup_day,role,sum(count),sum(count) FROM departures WHERE signup_day>=? GROUP BY signup_day,role ORDER BY day`).bind(from,from).all()).results
  data.mail=(await db.prepare(source+` SELECT status,count(*) AS n,sum(delivered) AS delivered,sum(opened) AS opened,sum(clicked) AS clicked,sum(welcome_state='accepted') AS accepted FROM members WHERE joined_at>=? GROUP BY status`).bind(from).all()).results
  data.sending=configured(env)
  data.tracking=!!env.RESEND_WEBHOOK_SECRET
  data.today=new Date().toISOString().slice(0,10)
 }
 return reply(JSON.stringify(data),200,{'Content-Type':'application/json'})
}
