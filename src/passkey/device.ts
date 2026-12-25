import "../common.css"
import "./device.css"
import {config} from '../session/config.ts'
import {rebuild,compare,short} from '../anoma/address.ts'
import type {Row} from '../decision/index.ts'
const info=document.querySelector('p[role]')!
const button=(id:string)=>document.getElementById(id) as HTMLButtonElement
const say=(s:string)=>{info.textContent=s}
const session=crypto.randomUUID()
let closed=false
window.addEventListener('pageshow',e=>{if(e.persisted){closed=true;say('Stale page. Reopen practice.')}})
window.addEventListener('pagehide',()=>{closed=true})
async function post(path:string,params:object){
 const response=await fetch('/'+path,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)})
 if(!response.ok)throw Error('Verification failed')
 return response.json()
}
async function verify(setting:'A'|'B'|null){
 const t=performance.now()
 const m=await config(location.origin)
 const id=localStorage.getItem('practice-id')
 const challenge:string=await post('challenge',{})
 const bytes=(s:string)=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const common={challenge:bytes(challenge),timeout:60000}
 say('Verifying')
 if(!setting){
  if(id)throw Error('Existing credential')
  const cred=await navigator.credentials.create({publicKey:{...common,rp:{id:m.rp,name:'Close the Tab practice'},user:{id:crypto.getRandomValues(new Uint8Array(32)),name:'Practice only',displayName:'Practice only'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{residentKey:'required',userVerification:'required'},extensions:{prf:{}}}})
  if(!(cred instanceof PublicKeyCredential))throw Error()
  await post('register',{challenge,reply:{...cred.toJSON(),clientExtensionResults:{}}})
  localStorage.setItem('practice-id',cred.id)
  location.replace('/practice.html')
  return
 }
 if(!id)throw Error()
 const cred=await navigator.credentials.get({publicKey:{...common,rpId:m.rp,userVerification:'required',allowCredentials:[{type:'public-key',id:bytes(id)}],extensions:{prf:{eval:{first:new TextEncoder().encode(m.input)}}}}})
 if(!(cred instanceof PublicKeyCredential)||cred.id!==id)throw Error()
 await post('verify',{challenge,reply:{...cred.toJSON(),clientExtensionResults:{}}})
 if(!cred.getClientExtensionResults().prf?.results?.first){say('Unknown · PRF unavailable');return}
 say('Rebuilding')
 const address=await rebuild(cred,m.settings[setting])
 if(closed||id!==localStorage.getItem('practice-id'))throw Error()
 const first=!localStorage.getItem('practice-registered')
 const original=localStorage.getItem('practice-public')
 if(first&&setting==='A'){localStorage.setItem('practice-public',address);localStorage.setItem('practice-registered',m.version)}
 const matched=original?compare(original,address):null
 const row:Row={session,setting,label:short(address),format:true,fields:matched?.fields??(first?[true,true,true,true]:[]),same:matched?.same??null,verified:true,prf:true,credential:true,ms:Math.round(performance.now()-t)}
 info.setAttribute('data-measured',JSON.stringify(row))
 say(row.label+' · Valid format · '+(first?'Reference created':!matched?'No reference':row.same?'Same address on this device':'Different receiving address'))
 closed=true
 const next=document.createElement('button')
 next.id='fresh';next.textContent='Open a fresh session'
 next.onclick=()=>location.replace('/practice.html')
 info.after(next)
}
for(const [key,setting] of [['create',null],['a','A'],['b','B']] as const){
 button(key).disabled=key==='create'?!!localStorage.getItem('practice-id'):!localStorage.getItem('practice-id')||key==='b'&&!localStorage.getItem('practice-registered')
 button(key).onclick=async()=>{
  if(closed)return
  try{await navigator.locks.request('practice',{ifAvailable:true},async lock=>{
   if(!lock||closed)throw Error()
   await verify(setting)
  })}catch(e){say(e instanceof DOMException&&e.name==='NotAllowedError'?'Unknown · Cancelled or timed out':'Unknown · Check the local origin, passkey and session')}
 }
}
button('clear').onclick=()=>{for(const name of ['practice-id','practice-public','practice-registered'])localStorage.removeItem(name);location.reload()}
