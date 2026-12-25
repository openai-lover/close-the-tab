import './bootstrap.ts'
import {rebuild,compare} from '../src/anoma/address.ts'
import {config} from '../src/session/config.ts'
export async function check(){
 const {settings}=await config('https://localhost:4543')
 const credential={getClientExtensionResults:()=>({prf:{results:{first:new Uint8Array(32).fill(17)}}})}
 const [a,b,restored]=await Promise.all([settings.A,settings.B,settings.A].map(s=>rebuild(credential,s)))
 const changed=compare(a,b),original=compare(a,restored)
 return {source:'Synthetic PRF input, live local SDK + WASM',format:[true,true,true],changed,original,status:!changed.same && original.same?'verified':'rejected'}
}
