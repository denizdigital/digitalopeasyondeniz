import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { notifyRequest } from './notify.ts';

// The destination is outside Vite's public root, including in development.
export const inbox = resolve(process.env.DDO_INBOX_DIR || (process.env.DDO_DATA_DIR ? join(process.env.DDO_DATA_DIR, 'inbox') : join(process.env.LOCALAPPDATA || homedir(), 'DDO', 'inbox')));
const hits = new Map<string, {until:number;count:number}>();
export async function contact(req:IncomingMessage,res:ServerResponse) {
  const respond=(code:number,value:object)=>{
    res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify(value));
  };
  if(req.method!=='POST')return respond(405,{error:'POST gerekli.'});
  if(req.headers.origin){
    try{if(new URL(req.headers.origin).host!==req.headers.host)return respond(403,{error:'Geçersiz kaynak.'});}
    catch{return respond(403,{error:'Geçersiz kaynak.'});}
  }
  if(!req.headers['content-type']?.startsWith('application/json'))return respond(415,{error:'JSON gerekli.'});
  const now=Date.now(), key=req.socket.remoteAddress||'local';
  for(const [ip,bucket] of hits)if(bucket.until<=now)hits.delete(ip);
  const bucket=hits.get(key)??{until:now+600_000,count:0};
  if(bucket.count>=10)return respond(429,{error:'Daha sonra yeniden deneyin.'});
  bucket.count++;hits.set(key,bucket);
  const chunks:Buffer[]=[];let size=0;
  try{
    for await(const chunk of req){const data=Buffer.from(chunk);size+=data.length;if(size>16384)return respond(413,{error:'Talep çok büyük.'});chunks.push(data);}
  }catch{return respond(400,{error:'Eksik istek.'});}
  let entry:Record<string,unknown>;
  try{entry=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return respond(400,{error:'Geçersiz içerik.'});}
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||entry.website)return respond(422,{error:'Geçersiz talep.'});
  const read=(name:string,max:number)=>typeof entry[name]==='string'&&entry[name].trim().length<=max?entry[name].trim():'';
  const name=read('name',100),email=read('email',254),message=read('message',2500),business=read('business',90),service=read('service',120);
  if(!name||!business||!service||message.length<10||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))return respond(422,{error:'Alanları kontrol edin.'});
  const reference='DDO-'+randomUUID().slice(0,8).toUpperCase();
  try{
    await mkdir(inbox,{recursive:true,mode:0o700});
    const record={reference,date:new Date().toISOString(),business,service,name,email,message};
    await appendFile(join(inbox,'proje-talepleri.ndjson'),JSON.stringify(record)+'\n',{encoding:'utf8',mode:0o600});
    respond(201,{reference});
    // After the request is safely stored: the optional notification, its outcome recorded for the panel.
    const notified=await notifyRequest(record);
    if(notified!=='off')await appendFile(join(inbox,'bildirimler.ndjson'),JSON.stringify({reference,notified,date:new Date().toISOString()})+'\n',{encoding:'utf8',mode:0o600}).catch(()=>{});
  }catch{if(!res.headersSent)respond(503,{error:'Talep kaydedilemedi.'});}
}
