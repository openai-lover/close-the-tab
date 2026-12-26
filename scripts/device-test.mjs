// Chrome's virtual authenticator only. Never attach to a person's profile.
import {chromium} from 'playwright'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
const host='https://close-the-tab-kyuminkim.vercel.app',live=process.argv.includes('--live')
const browser=await chromium.launch({channel:'chrome'})
const report={at:new Date().toISOString(),mode:live?'deployed HTTPS':'intercepted static build',authenticator:'Chrome virtual CTAP 2.1',physical:false,participants:0,browser:browser.version(),networkWrites:0,otherOrigins:0}
try{
 for(const prf of [true,false]){
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:prf?1365:390,height:800}})
  const page=await context.newPage()
  page.setDefaultTimeout(9000)
  const c=await context.newCDPSession(page)
  await c.send('WebAuthn.enable')
  const {authenticatorId}=await c.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',ctap2Version:'ctap2_1',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,hasPrf:prf,hasHmacSecret:prf,automaticPresenceSimulation:true}})
  assert(authenticatorId)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.name))
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.origin!==host){report.otherOrigins++;return r.abort()}
   if(r.request().method()!=='GET'||u.search||!/^\/(?:device.html|assets\/[a-zA-Z0-9._-]+)$/.test(u.pathname)){report.networkWrites++;return r.abort()}
   if(live)return r.continue()
   return r.fulfill({path:'dist'+u.pathname,headers:u.pathname==='/device.html'?{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'}:{}})
  })
  await page.goto(host+'/device.html')
  const waitReady=async()=>{await page.waitForFunction(()=>!document.querySelector('#go').disabled||document.querySelector('#go').hidden||document.querySelector('#status').classList.contains('warn'))}
  await waitReady()
  assert.equal(await page.locator('#go').innerText(),'Create practice passkey')
  if(process.env.REVIEW_DIR)await page.screenshot({path:process.env.REVIEW_DIR+'/trial-'+(prf?'wide':'mobile')+'.png'})
  const step=async()=>{
   await page.click('#go')
   await page.waitForFunction(()=>document.querySelector('#status').classList.contains('warn')||document.querySelector('#go').hidden||!document.querySelector('#go').disabled)
   if((await page.locator('#status').getAttribute('class'))==='warn')console.log((await page.locator('#status').innerText()).slice(0,84))
  }
  await step()
  assert.equal(await page.locator('#go').innerText(),'Build reference A')
  if(prf){
   if(!live){
    await page.evaluate(()=>{
     const get=navigator.credentials.get.bind(navigator.credentials)
     navigator.credentials.get=async()=>{navigator.credentials.get=get;throw new DOMException('Simulated cancel','NotAllowedError')}
    })
    await step()
    assert.match(await page.locator('#status').innerText(),/Cancelled/)
    assert.equal(await page.locator('li[data-result=future]').count(),5)
    report.cancellation='simulated NotAllowedError, no row recorded'
   }
   let rows=[]
   for(let i=0;i<5;i++){
    await step()
    const s=await page.locator('#results li').nth(i).innerText()
    rows.push(s)
    assert.match(s,[/Saved/,/Same.*4\/4/,/Different.*0\/4/,/Same.*4\/4/,/No reference/][i])
    assert(await page.evaluate(()=>Object.keys(sessionStorage).every(k=>['ctt.device.v1','ctt.reference.v1'].includes(k))&&!localStorage.length))
   }
   report.signIns=rows;report.registration=true
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('ctt.reference.v1')===null),true)
   if(process.env.REVIEW_DIR)await page.screenshot({path:process.env.REVIEW_DIR+'/trial-complete.png'})
  }else{
   await step()
   assert.match(await page.locator('#status').innerText(),/No PRF result/)
   report.unsupported='paused'
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await Promise.all([page.waitForEvent('load'),page.click('#clear')])
  await waitReady()
  assert.equal(await page.evaluate(()=>sessionStorage.length),0)
  assert.deepEqual(errors,[])
  await context.close()
 }
 assert.equal(report.networkWrites+report.otherOrigins,0)
 console.log(JSON.stringify(report))
 if(process.env.REVIEW_DIR)write(process.env.REVIEW_DIR+'/device-'+(live?'deployed':'build')+'.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
