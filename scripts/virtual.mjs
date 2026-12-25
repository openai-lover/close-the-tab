import {chromium} from 'playwright'
import {start} from './local.mjs'
import {writeFileSync} from 'node:fs'
import {decide} from '../src/decision/index.ts'
const server=start()
let browser
try{
 browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
 const page=await browser.newPage({ignoreHTTPSErrors:true})
 const c=await page.context().newCDPSession(page)
 await c.send('WebAuthn.enable')
 await c.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',ctap2Version:'ctap2_1',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,hasPrf:true,hasHmacSecret:true,automaticPresenceSimulation:true}})
 const outbound=[]
 page.on('request',r=>{if(r.method()==='POST'){const payload=r.postDataJSON();outbound.push({path:new URL(r.url()).pathname,containsPrf:!!payload.reply?.clientExtensionResults?.prf})}})
 page.on('pageerror',e=>console.log(e.name,e.message.slice(0,120)))
 await page.goto('https://localhost:4543/practice.html')
 await page.click('#create')
 await page.waitForSelector('#a:enabled',{timeout:5000})
 const rows=[]
 for(const s of ['a','b','a','a']){
  if(rows.length){await Promise.all([page.waitForEvent('load'),page.click('#fresh')])}
  if(rows.length===3)await page.evaluate(()=>localStorage.removeItem('practice-public'))
  await page.click('#'+s)
  await page.waitForSelector('[data-measured]',{timeout:7000})
  rows.push(JSON.parse(await page.getAttribute('p[role]','data-measured')))
 }
 const withoutReference=rows.pop()
 const environment='Chromium virtual authenticator'
 const status=decide(rows,environment)
 if(status.status!=='verified'||withoutReference.same!==null||outbound.some(x=>x.containsPrf))throw Error('Check failed')
 const record={environment,browser:browser.version(),time:new Date().toISOString(),sdk:'2.0.1',rows,withoutReference,postCount:outbound.length,postsContainingPrf:outbound.filter(r=>r.containsPrf).length}
 console.log(status,rows.map(r=>r.ms))
 if(process.argv.includes('--record'))writeFileSync('evidence/address-match.json',JSON.stringify(record,null,2)+'\n')
}catch(e){console.error(e.message);process.exitCode=1}finally{await browser?.close();server.close()}
