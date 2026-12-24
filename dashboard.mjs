export function shell(nonce){
return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Waitlist · Cloutfolio</title><style>
*{box-sizing:border-box}body{margin:0;color:#152522;background:#f4f6f4;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
header{background:#101c1c;color:#fff}nav,main{width:min(1180px,94%);margin:auto}nav,.row,.tools,.brand,.tags,.chip{display:flex;align-items:center;gap:12px}nav,.row{justify-content:space-between;flex-wrap:wrap}nav{padding:17px 0}.brand{font-size:23px;font-weight:700;letter-spacing:-1px;gap:7px}.brand img{border-radius:8px}.brand span{font-size:12px;letter-spacing:0;color:#ccdbd6;border-left:1px solid #4c6059;margin-left:9px;padding-left:14px;font-weight:500}a{color:inherit;text-decoration:none}nav>a:last-child{color:#d7e3de;font-size:13px}
main{padding:32px 0 48px}h1,h2,p{margin:0}h1{font-size:32px;letter-spacing:-1.3px}h2{font-size:18px;letter-spacing:-.5px}.sub,small{color:#61736f;font-size:13px}small{display:block}button,select,input,.btn{font:inherit;color:inherit;background:white;border:1px solid #d6dfdb;border-radius:10px;padding:10px 13px;cursor:pointer;min-height:41px}input{cursor:text;min-width:0}button:hover,.btn:hover,select:hover{border-color:#498672}button:disabled{opacity:.45;cursor:default}.lime{background:#c5f830;border-color:#b9ec2f;font-weight:650}.tools{flex-wrap:wrap;gap:8px}
.cards,.panels{display:grid;gap:16px;margin:22px 0 16px;grid-template-columns:repeat(4,minmax(0,1fr))}.panels{grid-template-columns:1.85fr 1fr;margin:0 0 16px}
section,.stat{background:white;border:1px solid #dfe6e2;border-radius:18px;padding:22px;min-width:0;box-shadow:0 2px 3px #12271c04}
.stat:first-child{background:#122422;color:white;border-color:#122422}.stat:first-child small{color:#c5d4cc}.stat:first-child strong{color:#cbff36}
.stat strong{display:block;font-size:36px;letter-spacing:-1.3px;margin:4px 0}.stat .row{font-weight:600}.dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:#187462}.d2{background:#9974de}.tags{font-size:12px}.tags span{white-space:nowrap}
#plot{margin:12px 0 4px;position:relative}svg{display:block;width:100%;overflow:visible}svg text{font:12px Arial;fill:#667b73}#tip{min-height:23px;color:#47685f;font-size:13px}.bar:hover,.bar:focus{stroke:#101c1c;stroke-width:1.6px;outline:none}
#summary{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin:17px 0}
.metric{padding:9px 0;border-top:1px solid #e4eae7}.metric b{font-size:22px;display:block}.metric span{color:#526560;font-size:13px}
.pill{font-size:12px;border-radius:20px;padding:4px 9px;white-space:nowrap;font-weight:550;background:#edf0f2;color:#56636b;display:inline-block}.delivered,.creator,.on{background:#def6eb;color:#12664c}.brandtag{background:#f0eaff;color:#7141af}.accepted{background:#e4efff;color:#245fa1}.failed,.bounced,.complained,.suppressed{background:#ffe8e2;color:#a33020}.delayed,.pending,.off{color:#90510d;background:#fff0d4}
#filters{margin:18px 0 12px}#filters input{flex:1}table{width:100%;border-collapse:collapse;text-align:left}th{background:#f4f7f5;font-size:12px;color:#536760;font-weight:600}td,th{padding:13px 12px}td{border-bottom:1px solid #e9eeec}td:first-child{overflow-wrap:anywhere;font-weight:550}.table{overflow:auto}#pages{margin-top:16px}.muted{color:#697b75}#error{color:#9c301c}#error:not(:empty){padding:15px;background:#ffe7de;margin:12px 0}#sample{background:#d3ff58;color:#17251b;padding:8px;text-align:center;font-weight:bold}#foot{margin-top:16px}summary{cursor:pointer}details{font-size:13px;color:#63766c;margin-top:12px}#refresh{font-size:18px;line-height:18px}a:focus-visible,button:focus-visible{outline:3px solid #5592df}
@media(max-width:900px){.panels{grid-template-columns:1fr}.cards{grid-template-columns:repeat(2,minmax(0,1fr))}#summary{grid-template-columns:repeat(3,1fr)}}
@media(max-width:620px){nav,main{width:93%}main{padding-top:18px}.brand span{display:none}.cards{gap:9px;margin-top:15px}.stat,section{padding:15px;border-radius:14px}.stat strong{font-size:28px}.stat small{font-size:12px}.stat .row{font-size:13px}.tools{gap:6px}button,select,input,.btn{font-size:13px;padding:10px 9px}#filters input{flex-basis:100%;font-size:16px}#filters select{flex:1;min-width:0}h1{font-size:27px}#summary{grid-template-columns:1fr 1fr}thead{display:none}tbody,tr{display:block}tr{border-bottom:1px solid #dce6e0;padding:12px 0}td{display:flex;justify-content:space-between;gap:10px;border:0;padding:4px 0;font-size:13px}td:first-child{font-size:15px}td:not(:first-child):before{content:attr(data-label);color:#60756f}#tip{font-size:12px}}
</style>
<div id="sample" hidden>Interactive preview · Fictional data</div>
<header><nav><a class="brand" href="/"><img src="/logo.png" alt="" width="36" height="36">cloutfolio <span>Admin</span></a><form method="post" action="/admin/logout"><button type="submit">Sign out</button></form></nav></header>
<main><div class="row"><div><h1>Waitlist overview</h1><p class="sub" id="updated" role="status">Loading…</p></div>
<div class="tools"><button id="refresh" aria-label="Refresh dashboard" title="Refresh">↻</button>
<select aria-label="Signup period" id="days"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all" selected>All time</option></select>
<a class="btn lime" id="export" download>↓ &nbsp; Export CSV</a></div></div>
<div id="error" role="alert"></div>
<div class="cards" id="cards"></div>
<div class="panels"><section><div class="row"><h2>Waitlist growth</h2><div class="tags"><span><i class="dot"></i>Creators</span><span><i class="dot d2"></i>Brands</span></div></div>
<div class="row" style="margin-top:14px"><small id="dates"></small><select id="mode" aria-label="Chart mode"><option value="daily">New signups</option><option value="total">Cumulative</option></select></div>
<div id="plot"></div><div id="tip" aria-live="polite"></div>
<details><summary>How growth is counted</summary>One signup per email and role. Departures stay in signup totals from the analytics upgrade onward. Earlier unsubscribes are unavailable. Active counts exclude unsubscribed addresses.</details></section>
<section><div class="row"><h2>Welcome emails</h2><span id="tracking"></span></div><small id="send"></small><div id="summary"></div>
<small id="explain"></small><details><summary>About delivery data</summary>Counts reflect active subscriptions in the signup period. Accepted means Resend received the request. Delivery requires a receiving server confirmation. Opens and clicks count unique messages and can include automated activity. Historical emails without a message ID cannot be matched.</details></section></div>
<section><div class="row"><div><h2>Subscribers</h2><small id="matches"></small></div><a class="btn" id="filtered" download>↓ &nbsp; Export filtered CSV</a></div>
<div class="tools" id="filters"><input id="q" type="search" placeholder="Search by email" aria-label="Search by email" autocomplete="off"><select id="role" aria-label="Role"><option value="all">All roles</option><option value="creator">Creators</option><option value="brand">Brands</option></select>
<select id="status" aria-label="Email status"><option value="all">All email statuses</option></select><button id="reset">Clear</button></div>
<div class="table"><table><thead><tr><th>Email address</th><th>Role</th><th>Joined · UTC</th><th>Welcome email</th><th>Engagement</th></tr></thead><tbody id="rows"></tbody></table></div>
<div class="row" id="pages"><small id="position"></small><div class="tools"><button id="prev">Previous</button><button id="next">Next</button></div></div></section>
<small id="foot">Dates use UTC. The top export includes all roles in the selected period. Filtered exports include all matching pages.</small></main>
<script nonce="${nonce}">(${app.toString()})()</script></html>`
}
function app(){
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-US'),title=s=>s[0].toUpperCase()+s.slice(1)
 const names=['accepted','delivered','bounced','delayed','failed','complained','suppressed','pending','disabled','opened','clicked','unknown']
 for(const s of names)$('status').add(new Option(title(s),s))
 const pill=(s,c=s)=>'<span class="pill '+c+'">'+title(s)+'</span>'
 let page=1,seq=0,summary,timeout
 const day=86400000,iso=t=>new Date(t).toISOString().slice(0,10)
 const short=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 function chart(){
  if(!summary)return
  const {growth,today}=summary
  const end=Date.parse(today),range=Number($('days').value)
  const start=range?end-(range-1)*day:Math.min(end-6*day,Date.parse(growth[0]?.day||today))
  const duration=Math.round((end-start)/day)+1
  const w=$('plot').clientWidth||600,h=216
  const step=Math.ceil(duration/(w<460?31:62)),total=$('mode').value==='total'
  const bins=Array.from({length:Math.ceil(duration/step)},(_,i)=>({creator:0,brand:0,t:start+i*step*day}))
  for(const x of growth)bins[Math.floor((Date.parse(x.day)-start)/day/step)][x.role]+=x.n
  if(total)for(let i=1;i<bins.length;i++)for(const role of ['creator','brand'])bins[i][role]+=bins[i-1][role]
  const unit=Math.max(1,Math.ceil(Math.max(...bins.map(b=>b.creator+b.brand))/4))
  const left=String(unit*4).length*8+15,dx=(w-left-4)/bins.length,bw=Math.min(38,dx*.74)
  $('dates').textContent=iso(start)+' – '+today+(step>1?' · '+step+'-day groups':'')
  let markup='<svg role="group" aria-label="Signups by role" viewBox="0 0 '+w+' 260">'
  for(let i=0;i<=4;i++){
   const y=h-50*i
   markup+='<path d="M'+left+' '+y+'H'+w+'" stroke="#e4ebe8" stroke-dasharray="3 4"/><text x="0" y="'+(y+4)+'">'+unit*i+'</text>'
  }
  const labels=[]
  bins.forEach((b,i)=>{
   const x=left+i*dx+(dx-bw)/2,y=h-b.creator*50/unit,top=y-b.brand*50/unit
   const label=short(b.t)+(step>1?' – '+short(Math.min(end,b.t+(step-1)*day)):'')+' · '+fmt(b.creator)+' creators · '+fmt(b.brand)+' brands'
   labels.push(label)
   markup+='<g class="bar" tabindex="0" aria-label="'+label+'"><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+(h-y)+'" rx="2" fill="#187462"/><rect x="'+x+'" y="'+top+'" width="'+bw+'" height="'+(y-top)+'" rx="2" fill="#9974de"/><rect x="'+x+'" y="8" width="'+bw+'" height="208" fill="transparent" stroke="none"/></g>'
   if(i%Math.ceil(65/dx)===0&&x<w-35)markup+='<text x="'+(x+bw/2)+'" text-anchor="middle" y="241">'+short(b.t)+'</text>'
  })
  $('plot').innerHTML=markup+'</svg>'
  $('tip').textContent=growth.length?labels.at(-1):'No signups during this period.'
  $('plot').querySelectorAll('g').forEach((g,i)=>g.onmouseenter=g.onfocus=g.onclick=()=>$('tip').textContent=labels[i])
 }
 function overview(data){
  summary=data
  const sum=(key,role)=>data.growth.reduce((n,r)=>n+(!role||r.role===role?r[key]:0),0)
  const n=sum('n'),lost=sum('lost')
  const cards=[['Signups',n,'Both roles'],...['creator','brand'].map(r=>[title(r)+'s',sum('n',r),fmt(sum('n',r)-sum('lost',r))+' active']),['Active',n-lost,fmt(lost)+' unsubscribed']]
  $('cards').innerHTML=cards.map(([name,num,hint],i)=>'<div class="stat"><div class="row">'+name+([1,2].includes(i)?'<i class="dot d'+i+'"></i>':'')+'</div><strong>'+fmt(num)+'</strong><small>'+hint+'</small></div>').join('')
  chart()
  const m=k=>data.mail.reduce((n,s)=>n+(s[k]??0),0),count=k=>data.mail.find(s=>s.status===k)?.n||0
  $('tracking').innerHTML=data.tracking?pill('webhook set','on'):pill('webhook off','off')
  $('send').textContent=data.sending?'Sending configured':'Sending paused'
  const stats=[['Accepted by Resend',m('accepted')],['Delivered',m('delivered')],['Bounced',count('bounced')],['Failed',count('failed')],['Opened',m('opened')],['Clicked',m('clicked')]]
  $('summary').innerHTML=stats.map(([k,v],i)=>'<div class="metric"><span>'+k+'</span><b>'+(!data.tracking&&!v&&![0,3].includes(i)?'—':fmt(v))+'</b></div>').join('')
  $('explain').textContent=['pending','disabled','delayed','complained','suppressed','unknown'].filter(k=>count(k)).map(k=>fmt(count(k))+' '+k).join(' · ')||'Unique welcome messages'
  $('updated').textContent='Updated '+new Date().toLocaleTimeString()+' · '+$('days').selectedOptions[0].text
 }
 async function load(full=false){
  const id=++seq
  const params=new URLSearchParams({days:$('days').value,role:$('role').value,status:$('status').value,q:$('q').value,page})
  if(!full&&summary)params.set('list','1')
  $('error').textContent=''
  $('filtered').removeAttribute('href')
  try{
   const res=await fetch('/admin/data?'+params,{cache:'no-store'})
   if(res.status===403){location.replace('/admin/waitlist');return}
   if(!res.ok)throw Error()
   const data=await res.json()
   if(id!==seq)return
   if(data.growth)overview(data)
   $('export').href='/admin/waitlist.csv?days='+$('days').value
   $('filtered').href='/admin/waitlist.csv?'+params
   $('matches').textContent=fmt(data.total)+' active subscriptions match'
   page=data.page
   $('rows').replaceChildren()
   for(const r of data.rows){
    const tr=document.createElement('tr')
    tr.innerHTML='<td></td><td data-label="Role">'+pill(r.role,r.role==='brand'?'brandtag':'creator')+'</td><td data-label="Joined · UTC"></td><td data-label="Welcome email">'+pill(names.includes(r.status)?r.status:'unknown')+'</td><td data-label="Engagement">'+([r.opened?'Opened':'',r.clicked?'Clicked':''].filter(Boolean).join(' · ')||'—')+'</td>'
    tr.cells[0].textContent=r.email
    tr.cells[2].textContent=r.joined_at.slice(0,16).replace('T',' ')
    $('rows').append(tr)
   }
   $('position').textContent=data.total?'Page '+page+' of '+Math.ceil(data.total/15):'No matches. Try another filter.'
   $('prev').disabled=page<=1
   $('next').disabled=page*15>=data.total
  }catch{if(id===seq)$('error').textContent='Could not refresh. Check your admin session and database migrations. Previous figures may be out of date.'}
 }
 $('days').onchange=()=>{page=1;summary=null;load(true)}
 $('refresh').onclick=()=>load(true)
 $('mode').onchange=chart
 $('role').onchange=$('status').onchange=()=>{page=1;load()}
 $('q').oninput=()=>{clearTimeout(timeout);timeout=setTimeout(()=>{page=1;load()},250)}
 $('reset').onclick=()=>{$('q').value='';$('role').value=$('status').value='all';page=1;load()}
 $('prev').onclick=()=>{page--;load()}
 $('next').onclick=()=>{page++;load()}
 window.addEventListener('resize',chart)
 load(true)
}
