const root = document.querySelector('#cloutfolio-concept')
const home = document.querySelector('[data-page=home]')

const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const pause = document.querySelector('.cf-motion')
const select = s => home.querySelector(s)
const all = s => [...home.querySelectorAll(s)]
const clamp = n => Math.max(0,Math.min(1,n))
let clean = []
function scoreReveal(panel){
  const scores=panel.querySelectorAll('em')
  let running=false, frame=0
  const pair=panel.querySelector('.paired')
  const title=pair.querySelector('small')
  const records=pair.querySelectorAll('.record')
  const captions=[
    ['Folio · 8A71…32DF','Atlas · B602…94EA'],
    ['✓ Anchored · 8A71…32DF','✓ Anchored · B602…94EA'],
    ['✓ Creator Passport · 8A71…32DF','✓ Brand Passport · B602…94EA'],
    ['↗ Orbit sent a new invitation','✓ Ravi accepted the next brief']
  ]
  function show(enabled,progress){
    const stage=progress<1?0:progress<1.55?1:progress<2.55?2:3
    pair.style.opacity=clamp((progress-.36)*4)
    if(pair.dataset.stage!==String(stage)){
      pair.dataset.stage=stage
      title.innerHTML=['<strong class="cf-ai">Blockchain</strong> · Anchoring','<strong class="cf-ai">Blockchain</strong> · 22 Jan · Demo','Passport records · 22 Jan','Next collaboration · Demo'][stage]
      records.forEach((row,i)=>row.querySelector('span').textContent=captions[stage][i])
    }
    records.forEach((row,i)=>{
      const enter=clamp((progress-.36-i*.1)*3)
      const shift=clamp((progress-1.35-i*.08)*2)
      const next=clamp((progress-2.35-i*.08)*2)
      row.style.transform='translateX('+(i?1:-1)*(100*(1-enter)+8*Math.sin(shift*Math.PI)+12*Math.sin(next*Math.PI))+'%)'
      row.style.setProperty('--scan',(clamp((progress-.58-i*.1)*3)*220-110)+'%')
    })
    if(enabled===running)return
    running=enabled
    cancelAnimationFrame(frame)
    panel.classList.toggle('earned-visible',enabled)
    if(!enabled)return
    const start=performance.now()
    function tick(now){
      const elapsed=now-start
      const progress=clamp((elapsed-180)/850)
      scores[0].textContent=progress?Math.ceil(92*(1-(1-progress)**3)):'—'
      scores[1].textContent=elapsed<1260?'96':'97'
      if(elapsed<1300)frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  return show
}
  const platforms=[
    ['Instagram',36,'posts','4.8% engagement','Verified profile',[72,84,80,68],2],
    ['TikTok',42,'clips','26K median views','No badge',[92,88,80,70],0],
    ['X (Twitter)',60,'posts','310 median replies + reposts','Paid badge only',[72,70,70,60],0],
    ['YouTube',24,'uploads','61% average retention','Verified channel',[80,90,85,80],2]
  ]
  const platformScores=platforms.map(row=>row[5].reduce((sum,v,i)=>sum+v*[.25,.4,.2,.15][i],0)*.98+row[6])

// The walkthrough uses Aanya’s original connections. The simulator has its own selection.
const connected=platforms.map((_,i)=>i)
function influence(ids){
  const count=ids.length
  if(!count)return {average:null,weight:'—'}
  const values=ids.map(i=>platformScores[i])
  const weight=(100/count).toLocaleString('en-US',{maximumFractionDigits:2})+'%'
  return {weight,average:values.every(Number.isFinite)?values.reduce((a,b)=>a+b,0)/count:null}
}
const mix=document.querySelector('#mix')
const output=document.querySelector('#weights output')
const toggles=platforms.map(([name],i)=>{
  const label=document.createElement('label')
  const input=document.createElement('input')
  input.type='checkbox'
  input.checked=true
  label.append(input,name+' · '+Math.round(platformScores[i]),document.createElement('strong'))
  mix.append(label)
  return input
})
function refreshMix(){
  const ids=connected.filter(i=>toggles[i].checked)
  const {weight,average}=influence(ids)
  toggles.forEach(input=>input.nextElementSibling.textContent=input.checked?weight:'Excluded')
  output.textContent=!ids.length?'Connect a platform to calculate influence.':average===null?'Waiting for account data':'Combined influence · '+Math.round(average)+' / 100'
}
mix.addEventListener('change',refreshMix)
refreshMix()
function setup(){
  clean.splice(0).forEach(stop=>stop())
  const marker=select('#cycle')
  if(root.dataset.motion==='off' || !window.Motion) select('#match').prepend(marker)
  else select('.film').prepend(marker)
  if(home.hidden || root.dataset.motion==='off' || !window.Motion) return
  clean.push(animateSignal())
  const {scroll,animate,inView} = window.Motion
  const film=select('.film')
  film.classList.add('playing')
  const frames=all('.frames article')
  const nodes=Object.fromEntries(['orbit','ig','tk','tw','yt','lost','proof','beam','offer','cf-pass'].map(k=>[k,select('.'+k)]))
  const line=select('.track i')
  function pose(el,x,y,rotation,scale,alpha=1){
    el.style.translate=x+'% '+y+'%'
    el.style.rotate=rotation+'deg'
    el.style.scale=scale
    el.style.opacity=clamp(alpha)
  }
  const card=select('.cf-pass'), origin=select('.origin'), scene=select('.scene')
  const history=select('.history'), vault=select('.vault'), name=select('.cf-person')
  const personTop=name.offsetTop, gap=select('.cf-scorebox').offsetTop-144
  const height=card.offsetHeight
  origin.style.height=height+'px'
  card.classList.add('traveler')
  card.style.setProperty('--name-y',personTop+'px')
  card.style.setProperty('--gap',gap+'px')
  card.append(history,vault)
  scene.insertBefore(card,select('.ig'))
  card.removeAttribute('aria-hidden')
  scene.removeAttribute('aria-hidden')
  let progress=0
  function move(){
    const box=scene.getBoundingClientRect(), start=origin.getBoundingClientRect()
    const ratio=box.width/scene.offsetWidth
    const remaining=Math.max(0,film.getBoundingClientRect().top)
    const raw=clamp(1-remaining/(film.getBoundingClientRect().top+scrollY))
    const blend=innerWidth<=820 ? clamp((raw-.32)/.68) : raw*raw*(3-2*raw)
    const t=progress
    const smooth=(a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
    const dock=smooth(3,4),fund=smooth(4.22,5)
    const full=1-clamp((blend-.12)/.20)
    const w=start.width+(Math.min(350,scene.offsetWidth*.91)-start.width)*blend
    const h=height+(320-height)*blend+ (innerWidth<741?24:112)*fund
    const scale=(1-blend)/ratio+blend*(.86+.1*smooth(0,1)-.29*dock+.31*fund)
    const x=(start.left-box.left)/ratio*(1-blend)+blend*((scene.offsetWidth-w*scale)/2-36*Math.sin(dock*Math.PI))
    const y=(start.top-box.top+(innerWidth>820?scrollY:0))/ratio*(1-blend)-remaining*blend/ratio+(innerWidth<=820?Math.max(0,60-start.top)*(1-blend)/ratio:0)+blend*((scene.offsetHeight-h*scale)/2+18*(dock-fund)-30*smooth(2,3)*(1-dock))
    card.style.width=w+'px'
    card.style.height=h+'px'
    card.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
    card.style.setProperty('--full',full)
    card.style.setProperty('--history',clamp((blend-.32)/.17)*(1-fund))
    select('.reel').style.opacity=clamp((blend-.86)/.14)
    card.style.setProperty('--lift',(22-personTop)*clamp((blend-.32)/.2)+'px')
    card.inert=full<.5
    card.classList.toggle('compact',blend>.33)
    for(const el of [nodes.ig,nodes.tk,nodes.tw,nodes.yt,nodes.orbit]) el.style.visibility=blend<.9?'hidden':''
  }
  move()
  window.addEventListener('scroll',move,{passive:true})
  window.addEventListener('resize',move)
  clean.push(()=>{
    window.removeEventListener('scroll',move)
    window.removeEventListener('resize',move)
    select('.reel').style.opacity=''
    origin.append(card)
    scene.append(history,vault)
    scene.setAttribute('aria-hidden','true')
    card.classList.remove('traveler','compact')
    card.inert=false
    origin.style.height=''
  })
  const cred=select('.cred'), ring=select('.cred-ring'), decision=select('.accept')
  const finder=select('.finder')
  const ledger=prepareLedger(pose)
  const anchor=select('.anchor-panel'), timeline=select('.continuity')
  const links=all('.chain i'), digest=select('.chain + .fingerprint')
  const verdict=select('.verdict'), fresh=select('.continuity div:last-child')
  const scan=select('.scan'), signals=select('.signals'),ready=select('.ready')
  const bars=all('.signals i'), items=all('.history .ledger')
  const total=select('.total'),sweep=select('.scan i')
  const {average:combined,weight}=influence(connected)
  signals.querySelector('small').textContent=connected.length+' CONNECTED · '+weight+' EACH'
  const scores=platformScores
  const fields=all('.scan div')
  let lastPlatform=-1
  clean.push(scroll(v=>{
    const sceneIndex=v*(frames.length-.5)
    const chapter=sceneIndex<1?sceneIndex:Math.max(1,sceneIndex-3)
    const t=chapter<4?0:chapter<6?chapter-4:chapter<7?2:chapter<9?chapter-5:Math.max(4,chapter-7)
    const step=(a,b)=>clamp((chapter-a)/(b-a))
    const anchorIn=step(3.32,3.65), connected=step(6.35,6.7)
    pose(anchor,0,14*(1-anchorIn)-12*connected,0,1,anchorIn-connected)
    links.forEach((link,i)=>pose(link,0,0,45,step(3.48+i*.1,3.72+i*.1)))
    pose(digest,0,22*(1-step(3.84,4.15)),0,1,step(3.84,4.15))
    verdict.textContent=chapter<4.6?'✓ Anchor recorded':chapter<5.5?'Live sync stopped':'✓ Fingerprints match'
    verdict.style.opacity=step(4,4.22)*(1-step(5.28,5.5)+step(5.84,6.06))
    pose(timeline,0,12*(1-connected),0,1,connected)
    pose(fresh,0,25*(1-step(6.72,7.15)),0,1,step(6.72,7.15))
    const ramp=(start,end)=>clamp((t-start)/(end-start))
    line.style.transform='scaleX(' + (.03+.97*v) + ')'
    frames.forEach((el,i)=>{
      const delta=sceneIndex-i
      const opacity=i===frames.length-1 && delta>0?1:clamp((.67-Math.abs(delta))/.32)
      pose(el,0,-24*Math.max(-1,Math.min(.55,delta)),0,1,opacity)
      el.inert=opacity<.45
    })
    const drop=ramp(.75,1.4), save=ramp(1.38,2.1), brief=ramp(2.35,3)
    const ease=x=>x*x*(3-2*x)
    const dock=ease(ramp(3.03,3.97)), fund=ease(ramp(4.24,4.99))
    pose(nodes.orbit,0,0,t*45,.8+save*.55,1-fund)
    pose(finder,16*(1-dock),12*(1-dock)-20*fund,0,.84+.16*dock,dock*(1-fund))
    const platform=Math.max(0,Math.min(3,Math.floor(sceneIndex-.5)))
    const row=platforms[platform]
    const review=clamp((sceneIndex-platform-.5)/.65)
    const score=clamp((sceneIndex-4.42)/.75)
    if(platform!==lastPlatform){
      lastPlatform=platform
      scan.querySelector('small').textContent='FOLIO / '+row[0]+' · 90 DAYS'
      fields[1].textContent=row[3]
      fields[2].textContent=row[4]+' · +'+row[6]+' pts'
    }
    fields[0].textContent=Math.round(row[1]*review)+' '+row[2]+' analysed'
    fields[3].textContent='Influence · '+Math.round(scores[platform]*review)+' / 100'

    const issued=clamp((chapter-2.35)/.45)
    const cover=clamp((chapter-.32)/.18)
    pose(scan,(1-review)*12,-12*score,0,1,cover*(1-clamp(score*4)))

    sweep.style.transform='translateY('+Math.round(155*review)+'px)'
    pose(signals,0,5*(1-score),0,1,clamp(score*4)*(1-issued))
    bars.forEach((bar,i)=>{
      bar.style.width=scores[i]+'%'
      bar.previousElementSibling.textContent=Math.round(scores[i])
      bar.style.transform='scaleX('+clamp(score*1.6-i*.2)+')'
    })
    total.textContent=Math.round(combined*score)
    pose(ready,0,12*(1-issued),0,1,issued*(1-anchorIn))
    items.forEach(el=>el.style.opacity=(1-cover+issued)*(1-anchorIn))
    const checking=step(9.32,9.69)*(1-step(11.32,11.72))
    const inspected=step(9.58,10.08)
    pose(cred,0,12*(1-checking),0,.93+.07*checking,checking)
    cred.style.visibility=checking?'visible':'hidden'
    ring.style.setProperty('--arc',inspected*345.6+'deg')
    pose(decision,0,20*(1-step(10.66,11.08)),0,1,step(10.66,11.08))
    card.style.opacity=1-checking
    finder.style.opacity=dock*(1-fund)*(1-checking)
    progress=t
    move()
    ledger(Math.max(0,t-4),fund)
    ;[nodes.ig,nodes.tw,nodes.yt,nodes.tk].forEach((tile,i)=>{
      const enter=step(.03+i*.06,.35+i*.06)
      const side=i%2?1:-1
      pose(tile,side*9*(1-enter),(i-1.5)*118*(1-enter),side*3*(1-enter),1-enter*.24,1-enter)
    })
    pose(nodes.lost,0,130*(1-drop)-175*save,-6*drop,1,ramp(.68,.9)*(1-ramp(1.28,1.48)))
    pose(nodes.beam,0,(save-.5)*14000,0,1,Math.sin(save*Math.PI))
    pose(nodes.proof,0,50*(1-save),0,1,0)
    pose(nodes.offer,65*(1-brief),250-112*brief,12*(1-brief),1,brief*(1-ramp(3,3.35)))
  },{target:film,offset:['start start','end end']}))
  clean.push(()=>{
    film.classList.remove('playing')
    frames.forEach(el=>el.inert=false)
    for(const el of [...frames,...Object.values(nodes),line]) el.removeAttribute('style')
  })

  const active=new Set()
  clean.push(inView(all('.cf-platforms,.cf-item,.cf-band,.cf-wait,.cf-section>h2,.cf-model-list .cf-panel,details,.cf-footer'),el=>{
    const a=animate(el,{opacity:[.25,1],y:[24,0]},{duration:.56,ease:[.22,1,.36,1]})
    active.add(a)
    a.then(()=>{active.delete(a);el.style.removeProperty('transform');el.style.removeProperty('opacity')})
  }))
  clean.push(()=>active.forEach(a=>a.complete()))
}
const observer = new MutationObserver(setup)
observer.observe(root,{attributes:true,attributeFilter:['data-motion']})
observer.observe(home,{attributes:true,attributeFilter:['hidden']})

setup()

function prepareLedger(pose){
  const amounts=all('.accounts strong')
  const rows=all('.receipts div')

  const [held,paid]=all('.balance > *')
  const badge=select('#event'), note=select('.evidence'), ball=select('.route i')
  const vault=select('.vault'),outcome=select('.outcome')
  const reward=scoreReveal(outcome)
  const labels=['CREATOR MATCH','BUDGET RESERVED','AI CHECK · REVIEW PENDING','SCRIPT ACCEPTED','VIDEOS ACCEPTED','PUBLICATION ACCEPTED','PROJECT COMPLETE']
  const notes=['✓ Technology · English + Hindi','✓ $1,000 funded by Northstar','Talking points found · Awaiting approval','↗ $200 sent to Aanya','↗ $500 sent to Aanya','↗ $300 sent · Escrow settled','Both records updated']
  const money=n=>'$'+n.toLocaleString('en-US')
  return (t,fund)=>{
    const phase=Math.min(6,Math.floor(t+.5))
    const ramp=start=>clamp((t-start)/.42)
    const budget=Math.round(1000*ramp(.5))
    const released=Math.round(200*ramp(2.5)+500*ramp(3.5)+300*ramp(4.5))
    amounts[0].textContent=money(budget-released)
    amounts[1].textContent=money(released)
    held.style.transform='scaleX('+((budget-released)/1000)+')'
    paid.style.transform='scaleX('+(released/1000)+')'
    const settled=Math.min(6,Math.floor(t+.08))
    if(badge.textContent!==labels[phase]){
      if(phase===2){
        const ai=document.createElement('strong')
        ai.className='cf-ai'
        ai.textContent='AI'
        badge.replaceChildren(ai,labels[phase].slice(2))
      }else badge.textContent=labels[phase]
    }
    note.textContent=phase===settled?notes[phase]:['','Funding escrow…','Checking script…','Transferring $200…','Transferring $500…','Transferring $300…','Updating passports…'][phase]
    rows.forEach((row,i)=>{
      row.classList.toggle('paid',settled>=i+3)
      row.firstElementChild.textContent=(settled>=i+3?'✓ ':'')+money([200,500,300][i])
    })
    const transit=ramp(phase-.5)
    ball.style.left=(phase===1?transit*48:phase>=3?48+48*transit:phase===2?48:0)+'%'
    pose(vault,0,18*(1-fund),0,1,fund)
    reward(t>=5.83 && released===1000,t-6)
    pose(outcome,0,102*(1-ramp(5.5)),0,1)
  }
}

// Flowing contour lines and individual signals share a single render loop.
function animateSignal(){
  const canvas=select('#signal'), ctx=canvas.getContext('2d')
  let w,h,frame,visible=false
  function resize(){
    const ratio=Math.min(devicePixelRatio,2)
    w=canvas.clientWidth
    h=canvas.clientHeight
    canvas.width=w*ratio
    canvas.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  function draw(ms){
    if(!visible)return
    const t=ms*.001
    ctx.clearRect(0,0,w,h)
    const center=w<820?.38:.63
    for(let i=0;i<32;i++){
      const layer=i/32
      function wave(u){
        return h*(center+.16*Math.sin(6*u+t+layer*2)+.07*Math.sin(12*u-t*1.4+layer)+.19*(layer-.5))
      }
      ctx.beginPath()
      for(let x=-6;x<=w+6;x+=5)ctx.lineTo(x,wave(x/w))
      ctx.strokeStyle='rgba(183,255,47,'+(.08+.24*layer)+')'
      ctx.lineWidth=.8
      ctx.stroke()
      const u=(t*(.09+.04*layer)+i*.618)%1
      ctx.beginPath()
      ctx.arc(w*u,wave(u),i%4===0?2.5:1.2,0,Math.PI*2)
      ctx.fillStyle='#d5ff70'
      ctx.fill()
    }
    frame=requestAnimationFrame(draw)
  }
  const size=new ResizeObserver(resize)
  size.observe(canvas)
  const view=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    cancelAnimationFrame(frame)
    if(visible)frame=requestAnimationFrame(draw)
  })
  view.observe(canvas)
  return ()=>{size.disconnect();view.disconnect();cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h)}
}

const play=select('.playback'), watch=select('.watch')
let playback=0
function stopPlayback(){
  cancelAnimationFrame(playback)
  playback=0
  play.textContent='▶ Play'
  watch.textContent='▶  Creator story'
}
function startPlayback(){
  if(playback)return stopPlayback()
  if(root.dataset.motion==='off')pause.click()
  play.textContent='Ⅱ Pause'
  watch.textContent='Ⅱ  Pause story'
  const film=select('.film')
  const begin=performance.now()
  const end=select(".join").getBoundingClientRect().top+scrollY
  const from=scrollY>=end-4?0:scrollY
  function tick(now){
    const y=Math.min(end,from+(now-begin)*innerHeight/4200)
    window.scrollTo(0,y)
    if(y<end)playback=requestAnimationFrame(tick)
    else stopPlayback()
  }
  playback=requestAnimationFrame(tick)
}
for(const button of [play,watch])button.addEventListener('click',startPlayback)
for(const event of ['wheel','touchmove','keydown','resize'])window.addEventListener(event,stopPlayback,{passive:true})
document.addEventListener('click',e=>{if(!e.target.closest('.watch,.playback'))stopPlayback()})
document.addEventListener('visibilitychange',stopPlayback)

function brandStory(){
  const stage=root.querySelector('.atlas')
  const slides=[...stage.querySelectorAll('article')]
  const button=stage.querySelector('.atlas-play')
  const tasks=[
    ['Passport →','',0,0],
    ['← Offer','Northstar × Aanya',0,0,'Script · $200','Two videos · $500','Publication · $300'],
    ['← CredScore','Folio reviews 96 / 100',0,0,'✓ 25 of 25 paid on time','23 of 25 reviews on time','! Confirm review deadline'],
    ['Accepted →','Aanya accepts',0,0,'✓ Three-day review confirmed','✓ $1,000 offer accepted','Awaiting escrow funding'],
    ['← Funded','Budget reserved',1000,0,'✓ Terms accepted','✓ Deposit confirmed','Folio notified'],
    ['Script →','Script under review',1000,0,'✓ Draft received','✓ Talking points covered','Awaiting brand approval'],
    ['← Receipt','Script approved',800,200,'✓ Northstar approved','✓ $200 released','Folio confirms receipt'],
    ['Videos →','Atlas checks both files',800,200,'✓ Vertical · 9:16','✓ Duration · 30s each','✓ Disclosures present'],
    ['← Receipt','Automatic payout',300,700,'✓ Video checks passed','✓ $500 released','Publication still pending'],
    ['← Request','Atlas requests a link',300,700,'✓ First post verified','! Second URL missing','$300 held in escrow'],
    ['Links →','Atlas verifies publication',300,700,'✓ Both posts live','✓ Disclosures present','✓ Report received'],
    ['← Receipt','Campaign complete',0,1000,'✓ Final $300 released','✓ Folio confirms payment','✓ Escrow settled'],
    ...['Scores','Anchor','Passports','Next match'].map(label=>[label,label,0,1000,'','',''])
  ]
  const desk=stage.querySelector('.desk'),wire=stage.querySelector('.wire')
  const result=select('.outcome').cloneNode(true)
  result.removeAttribute('style')
  result.classList.remove('earned-visible')
  desk.append(result)
  const reward=scoreReveal(result)
  const balances=stage.querySelectorAll('.funds b')
  let previous=-1,frame=0
  function render(){
    if(!stage.offsetHeight || root.dataset.motion==='off')return
    const focus=innerHeight*(innerWidth<=760?.74:.5)
    const distance=slides[0].getBoundingClientRect().height
    const position=clamp((focus-slides[0].getBoundingClientRect().top)/distance/slides.length)*slides.length
    const index=Math.min(slides.length-1,Math.floor(position))
    const task=tasks[index], prior=tasks[Math.max(0,index-1)]
    const fraction=clamp((position-index)/.18)
    const amount=prior[3]+Math.round((task[3]-prior[3])*fraction)
    const held=prior[2]+Math.round((task[2]-prior[2])*fraction)
    balances[0].textContent='$'+held.toLocaleString('en-US')
    balances[1].textContent='$'+amount.toLocaleString('en-US')
    stage.querySelector('.meter i').style.transform='scaleX('+amount/1000+')'
    reward(index>=12 && amount===1000 && held===0,position-12.45)
    if(index===previous)return
    previous=index
    desk.classList.toggle('discover',index===0)
    wire.querySelector('span').textContent=task[0]
    const reverse=task[0].startsWith('←')
    wire.querySelector('i').animate([{left:reverse?'100%':'0%'},{left:reverse?'0%':'100%'}],{duration:1150,iterations:2,easing:'ease-in-out',fill:'forwards'})
    stage.querySelector('#task').textContent=task[1]
    stage.querySelectorAll('.checks div').forEach((el,i)=>{
      el.textContent=task[i+4]||''
      el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*130,fill:'backwards'})
    })
    if(task[3]!==prior[3])balances[1].animate([{color:'#c8ff00',scale:1.18},{color:'white',scale:1}],{duration:1100})
    stage.querySelector('.atlas-line i').style.transform='scaleX('+((index+1)/tasks.length)+')'
  }
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    button.textContent='▶ Play story'
  }
  button.onclick=()=>{
    if(frame)return stop()
    if(root.dataset.motion==='off')pause.click()
    button.textContent='Ⅱ Pause'
    const start=performance.now()
    const from=previous===tasks.length-1?stage.offsetTop:scrollY
    function tick(now){
      const end=stage.getBoundingClientRect().bottom+scrollY
      const y=Math.min(end,from+(now-start)*innerHeight/5800)
      scrollTo(0,y)
      if(y<end)frame=requestAnimationFrame(tick)
      else stop()
    }
    frame=requestAnimationFrame(tick)
  }
  for(const event of ['wheel','touchmove','keydown','resize'])window.addEventListener(event,stop,{passive:true})
  document.addEventListener('click',e=>{if(e.target!==button)stop()})
  document.addEventListener('visibilitychange',stop)
  window.addEventListener('scroll',render,{passive:true})
  new ResizeObserver(render).observe(stage)
}
brandStory()
if(new URLSearchParams(location.search).get('story')==='brands'){
  root.querySelector('.cf-actions [data-go="brands"]').click()
}

