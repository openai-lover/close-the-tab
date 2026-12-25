// The web binding resolves its WASM relative to import.meta.url. Node fetch cannot read file URLs.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const file=pathToFileURL(resolve('node_modules/@anomaorg/arm-bindings/generated/web/wasm-bindgen/index_bg.wasm'))
globalThis.fetch=async url=>{
 if(String(url)!==file.href)throw Error('Offline check cannot make network calls')
 return new Response(readFileSync(file),{headers:{'Content-Type':'application/wasm'}})
}
