import data from './manifest.json' with {type:'json'}
const pin='MCowBQYDK2VwAyEABCcZK7StOhK7hKQ7wxYtWCUSaKjat0FkSgcWLbVveBk='
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export async function config(origin:string, envelope=data){
 const {manifest:m, signature}=envelope
 const key=await crypto.subtle.importKey('spki',decode(pin),'Ed25519',false,['verify'])
 if(origin!==m.origin || m.rp!=='close-the-tab-kyuminkim.vercel.app' || m.version!=='device/1'||m.sdk!=='2.0.1'||!await crypto.subtle.verify('Ed25519',key,decode(signature),new TextEncoder().encode(JSON.stringify(m))))throw Error('Unrecognized practice build')
 return m
}
