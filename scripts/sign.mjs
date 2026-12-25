import {generateKeyPairSync,sign} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const {publicKey,privateKey}=generateKeyPairSync('ed25519')
const manifest={origin:'https://localhost:4543',rp:'localhost',sdk:'2.0.1',version:'practice/1',input:'close-the-tab/practice-only/constant',settings:{A:'Practice/1/creator',B:'Practice/2/creator'}}
const signature=sign(null,Buffer.from(JSON.stringify(manifest)),privateKey).toString('base64')
writeFileSync('src/session/manifest.json',JSON.stringify({manifest,signature},null,2)+'\n')
writeFileSync('src/session/pin.ts','export const pin = '+JSON.stringify(publicKey.export({format:'der',type:'spki'}).toString('base64'))+'\n')
