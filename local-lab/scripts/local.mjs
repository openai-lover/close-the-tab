import {createServer} from 'node:https'
import {readFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {verifyAuthenticationResponse,verifyRegistrationResponse} from '@simplewebauthn/server'
const origin='https://localhost:4543',rp='localhost',cache=new Map,accounts=new Map
function ephemeral(){
 const dir=mkdtempSync(tmpdir()+'/practice-')
 const key=dir+'/key.pem',cert=dir+'/cert.pem'
 execFileSync('openssl',['req','-new','-newkey','rsa:2048','-nodes','-x509','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost','-keyout',key,'-out',cert],{stdio:'ignore'})
 const tls={key:readFileSync(key),cert:readFileSync(cert)}
 unlinkSync(key);unlinkSync(cert);rmdirSync(dir)
 return tls
}
export function start(tls=ephemeral()){
 const server=createServer(tls,async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Permissions-Policy','publickey-credentials-create=(self), publickey-credentials-get=(self)')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
  try {
   if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!=='localhost:4543')throw Error()
   const p=req.url
   if(req.method==='GET'){
    if(!/^\/(?:assets\/[a-zA-Z0-9_.-]+|practice.html)?$/.test(p))throw Error()
    res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',wasm:'application/wasm'})[p.split('.').at(-1)]??'text/html')
    return res.end(readFileSync('dist'+(p==='/'?'/practice.html':p)))
   }
   if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')throw Error()
   let str=''
   for await(const buf of req){str+=buf;if(str.length>12000)throw Error()}
   const {challenge,reply}=JSON.parse(str)
   res.setHeader('Content-Type','application/json')
   if(p==='/challenge'){
    for(const [k,t] of cache)if(t<Date.now())cache.delete(k)
    if(cache.size>=16||accounts.size>=16)throw Error()
    const c=randomBytes(32).toString('base64url')
    cache.set(c,Date.now()+90000)
    return res.end(JSON.stringify(c))
   }
   const expiry=cache.get(challenge)
   if(!expiry||expiry<Date.now()||!cache.delete(challenge)||Object.keys(reply.clientExtensionResults).length)throw Error()
   const opts={response:reply,expectedOrigin:origin,expectedChallenge:challenge,expectedRPID:rp,requireUserVerification:true}
   if(p==='/register'){
    const r=await verifyRegistrationResponse(opts)
    if(!r.verified||!r.registrationInfo||accounts.has(reply.id))throw Error()
    accounts.set(reply.id,r.registrationInfo.credential)
   }else if(p==='/verify'){
    const credential=accounts.get(reply.id)
    if(!credential)throw Error()
    const r=await verifyAuthenticationResponse({...opts,credential})
    if(!r.verified)throw Error()
    credential.counter=r.authenticationInfo.newCounter
   }else throw Error()
   res.end('true')
  } catch {res.writeHead(400);res.end('false')}
 })
 return server.listen(4543,'127.0.0.1')
}
