// Isolated Chrome profile + CDP virtual CTAP2. Never selects a platform key.
import {chromium} from 'playwright'
import {start} from './local.mjs'
import {writeFileSync} from 'node:fs'
const server=start()
let browser
const origin='https://localhost:4543'
const report={at:new Date().toISOString(),sdk:'2.0.1',scope:'Isolated Chrome. Virtual credentials. No participants, physical keys, production account or funds.',
 physicalAttempts:0,participants:0,registrations:0,assertions:0,blockedReplays:0,leakedExtensions:0,externalRequests:0,rows:[]}
try{
 browser=await chromium.launch({channel:'chrome'})
 report.chrome=browser.version()
 const page=await browser.newPage({ignoreHTTPSErrors:true})
 const c=await page.context().newCDPSession(page)
 await c.send('WebAuthn.enable')
 await c.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',ctap2Version:'ctap2_1',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,hasPrf:true,hasHmacSecret:true,automaticPresenceSimulation:true}})
 page.setDefaultTimeout(8000)
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin!==origin){report.externalRequests++;return route.abort()}
  if(req.method()!=='POST'||!['/register','/verify'].includes(url.pathname))return route.continue()
  const fields=req.postDataJSON().reply.clientExtensionResults
  if(Object.keys(fields).length){report.leakedExtensions++;return route.abort()}
  const response=await route.fetch({maxRedirects:0})
  if(response.ok()&&url.pathname==='/register')report.registrations++
  if(response.ok()&&url.pathname==='/verify'){
   report.assertions++
   // Same assertion and already consumed challenge, before opening a new document.
   const replay=await route.fetch({maxRedirects:0})
   if(replay.status()===400&&await replay.text()==='false')report.blockedReplays++
   await replay.dispose()
  }
  await route.fulfill({response})
  await response.dispose()
 })
 const goto=async()=>{await page.goto(origin+'/practice.html')}
 const create=async()=>{await page.click('#create');await page.waitForSelector('#a:enabled')}
 const sessions=new Set()
 async function read(credential,setting,expected){
  await page.click('#'+setting.toLowerCase())
  const loc=page.locator('[data-measured]')
  const value=await loc.evaluate(e=>{
    const {session,fields,same,verified,credential,prf,format,ms}=JSON.parse(e.getAttribute('data-measured'))
    return {session,same,matches:fields.length===4?fields.filter(Boolean).length:null,verified:verified&&credential&&prf&&format,ms}
  })
  const {session,...row}=value
  if(!row.verified||!session||sessions.has(session)||row.same!==expected||row.matches!==(expected===false?0:expected===true?4:null))
    throw Error('Unexpected comparison')
  sessions.add(session)
  report.rows.push({credential,setting,...row})
 }
 await goto();await create()
 // Establish a baseline. Its four fields are never counted as a self-comparison.
 await page.click('#a');await page.waitForSelector('#fresh')
 await goto();await read(1,'A',true)
 await goto();await read(1,'B',false)
 await goto();await read(1,'A',true)
 // Keep the public reference fixed while selecting a second test credential.
 // The opaque credential selector never leaves this isolated profile.
 await page.evaluate(()=>{
  sessionStorage.setItem('previous-test-id',localStorage.getItem('practice-id'))
  localStorage.removeItem('practice-id')
 })
 await goto();await create();await read(2,'A',false)
 await goto();await read(2,'A',false)
 await page.evaluate(()=>{
  localStorage.setItem('practice-id',sessionStorage.getItem('previous-test-id'))
  sessionStorage.removeItem('previous-test-id')
 })
 await goto();await read(1,'A',true)
 await page.evaluate(()=>localStorage.removeItem('practice-public'))
 await goto();await read(1,'A',null)
 report.freshComparisons=sessions.size
 if(report.registrations!==2||report.assertions!==8||report.blockedReplays!==8||report.externalRequests||report.leakedExtensions)
   throw Error('Counter mismatch')
 if(process.argv.includes('--record'))writeFileSync('evidence/public/credential-switch.json',JSON.stringify(report,null,2)+'\n')
 console.log({verified:report.assertions,blockedReplays:report.blockedReplays,matches:report.rows.map(x=>x.matches)})
}catch(e){console.error('Incomplete virtual experiment',e.name,report.registrations,report.assertions,report.blockedReplays,report.rows.length);process.exitCode=1}
finally{await browser?.close();server.close()}