function invitation(page,initial){
  const join=page.querySelector('.join')
  const form=join.querySelector('form')
  const choices=[...join.querySelectorAll('.choices button')]
  const status=form.querySelector('.cf-status')
  const hint=status.textContent
  function choose(role){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.value===role)))
    form.querySelector('button').textContent=role==='Creator'?'Join the creator waitlist ↗':'Join the brand waitlist ↗'
    form.dataset.role=role
    status.textContent=hint
  }
  choose(initial)
  choices.forEach(b=>b.onclick=()=>{choose(b.value);form.querySelector('input').focus({preventScroll:true})})
  page.querySelectorAll('[data-role]').forEach(a=>a.onclick=()=>choose(a.dataset.role))
  form.onsubmit=async e=>{
    e.preventDefault()
    if(form.dataset.saving)return
    const role=form.dataset.role==='Creator'?'creator':'brand'
    const email=form.querySelector('[type=email]').value.trim()
    const consent=form.querySelector('[type=checkbox]').checked
    const controls=[...choices,...form.querySelectorAll('input,button')]
    form.dataset.saving='true'
    controls.forEach(c=>c.disabled=true)
    status.textContent='Joining the '+role+' waitlist…'
    try{
      const response=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role,email,consent})})
      if(response.status===400){status.textContent='Enter a valid email and confirm your consent.';return}
      if(!response.ok||!(await response.json()).ok)throw Error()
      form.reset()
      status.textContent='You’re on the '+role+' waitlist. We’ll email you when early access opens.'
    }catch{
      status.textContent='We couldn’t confirm your signup. Please try again.'
    }finally{
      delete form.dataset.saving
      controls.forEach(c=>c.disabled=false)
    }
  }
  form.oninput=()=>status.textContent=hint
  const records=[...page.querySelectorAll('.paired .record')]
  const flights=records.map((r,i)=>{
    const el=document.createElement('div')
    el.className='flight'
    el.hidden=true
    el.style.display='none'
    el.setAttribute('aria-hidden','true')
    el.append(r.querySelector('b').cloneNode(true),i?'CredScore':'Reputation Score')
    document.body.append(el)
    return el
  })
  function paint(){
    const top=join.getBoundingClientRect().top
    const active=!page.hidden && root.dataset.motion==='on' && top>0 && top<innerHeight
    const p=active?clamp((1-top/innerHeight)*1.38):1
    const ease=p*p*(3-2*p)
    const landing=clamp((p-.56)/.44)
    join.querySelector('h2').style.opacity=landing
    join.querySelector('small').style.opacity=landing
    form.style.opacity=.3+.7*landing
    form.style.translate='0 '+(1-landing)*24+'px'
    flights.forEach((el,i)=>{
      choices[i].style.opacity=.15+.85*landing
      records[i].style.opacity=active?1-clamp(p*6):1
      el.style.display=active&&p<1?'flex':'none'
      if(!active||p>=1)return
      const start=records[i].getBoundingClientRect(),end=choices[i].getBoundingClientRect()
      const width=Math.min(235,start.width,end.width-10)
      const x=Math.max(width/2+12,Math.min(innerWidth-width/2-12,start.left+start.width/2))
      const y=Math.min(innerHeight*.72,start.top+start.height/2+innerHeight-top)
      el.style.width=width+'px'
      const spread=clamp(p*2.5)
      el.style.left=x+(end.left+end.width/2-x)*spread+'px'
      el.style.top=y+(end.top+end.height/2-y)*ease+'px'
      el.style.transform='translate(-50%,-50%) rotate('+((i?1:-1)*6*Math.sin(Math.PI*p))+'deg)'
      el.style.opacity=clamp(p*6)*(1-landing)
    })
  }
  window.addEventListener('scroll',paint,{passive:true})
  window.addEventListener('resize',paint)
  new ResizeObserver(paint).observe(page)
  paint()
}
invitation(home,'Creator')
invitation(root.querySelector('[data-page=brands]'),'Brand / agency')
