const panel=document.querySelector('.proof')
const result=panel.querySelector('#result')
const verify=panel.querySelector('#verify')
const creator=!!document.querySelector('.scores')
const labels=creator?['Influence Score','Reputation Score']:['CredScore']
const format=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'medium',timeZone:'UTC'})
async function init(){
 const response=await fetch('./records.json')
 if(!response.ok)throw Error()
 const rows=await response.json()
 for(const {record,hash} of [...rows].reverse()){
  const entry=document.createElement('article')
  function line(tag,value){
   const node=document.createElement(tag)
   node.textContent=value
   entry.append(node)
  }
  line('time',format.format(new Date(record.time))+' UTC')
  line('b',record.event)
  line('strong',labels.map((label,i)=>label+' '+(record.scores[i]??'pending')).join('  ·  '))
  line('span','Simulated transaction hash')
  line('code',hash)
  panel.querySelector('#ledger').append(entry)
 }
 result.textContent='Ready to check'
 verify.disabled=false
 verify.onclick=async()=>{
  verify.disabled=true
  result.textContent='Checking history…'
  try{
   let previous='genesis'
   for(const {record,hash} of rows){
    const bytes=new TextEncoder().encode(JSON.stringify(record))
    const digest=await crypto.subtle.digest('SHA-256',bytes)
    const actual='0x'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
    if(hash!==actual||record.previous!==previous||record.id!==(creator?'AM-0248':'NS-0025'))throw Error()
    previous=hash
   }
   const visible=[...document.querySelectorAll(creator?'.scores b':'.ring strong')]
   const scores=rows.at(-1).record.scores
   const match=visible.length===labels.length&&labels.every((_,i)=>visible[i].textContent.trim()===String(scores[i]))
   result.textContent=match?'✓ Demo match · '+labels.map((name,i)=>name+' '+scores[i]).join(' · ')+' · '+rows.length+' linked records checked':'Score mismatch · Check the latest record'
   panel.querySelector('details').open=true
  }catch{result.textContent='Could not verify the sample history.'}
  finally{verify.disabled=false}
 }
}
init().catch(()=>result.textContent='Records unavailable. Reload to retry.')
