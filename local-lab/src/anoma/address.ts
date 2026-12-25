import {initArmBindings,createUserKeyringFromPasskey,extractUserPublicKeys,encodePayAddress,decodePayAddress,getPayAddressFromKeyring,isValidPayAddress} from '@anomaorg/anoma-app-sdk'
let ready:Promise<void>|undefined
export const names=['authorityPublicKey','discoveryPublicKey','encryptionPublicKey','nullifierKeyCommitment'] as const
export function compare(a:string,b:string){
 if(!isValidPayAddress(a)||!isValidPayAddress(b))throw Error('Invalid format')
 const x=decodePayAddress(a),y=decodePayAddress(b)
 const fields=names.map(k=>x[k].length===y[k].length && x[k].every((v,i)=>v===y[k][i]))
 return {fields,same:fields.every(Boolean)&&a===b&&encodePayAddress(y)===b}
}
export async function rebuild(credential:Parameters<typeof createUserKeyringFromPasskey>[0],salt:string){
 await (ready??=initArmBindings())
 const keyring=createUserKeyringFromPasskey(credential,salt)
 const address=encodePayAddress(extractUserPublicKeys(keyring))
 if(!isValidPayAddress(address)||getPayAddressFromKeyring(keyring)!==address||encodePayAddress(decodePayAddress(address))!==address)throw Error('SDK round trip failed')
 return address
}
export const short=(addr:string)=>addr.slice(0,8)+'…'+addr.slice(-7)
