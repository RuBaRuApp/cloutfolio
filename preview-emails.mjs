import fs from 'node:fs'
import {welcome} from './welcome.mjs'
const dir=new URL('../email-previews/',import.meta.url)
fs.mkdirSync(dir,{recursive:true})
const logo=fs.readFileSync(new URL('./public/logo.png',import.meta.url),'base64')
for(const role of ['creator','brand']){
 const {html,text}=welcome(role,'preview')
 fs.writeFileSync(new URL(role+'.html',dir),html.replace('https://cloutfolio.xyz/logo.png','data:image/png;base64,'+logo).replace('https://cloutfolio.xyz/unsubscribe/preview','#preview'))
 fs.writeFileSync(new URL(role+'.txt',dir),text.replace('https://cloutfolio.xyz/unsubscribe/preview','[preview only]'))
}
