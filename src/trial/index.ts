import '../common.css'
import './style.css'
import {verifyRegistrationResponse,verifyAuthenticationResponse} from '@simplewebauthn/server'
import {compare,rebuild} from '../anoma/address.ts'
import {config} from './verify.ts'

const el=(id:string)=>document.getElementById(id)!
const go=el('go') as HTMLButtonElement
const reset=el('clear') as HTMLButtonElement
const key='ctt.device.v1',ref='ctt.reference.v1'
const marks=['Original A','Repeat A','Change to B','Restore A','Without reference']
const actions=['Build reference A','Repeat with A','Change to B','Restore A','Check without reference']
const encode=(data:ArrayBuffer|Uint8Array)=>btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const decode=(s:string)=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
type Observation={setting:'A'|'B',fields:number|null,result:'match'|'mismatch'|'reference'|'unknown',ms:number}
type Trial={version:string,id:string,publicKey:string,counter:number,rows:Observation[],expires:number}
const state=()=>sessionStorage.getItem(key)
const display=(msg:string,warn=false)=>{el('status').textContent=msg;el('status').className=warn?'warn':''}
const stop=(msg:string)=>{go.disabled=true;go.textContent='Trial paused';display(msg,true)}
let closed=false
const startState=state()
const registered:Trial|null=startState?JSON.parse(startState):null
const rows:Observation[]=registered?.rows??[]
const step=rows.length
const sheet=el('results')
for(const [i,name] of marks.entries()){
 const row=rows[i],li=document.createElement('li'),label=document.createElement('span')
 li.dataset.result=row?.result??'future'
 li.append(name,label)
 label.textContent=!row?'—':row.result==='reference'?'Valid · Saved':row.result==='unknown'?'No reference':(row.result==='match'?'Same':'Different')+' · '+row.fields+'/4'
 sheet.append(li)
}
function review(){
 if(!rows.length)return
 const last=rows.at(-1)!
 const desc={match:'Same address on this device.',mismatch:'Different address. Pause before sharing.',reference:'Reference ready. Rebuild it in a fresh session.',unknown:'Valid address. No reference to compare.'}
 el('verdict').textContent=desc[last.result]
 el('verdict').className=last.result==='mismatch'?'warn':''
 const times=rows.map(r=>r.ms).join(' / ')
 el('cap').textContent='Anoma SDK 2.0.1 · Verified sign-ins '+rows.length+' · Valid formats '+rows.length+' · Time including user interaction (ms) '+times
}
review()
function alive(){
 if(closed||startState!==state()||(registered&&registered.expires<=Date.now()))throw Error('stale')
}
const controller=new AbortController()
addEventListener('pagehide',()=>{closed=true;controller.abort()})
addEventListener('pageshow',e=>{if(e.persisted)stop('Stale page. Reload this tab to continue.')})
reset.onclick=()=>{closed=true;controller.abort();sessionStorage.removeItem(key);sessionStorage.removeItem(ref);location.replace(location.pathname)}
function save(t:Trial){
 alive();sessionStorage.setItem(key,JSON.stringify(t));closed=true;location.replace(location.pathname)
}
async function boot(){
 if(!window.isSecureContext||window.top!==window.self||!window.PublicKeyCredential||!navigator.locks)throw Error()
 const m=await config(location.origin)
 const caps=await PublicKeyCredential.getClientCapabilities?.().catch(()=>({} as Record<string,boolean>))
 if(registered?.version&&registered.version!==m.version)throw Error()
 alive()
 if(step>=5){
  go.hidden=true
  const ok=rows.map(r=>r.result).join('/')==='reference/match/mismatch/match/unknown'&&rows[2].fields===0
  el('intro').textContent='You finished the trial. Clear the trial and remove the practice passkey separately.'
  display(ok?'Compared all four fields. Changing the SDK setting changed the address. Restoring A reproduced it.':'The observed results differ from the proposed example. Keep the actual results.',!ok)
  return
 }
 if(!registered){
  el('intro').textContent='Create one new “Practice only” passkey. Approve each of five sign-ins yourself. Your passkey manager may sync it. Verification happens in this tab. No payment or wallet connection.'
  go.textContent='Create practice passkey'
  display(caps?.['extension:prf']===false?'This browser reports no PRF support. Use a compatible browser.':'Use a new test credential only. Device support is checked after sign-in.',caps?.['extension:prf']===false)
  if(caps?.['extension:prf']===false){go.disabled=true;return}
 }else{
  el('part').textContent='Sign-in '+(step+1)+' of 5'
  el('intro').textContent=['Use the passkey you just created to make a comparison address.','Check the same setting with the same passkey in a new document.','Change only the SDK setting. Keep the same practice passkey.','Use the original SDK setting again. Will this match the reference?','The original comparison address has been removed. Make one last address without a reference.'][step]
  go.textContent=actions[step]
  display('Use only the “Practice only” passkey created in this tab.')
 }
 go.disabled=false
 go.onclick=async e=>{
  if(!e.isTrusted||closed||go.disabled)return
  go.disabled=true
  display('Preparing a fresh challenge…')
  try{
   await navigator.locks.request('ctt.device.trial',{ifAvailable:true},async lock=>{
    if(!lock)throw Error('busy')
    alive()
    const begin=performance.now(),challenge=crypto.getRandomValues(new Uint8Array(32))
    const common={challenge,timeout:90000}
    const opts={expectedOrigin:m.origin,expectedRPID:m.rp,expectedChallenge:encode(challenge),requireUserVerification:true}
    const signal=controller.signal
    display('Waiting for your device…')
    if(!registered){
     const cred=await navigator.credentials.create({signal,publicKey:{...common,rp:{name:'Close the Tab practice',id:m.rp},user:{id:crypto.getRandomValues(new Uint8Array(32)),name:'Practice only',displayName:'Practice only'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{residentKey:'required',userVerification:'required'},attestation:'none',extensions:{prf:{}}}})
     if(!(cred instanceof PublicKeyCredential)||!(cred.response instanceof AuthenticatorAttestationResponse))throw Error()
     const r=await verifyRegistrationResponse({...opts,response:{id:cred.id,rawId:encode(cred.rawId),type:'public-key',clientExtensionResults:{},response:{clientDataJSON:encode(cred.response.clientDataJSON),attestationObject:encode(cred.response.attestationObject)}}})
     if(!r.verified||!r.registrationInfo||r.registrationInfo.credential.id!==cred.id)throw Error()
     const {id,publicKey,counter}=r.registrationInfo.credential
     if(performance.now()-begin>90000)throw Error()
     alive();sessionStorage.removeItem(ref)
     save({id,publicKey:encode(publicKey),version:m.version,counter,rows:[],expires:Date.now()+30*60*1000})
     return
    }
    const cred=await navigator.credentials.get({signal,publicKey:{...common,rpId:m.rp,userVerification:'required',allowCredentials:[{type:'public-key',id:decode(registered.id)}],extensions:{prf:{eval:{first:new TextEncoder().encode(m.input)}}}}})
    if(!(cred instanceof PublicKeyCredential)||cred.id!==registered.id||!(cred.response instanceof AuthenticatorAssertionResponse))throw Error()
    const {clientDataJSON,authenticatorData,signature}=cred.response
    const check=await verifyAuthenticationResponse({...opts,credential:{id:registered.id,publicKey:decode(registered.publicKey),counter:registered.counter},response:{id:cred.id,rawId:encode(cred.rawId),type:'public-key',clientExtensionResults:{},response:{clientDataJSON:encode(clientDataJSON),authenticatorData:encode(authenticatorData),signature:encode(signature)}}})
    if(!check.verified||performance.now()-begin>90000)throw Error()
    alive()
    if(!cred.getClientExtensionResults().prf?.results?.first){stop('Sign-in verified. No PRF result on this device. Address comparison unavailable.');return}
    const setting=step===2?'B':'A'
    display('Rebuilding the receiving address…')
    const address=await rebuild(cred,m.settings[setting])
    alive()
    const saved=sessionStorage.getItem(ref)
    if(step>0&&step<4&&!saved)throw Error('missing')
    if(step===4&&saved!==null)throw Error()
    const match=saved?compare(saved,address):null
    if(step===0)sessionStorage.setItem(ref,address)
    const row:Observation={setting,ms:Math.round(performance.now()-begin),result:step===0?'reference':!match?'unknown':match.same?'match':'mismatch',fields:match?match.fields.filter(Boolean).length:null}
    if(step===3)sessionStorage.removeItem(ref)
    save({...registered,rows:[...rows,row],counter:check.authenticationInfo.newCounter})
   })
  }catch(err){
   if(closed)return
   if(err instanceof DOMException&&err.name==='NotAllowedError'){display('Cancelled or timed out. No result recorded. Retry only with your practice key.',true);go.disabled=false}
   else stop('Unverified. Check this tab, browser and credential. Clear the trial before restarting.')
  }
 }
}
void boot().catch(()=>stop('Unavailable here. Use the original HTTPS site and a compatible browser.'))
