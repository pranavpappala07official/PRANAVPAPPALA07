function bytesToBase64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlToBytes(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}
async function hmac(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign","verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function makeSession(secret) {
  const payload = JSON.stringify({exp:Date.now()+12*60*60*1000, nonce:crypto.randomUUID()});
  const encoded = bytesToBase64Url(new TextEncoder().encode(payload));
  const signature = bytesToBase64Url(await hmac(encoded,secret));
  return encoded+"."+signature;
}
async function validSession(token, secret) {
  if(!token || !token.includes(".")) return false;
  const [payload,signature] = token.split(".");
  if(!payload || !signature) return false;
  const expected = await hmac(payload,secret);
  let supplied;
  try{supplied=base64UrlToBytes(signature);}catch(e){return false;}
  if(expected.length!==supplied.length) return false;
  let diff=0;for(let i=0;i<expected.length;i++)diff|=expected[i]^supplied[i];
  if(diff!==0)return false;
  try{return JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))).exp>Date.now();}catch(e){return false;}
}
function cookieValue(request,name){
  const cookies=request.headers.get("Cookie")||"";
  const item=cookies.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));
  return item ? item.slice(name.length+1) : "";
}
function json(data,status=200,headers={}) {
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
export async function onRequestPost({request,env}) {
  if(!env.PASSCODE || !env.SESSION_SECRET) return json({error:"Server secrets are not configured."},503);
  let body;try{body=await request.json();}catch(e){return json({error:"Invalid request."},400);}
  const submitted=String(body.passcode||"");
  // Server-side comparison: the expected passcode is never sent to the browser.
  if(submitted.length!==4 || submitted!==env.PASSCODE) return json({error:"Incorrect passcode."},401);
  const token=await makeSession(env.SESSION_SECRET);
  return json({ok:true},200,{"Set-Cookie":`birthday_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`});
}
export async function onRequestGet({request,env}) {
  if(!env.SESSION_SECRET) return json({ok:false},503);
  const token=cookieValue(request,"birthday_session");
  return json({ok:await validSession(token,env.SESSION_SECRET)});
}
