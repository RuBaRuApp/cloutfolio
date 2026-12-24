const fs=require('fs'),crypto=require('crypto')
for(const [role,id,rows] of [
 ['creator','AM-0248',[
 ['2026-12-19T09:30:00Z','Four social accounts assessed',[79,null]],
 ['2027-01-12T11:45:00Z','New Instagram linked · prior score retained',[79,null]],
 ['2027-01-22T16:10:00Z','First collaboration completed',[79,92]]]],
 ['brand','NS-0025',[
 ['2026-12-18T13:15:00Z','Home Lab paid on time',[95]],
 ['2027-01-06T09:05:00Z','Work Smarter paid · review two days late',[94]],
 ['2027-01-12T14:25:00Z','Pocket Studio reviewed and paid on time',[96]]]]
]){
 let previous='genesis'
 const records=rows.map(([time,event,scores])=>{
 const record={id,time,event,scores,previous}
 previous='0x'+crypto.createHash('sha256').update(JSON.stringify(record)).digest('hex')
 return {record,hash:previous}
 })
 fs.writeFileSync('public/'+role+'/records.json',JSON.stringify(records,null,2))
}
