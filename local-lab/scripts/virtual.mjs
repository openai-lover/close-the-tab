import {chromium} from 'playwright'
import {start} from './local.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as a} from 'node:assert'
import {once} from 'node:events'
import {decide} from '../src/decision/index.ts'
const origin='https://localhost:4543'
const m=JSON.parse(readFileSync('src/session/manifest.json')).manifest
const sdk=JSON.parse(readFileSync('node_modules/@anomaorg/anoma-app-sdk/package.json')).version
const environment='Chromium virtual authenticator'
const report={environment,device:'CTAP2.1 internal, simulated user verification',sdk,time:new Date().toISOString(),os:process.platform,arch:process.arch,physicalAttempts:0,physical:'unverified',participants:0,externalRequests:0,unexpectedStorageNames:0,postCount:0,exposedExtensions:0,checkpoints:[]}
let browser,server
try{
 a.equal(sdk,'2.0.1')
 server=start()
 await once(server,'listening')
 browser=await chromium.launch({channel:'chrome'})
 report.browser=browser.version()
 const page=await browser.newPage({ignoreHTTPSErrors:true,serviceWorkers:'block'})
 page.setDefaultTimeout(6000)
 const c=await page.context().newCDPSession(page)
 await c.send('WebAuthn.enable')
 const simulated=async prf=>{
  const r=await c.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',ctap2Version:'ctap2_1',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,hasPrf:prf,hasHmacSecret:prf,automaticPresenceSimulation:true}})
  a.ok(r.authenticatorId)
  return r.authenticatorId
 }
 const id=await simulated(true)
 await page.route('**/*',r=>{
  const q=r.request()
  if(new URL(q.url()).origin!==origin){report.externalRequests++;return r.abort()}
  if(q.method()==='POST'){
   report.postCount++
   if(Object.keys(q.postDataJSON().reply?.clientExtensionResults??{}).length)report.exposedExtensions++
  }
  return r.continue()
 })
 await page.addInitScript(({input})=>{
  const real=navigator.credentials.get.bind(navigator.credentials)
  navigator.credentials.get=async options=>{
   const bytes=options.publicKey.extensions.prf.eval.first
   if(new TextDecoder().decode(bytes)!==input)throw Error('Wrong PRF input')
   window.fixedInput=true
   return real(options)
  }
 },{input:m.input})
 await page.goto(origin+'/practice.html')
 const agree=async key=>{
  await page.click('summary')
  a.ok(await page.locator('#'+key).isDisabled())
  await page.check('#opt')
  await page.click('#'+key)
 }
 const fresh=async(selector)=>Promise.all([page.waitForEvent('load'),page.click(selector)])
 const register=async()=>Promise.all([page.waitForEvent('load'),agree('create')])
 await page.waitForFunction(()=>!document.getElementById('support').textContent.includes('Checking'))
 report.browserCapability=await page.locator('#support').innerText()
 a.equal(report.postCount,0)
 await register()
 const observations=[]
 for(const key of ['a','a','b','a','a']){
  if(observations.length)await fresh('#fresh')
  if(observations.length===4){
   await page.evaluate(()=>{
    const old=localStorage.getItem('practice-public')
    localStorage.setItem('practice-public',old.slice(0,-1)+'!')
   })
   await agree('a')
   await page.waitForFunction(()=>document.querySelector('p[role]').innerText.includes('Unknown'))
   a.equal(await page.locator('[data-measured]').count(),0)
   report.malformed='Character mutation in comparison address remained unverified'
   await fresh('#drop')
  }
  await agree(key)
  await page.waitForSelector('[data-measured]')
  const row=JSON.parse(await page.getAttribute('p[role]','data-measured'))
  observations.push(row)
  a.ok(await page.evaluate(()=>window.fixedInput===true))
  a.equal(await page.locator('a[href],canvas,img,svg,video').count(),0)
  report.unexpectedStorageNames+=await page.evaluate(()=>Object.keys(localStorage).filter(k=>!['practice-id','practice-public','practice-registered'].includes(k)).length+sessionStorage.length)
  report.checkpoints.push({setting:row.setting,same:row.same,fields:row.same===null?[]:row.fields,prf:row.prf,fixedInput:true,credentialVerified:row.verified,format:row.format,ms:row.ms})
 }
 a.equal(new Set(observations.map(r=>r.session)).size,5)
 a.equal(observations[1].same,true)
 a.equal(observations[4].same,null)
 a.equal(observations[4].fields.length,0)
 a.equal(decide([observations[0],observations[2],observations[3]],environment).status,'verified')
 a.ok(observations[2].fields.every(x=>!x))
 await fresh('#fresh')
 await page.evaluate(()=>localStorage.setItem('practice-registered','other/invalid'))
 const count=report.postCount
 await agree('a')
 await page.waitForFunction(()=>document.querySelector('p[role]').innerText.includes('Unknown'))
 a.equal(report.postCount,count)
 report.badRevision='rejected before challenge'
 await fresh('#clear')
 a.equal(await page.evaluate(()=>localStorage.length),0)
 await c.send('WebAuthn.removeVirtualAuthenticator',{authenticatorId:id})
 await simulated(false)
 await register()
 await agree('a')
 await page.waitForFunction(()=>document.querySelector('p[role]').innerText.includes('PRF unavailable'))
 a.equal(await page.locator('[data-measured]').count(),0)
 report.secondCredential='New virtual authenticator without PRF. Unknown, no address result.'
 a.equal(report.postCount,18)
 a.equal(report.exposedExtensions+report.externalRequests+report.unexpectedStorageNames,0)
 report.outcome='Virtual A/A/B/A and no reference matched expectations. No physical claim.'
 writeFileSync('observations/virtual.json',JSON.stringify(report,null,2)+'\n')
 console.log(report.outcome)
}catch(e){
 console.error('Virtual check stopped.',e.name,e.stack?.split('\n').find(x=>x.includes('virtual.mjs'))?.split('virtual.mjs').at(-1))
 process.exitCode=1
}finally{await browser?.close();server?.close()}
