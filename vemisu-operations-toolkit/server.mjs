import {createServer} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {execute,catalog} from './core.mjs';
const secret=process.env.VEMISU_API_KEY;
if(!secret||secret.length<32)throw new Error('Set VEMISU_API_KEY to a random secret of at least 32 characters');
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
function auth(req){const a=Buffer.from(req.headers.authorization||'');const b=Buffer.from('Bearer '+secret);return a.length===b.length&&timingSafeEqual(a,b)}
const server=createServer(async(req,res)=>{
try{
const path=new URL(req.url,'http://localhost').pathname;
if(req.method==='GET'&&path==='/health')return send(res,200,{ok:true,version:'1.1.0'});
if(req.method==='GET'&&path==='/v1/tools')return send(res,200,catalog.map(({id,title,description})=>({id,title,description})));
const match=path.match(/^\/v1\/tools\/([a-z-]+)$/);
if(req.method!=='POST'||!match||!catalog.some(x=>x.id===match[1]))return send(res,404,{error:'Not found'});
if(!auth(req))return send(res,401,{error:'Unauthorized'});
if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return send(res,415,{error:'Expected application/json'});
let size=0;const chunks=[];
for await(const chunk of req){size+=chunk.length;if(size>2_000_000){send(res,413,{error:'Input too large'});req.destroy();return}chunks.push(chunk)}
const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
if(!data||typeof data!=='object'||Array.isArray(data))return send(res,400,{error:'Expected JSON object'});
return send(res,200,{tool:match[1],result:execute(match[1],data)});
}catch(e){if(!res.headersSent)send(res,400,{error:'Invalid input'});}
});
server.requestTimeout=15000;server.headersTimeout=10000;server.maxHeadersCount=50;
server.listen(Number(process.env.PORT||8080),'0.0.0.0');
