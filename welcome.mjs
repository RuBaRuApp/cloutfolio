const siteHome='https://cloutfolio.xyz'
function welcome(role,token,home=siteHome){
 const creator=role==='creator'
 const name=creator?'Creator':'Brand'
 const subject=creator?'Welcome to Cloutfolio’s creator waitlist':'Welcome to Cloutfolio’s brand waitlist'
 const lead=creator?'You built the influence.':'Find the right creators.'
 const accent=creator?'Own your legacy.':'Earn their trust.'
 const intro=creator?'Your work deserves a home beyond any one platform. You’re on the creator waitlist, and we’ll email you when early access opens.':'You’re on the brand waitlist. We’ll email you when you can start finding creators and setting up your first collaboration.'
 const body=creator?'See how Aanya’s sample passport brings her best posts, audience engagement and brand feedback together. Her Influence Score reflects audience response. Her Reputation Score reflects the work she delivered.':'See what a creator could learn about Northstar Studio before accepting a brief. Its sample Brand Passport shows payment history, review times and creator feedback alongside its CredScore.'
 const cta=creator?'Explore a Creator Passport':'Explore a Brand Passport'
 const link=home+'/'+role+'/'
 const unsubscribe=home+'/unsubscribe/'+token
 const text=[subject,lead+' '+accent,intro,body,cta+' — '+link,'Built by creators, for creators.','Leave the '+role+' waitlist — '+unsubscribe].join('\n\n')
 const html=`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title>
 <style>@media(max-width:560px){.pad{padding:24px!important}.hero{font-size:35px!important}}</style></head>
 <body style="margin:0;background:#080d12;color:#f4faf8;font-family:Arial,sans-serif">
 <div style="display:none;max-height:0;overflow:hidden">${intro}</div>
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#080d12"><tr><td align="center" style="padding:26px 10px">
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:596px;background:#101b22;border:1px solid #304049;border-radius:24px">
 <tr><td class="pad" style="padding:36px 40px">
 <a href="${home}/" style="color:#f7fcf9;text-decoration:none;font:bold 24px Arial;letter-spacing:-1px"><img src="${home}/logo.png" width="38" height="38" alt="" style="vertical-align:middle;border-radius:10px"> cloutfolio</a>
 <div style="margin:40px 0 15px;color:#a6e4d7;font:700 12px Arial;letter-spacing:1.8px">${name.toUpperCase()} WAITLIST &nbsp; / &nbsp; WELCOME</div>
 <h1 class="hero" style="font:bold 45px/1.06 Arial;letter-spacing:-1.8px;margin:0;color:#f6fbf9">${lead}<br><span style="color:#c8ff00">${accent}</span></h1>
 <p style="font:17px/1.55 Arial;color:#cedde0;margin:22px 0 30px">${intro}</p>
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-radius:16px;background:#192b31"><tr><td style="padding:22px">
 <div style="font:bold 12px Arial;letter-spacing:1.4px;color:#c8ff00">INSIDE THE ${name.toUpperCase()} PASSPORT</div>
 <p style="font:16px/1.55 Arial;color:#e5efee;margin:12px 0 18px">${body}</p>
 <a href="${link}" style="display:inline-block;background:#c8ff00;border-radius:32px;padding:14px 18px;color:#101712;font:bold 15px Arial;text-decoration:none">${cta} ↗</a></td></tr></table>
 <p style="font:14px/1.6 Arial;color:#d5dedf;margin:28px 0 0">The Cloutfolio team<br>Built by creators, for creators.</p>
 <p style="border-top:1px solid #35434a;padding-top:18px;font:12px/1.6 Arial;color:#aabdc4">You received this email because this address joined the ${role} waitlist. <a href="${unsubscribe}" style="color:#c9e6e1">Unsubscribe</a></p>
 </td></tr></table></td></tr></table></body></html>`
 return {subject,html,text}
}
function configured(env){return Boolean(env.RESEND_API_KEY && env.WELCOME_FROM)}
async function deliver(env,email,role,token){
 const home=env.PUBLIC_ORIGIN?new URL(env.PUBLIC_ORIGIN).origin:siteHome
 const message=welcome(role,token,home)
 let state='failed'
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'welcome-'+token},
    body:JSON.stringify({from:env.WELCOME_FROM,to:[email],...message}),
    signal:AbortSignal.timeout(8000)
   })
   if(response.ok){state='accepted';break}
   if(response.status<500)break
  }catch{}
 }
 await env.DB.prepare('UPDATE waitlist SET welcome_state=? WHERE welcome_token=?').bind(state,token).run()
}
async function unsubscribe(req,env,url,page,reply){
 const token=url.pathname.split('/').pop()
 if(req.method==='GET')return page('<p>Remove this address from the waitlist linked in your email?</p><form method="post"><button style="padding:14px;background:#c8ff00;border:0;border-radius:20px">Unsubscribe</button></form>')
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin)return reply('Forbidden',403)
 await env.DB.prepare('DELETE FROM waitlist WHERE welcome_token=?').bind(token).run()
 return page('<p>This subscription is no longer active. Your other waitlist preferences have not changed.</p>')
}

export {welcome,configured,deliver,unsubscribe}
