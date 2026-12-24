const variants = {
 creator: {
  title: 'Creator', name: 'Aanya Mehta', initials: 'AM', detail: 'Tech educator · Bengaluru',
  intro: 'See how a creator can bring audience insights and completed brand work together in one shareable passport.',
  metrics: [
   ['Influence Score','79','Audience response · 90 days ending 19 Dec 2026',79],
   ['Reputation Score','92','Provisional · 1 completed project',92]
  ],
  cta: 'View Aanya’s passport'
 },
 brand: {
  title: 'Brand', name: 'Northstar Studio', initials: 'NS', detail: 'Consumer technology · India',
  intro: 'See what creators can learn about your payment history and reliability before they accept a collaboration.',
  metrics: [
   ['CredScore','96','Based on 25 completed projects',96],
   ['Paid on time','25/25','Projects paid by the agreed date',100]
  ],
  cta: 'View Northstar’s passport'
 }
}
const table='role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"'
export function welcome(role,token,home='https://cloutfolio.xyz'){
 const v=variants[role]
 const subject='You’re on the Cloutfolio '+role+' waitlist'
 const next='We’ll email you when '+role+' access opens. You don’t need to do anything else.'
 const link=home+'/'+role+'/'
 const leave=home+'/unsubscribe/'+token
 const label='Sample '+v.title+' Passport'
 const footer='You signed up for Cloutfolio’s '+role+' waitlist.'
 const metrics=v.metrics.map(([name,value,caption,percent],i)=>{
  const color=i?'#85e2cf':'#c8ff00'
  const score=value+(value.includes('/')?'':'<span style="font:14px Arial;color:#b4c5c8"> / 100</span>')
  return `<tr><td style="padding-top:18px">
    <table ${table}><tr>
    <td style="font:bold 15px/20px Arial;color:#f2f6f6">${name}</td>
    <td align="right" style="font:bold 23px/26px Arial;color:${color};white-space:nowrap">${score}</td>
    </tr></table>
    <table ${table} style="margin-top:8px"><tr>
    <td width="${percent}%" bgcolor="${color}" height="5" style="border-radius:5px;font-size:1px;line-height:5px">&nbsp;</td>
    ${percent<100?'<td bgcolor="#34454b" height="5" style="border-radius:5px;font-size:1px;line-height:5px">&nbsp;</td>':''}
    </tr></table>
    <div style="font:13px/18px Arial;color:#b9c9cc;padding-top:7px">${caption}</div>
  </td></tr>`
 }).join('')
 const text=[subject+'. '+next,v.intro,label+' — '+v.name+'\n'+v.detail+'\n'+v.metrics.map(([k,n,d])=>k+' '+n+(n.includes('/')?'':'/100')+' · '+d).join('\n'),v.cta+' — '+link,'Built by creators, for creators.',footer+' Unsubscribe — '+leave].join('\n\n')
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
 <style>@media only screen and (max-width:540px){.pad{padding:24px 20px!important}.hero{font-size:33px!important;letter-spacing:-1.4px!important}.passport{padding:20px 16px!important}.outer{padding:0!important}.sheet{border-radius:0!important}.badge{font-size:11px!important}}</style></head>
 <body style="margin:0;background:#e9eeec;font-family:Arial,sans-serif">
 <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${next}</div>
 <table ${table} bgcolor="#e9eeec"><tr><td class="outer" align="center" style="padding:32px 10px">
 <!--[if mso]><table role="presentation" width="584"><tr><td><![endif]-->
 <table ${table} class="sheet" bgcolor="#ffffff" style="max-width:584px;border-radius:22px">
 <tr><td class="pad" style="padding:34px 40px">
 <table ${table}><tr><td>
 <a href="${home}/" style="font:bold 22px Arial;color:#101c1c;text-decoration:none;letter-spacing:-1px"><img src="${home}/logo.png" width="34" height="34" style="vertical-align:middle;border-radius:9px" alt=""> cloutfolio</a>
 </td><td align="right"><span class="badge" style="display:inline-block;font:bold 12px/18px Arial;color:#12614b;background:#e3f7ed;border-radius:30px;padding:5px 10px">✓ &nbsp;Confirmed</span></td></tr></table>
 <div style="margin:24px 0 9px;border-top:1px solid #dee7e3;padding-top:26px;font:bold 11px/16px Arial;color:#397462;letter-spacing:1.6px">${v.title.toUpperCase()} EARLY ACCESS</div>
 <h1 class="hero" style="font:bold 44px/1.1 Arial;color:#101c1c;letter-spacing:-2px;margin:0 0 12px">You’re on the list.</h1>
 <p style="font:16px/24px Arial;color:#455754;margin:0 0 24px">${next}</p>
 <table ${table} bgcolor="#101e24" style="border-radius:18px;background-image:linear-gradient(120deg,#172d2c,#101922)">
 <tr><td class="passport" style="padding:24px 26px">
 <table ${table}><tr><td style="font:bold 10px/16px Arial;color:#c8ff00;letter-spacing:1.4px">${label.toUpperCase()}</td>
 <td align="right" style="font:16px/16px monospace;color:#83a9a1;letter-spacing:-2px">///////</td></tr></table>
 <table ${table} style="border-bottom:1px dashed #48605d"><tr>
 <td width="56" style="padding:18px 0"><div style="width:44px;border-radius:50%;background:#c8ff00;color:#112222;text-align:center;font:bold 17px/44px Arial">${v.initials}</div></td>
 <td style="font:bold 20px/24px Arial;color:white;letter-spacing:-.4px">${v.name}<div style="font:13px/19px Arial;color:#bdcccd;letter-spacing:0">${v.detail}</div></td>
 </tr></table>
 <table ${table}>${metrics}</table>
 </td></tr></table>
 <p style="font:15px/23px Arial;color:#455754;margin:18px 0">${v.intro}</p>
 <table ${table}><tr><td bgcolor="#c8ff00" align="center" style="border-radius:12px;mso-padding-alt:16px">
 <a href="${link}" style="display:block;font:bold 16px/20px Arial;color:#102018;padding:16px 8px;text-decoration:none">${v.cta} &nbsp;↗</a>
 </td></tr></table>
 <div style="margin-top:28px;padding-top:19px;border-top:1px solid #dee7e3;font:bold 13px/20px Arial;color:#304641">Built by creators, for creators.</div>
 <div style="font:12px/19px Arial;color:#61716e;margin-top:5px">${footer} <a href="${leave}" style="color:#365850">Unsubscribe</a></div>
 </td></tr></table>
 <!--[if mso]></td></tr></table><![endif]-->
 </td></tr></table></body></html>`
 return {subject,html,text}
}
