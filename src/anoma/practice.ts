import {rebuild,compare,short} from './address.ts'
import settings from '../session/manifest.json' with {type:'json'}

// No WebAuthn API, user input, key export, network sink or persistence.
export async function practice(){
  const start=performance.now()
  const bytes=crypto.getRandomValues(new Uint8Array(32))
  const synthetic={getClientExtensionResults:()=>({prf:{results:{first:bytes}}})}
  const {A,B}=settings.manifest.settings
  try {
    const addresses:string[]=[]
    for(const setting of [A,A,B,A]) addresses.push(await rebuild(synthetic,setting))
    const checks=addresses.slice(1).map(x=>compare(addresses[0],x))
    const counts=checks.map(r=>r.fields.filter(Boolean).length)
    if(!checks[0].same||checks[1].same||counts[1]!==0||!checks[2].same)
      throw Error('Unexpected key comparison')
    return {labels:addresses.map(short),counts,ms:Math.round(performance.now()-start)}
  } finally {
    bytes.fill(0)
  }
}
