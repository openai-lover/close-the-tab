import {readFileSync,lstatSync} from 'node:fs'
import {X509Certificate} from 'node:crypto'
import {start} from './local.mjs'
if(process.argv.length!==3||process.argv[2]!=='--enable-local-practice'){
 console.error('Not started. Read README.md for the isolated, supervised procedure.')
 process.exit(2)
}
try{
 const paths=['.tls/localhost.crt','.tls/localhost.key']
 if(!lstatSync('.tls').isDirectory()||paths.some(p=>!lstatSync(p).isFile())||(lstatSync(paths[1]).mode&0o077)!==0)throw Error()
 const cert=readFileSync(paths[0])
 const x=new X509Certificate(cert)
 if(x.ca||x.subjectAltName!=='DNS:localhost'||Date.parse(x.validFrom)>Date.now()||Date.parse(x.validTo)<=Date.now())throw Error()
 const srv=start({cert,key:readFileSync(paths[1]),minVersion:'TLSv1.2'})
 srv.on('listening',()=>console.log('Manual test available only at https://localhost:4543/practice.html. Stop on any TLS warning.'))
 srv.on('error',()=>{console.error('Cannot bind loopback server.');process.exitCode=2})
 setTimeout(()=>srv.close(),15*60*1000).unref()
}catch{
 console.error('Not started. A valid local TLS leaf certificate and restricted test key are required.')
 process.exitCode=2
}
