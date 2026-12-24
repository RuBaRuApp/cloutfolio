(()=>{
  const profile=document.querySelector('.profile')
  const get=q=>profile.querySelector(q)
  const stages=[...profile.querySelectorAll('.stages button')]
  const handles=['@aanya.creates','@aanya.creates','@aanyacreates','@aanyatech']
  const profileLinks=['<a href="https://www.instagram.com/aanya.creates" target="_blank" rel="noopener noreferrer" style="color:#c8ff00">@aanya.creates ↗</a>', '<a href="https://www.tiktok.com/@aanya.creates" target="_blank" rel="noopener noreferrer" style="color:#c8ff00">@aanya.creates ↗</a>', '<a href="https://x.com/aanyacreates" target="_blank" rel="noopener noreferrer" style="color:#c8ff00">@aanyacreates ↗</a>', '<a href="https://www.youtube.com/@aanyatech" target="_blank" rel="noopener noreferrer" style="color:#c8ff00">@aanyatech ↗</a>']
  const audience=['42.8K followers','42 clips','12.4K followers','8.2K subscribers']
  const selected=new Set(connected)
  let phase=2, publicView=false
  const rows=platforms.map(([name],i)=>{
    const label=document.createElement('label')
    label.className='account'
    const check=document.createElement('input')
    check.type='checkbox'
    check.checked=true
    check.addEventListener('change',()=>{
      if(check.checked)selected.add(i)
      else selected.delete(i)
      render()
    })
    const summary=document.createElement('span')
    summary.innerHTML='<strong>'+name+'</strong> '+profileLinks[i]+'<br>'+audience[i]+' · '+platforms[i][4]
    const score=document.createElement('b')
    label.append(check,summary,score)
    get('#accounts').append(label)
    return {label,check,score}
  })
  function render(){
    const done=phase===2
    const ids=done?connected:phase===1?[...selected]:[]
    const {average,weight}=influence(ids)
    profile.classList.toggle('public',publicView)
    get('#publicView').textContent=publicView?'Back to my profile':'Preview as brand ↗'
    get('header h2').textContent=publicView?'Brand preview':'My passport'
    stages.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===phase)))
    const social=average===null?null:Math.round(average)
    const rating=done?92:null
    profile.querySelectorAll('.gauge').forEach((g,i)=>{
      const value=i?rating:social
      g.textContent=value??'—'
      g.style.setProperty('--fill',(value||0)*3.6+'deg')
      g.nextElementSibling.querySelector('p').textContent=i?(done?'1 project · Provisional':'No verified work yet'):
        done?'19 Dec · Historical snapshot':ids.length?ids.length+' connected · '+weight+' each':'No accounts connected'
    })
    get('#version').textContent=['Private draft','90-day sample','Updated 22 Jan'][phase]
    get('#coverage').textContent=done?'19 Dec snapshot · Four accounts contributed equally. Instagram access was later lost.':phase===0?'Connect your first account to calculate influence.':publicView?'Selected accounts · 90-day sample':'Select accounts to recalculate the sample Influence Score.'
    if(done)get('#coverage').innerHTML+=' New Instagram · <a href="https://www.instagram.com/aanya.tech" target="_blank" rel="noopener noreferrer" style="color:#c8ff00">@aanya.tech ↗</a>'
    if(ids.length)get('#coverage').append(' Sample handles may be unavailable or belong to others.')
    rows.forEach(({label,score,check},i)=>{
      label.hidden=!phase||publicView&&!ids.includes(i)
      check.hidden=done||publicView
      check.disabled=done||publicView
      score.textContent=ids.includes(i)?Math.round(platformScores[i])+'/100':'Excluded'
    })
    get('#highlights').hidden=!ids.length
    get('#highlights').querySelectorAll('[data-platform]').forEach(card=>card.style.display=ids.includes(Number(card.dataset.platform))?'block':'none')
    get('#authenticity').hidden=!ids.length
    get('#emptyWork').hidden=done
    get('.delivered').hidden=!done
    get('#creatorShare').hidden=!done
    get('#entries').innerHTML=['12 Dec · Passport created',...(ids.length?['19 Dec · Influence Score '+social+(done?' · 7F2A…91BC':'')]:[]),...(done?['12 Jan · New Instagram linked<br>@aanya.tech · Score pending','22 Jan · Reputation Score 92<br>8A71…32DF']:[])].map(s=>'<div class="entry">'+s+'</div>').join('')
    get('#folioNote').hidden=publicView
    get('#folioNote p').textContent=done?'Your Northstar work earned your first rating. Your previous Instagram results remain dated while your new profile builds history.':ids.length?'Your social score reflects the accounts selected here. Complete a brand project to start building your delivery record.':'Choose the accounts you want to include. Each contributes an equal share.'
  }
  stages.forEach((el,i)=>el.onclick=()=>{phase=i;render()})
  get('#publicView').onclick=()=>{publicView=!publicView;render()}
  render()
  if(new URLSearchParams(location.search).get('story')==='passport')document.querySelector('[data-screen=passport]').click()
})()
