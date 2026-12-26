// O duelo na Cloudflare. Um só objeto ("arena") cuida de tudo: fila, duelos, placar e votação, com o mesmo nucleo.js do computador.
// Um objeto ligado o dia inteiro gasta 10.800 GB-s; o plano grátis dá 13.000 por dia. As telas saem da pasta nuvem/ (node duelo/montar.js).
import N from "./nucleo.js";
export class Arena{
 constructor(ctx){this.ctx=ctx;this.n=N.cria({sql:(q,...p)=>ctx.storage.sql.exec(q,...p).toArray(),site:true});ctx.blockConcurrencyWhile(async()=>{if(await ctx.storage.getAlarm()==null)await ctx.storage.setAlarm(this.n.proxima())})}
 async alarm(){try{this.n.relogio()}catch(e){console.error("relogio",e)}await this.ctx.storage.setAlarm(this.n.proxima())}
 async fetch(req){const u=new URL(req.url);
  if(u.pathname.startsWith("/figura/")){const c=this.n.figura(u.pathname.slice(8));return new Response(c,{status:c?200:404})}
  const rede=await this.n.rede(req.headers.get("x-rede-ip")),[c,s]=Object.values(new WebSocketPair());s.accept();
  const con=this.n.abre({envia(t){try{s.send(t)}catch(e){}},fecha(){try{s.close(1000)}catch(e){}}},rede);if(!con){s.close(1013);return new Response(null,{status:101,webSocket:c})}
  s.addEventListener("message",e=>con.recebe(e.data));const tchau=()=>{con.fechou();try{s.close(1000)}catch(e){}};s.addEventListener("close",tchau);s.addEventListener("error",tchau);
  return new Response(null,{status:101,webSocket:c})}}
export default{async fetch(req,env){const u=new URL(req.url),arena=()=>env.ARENA.get(env.ARENA.idFromName("brasil"),{locationHint:"sam"}); // o mais perto do Brasil que houver
 if(u.pathname==="/ws"){let o;try{o=new URL(req.headers.get("Origin")).host}catch(e){}if(req.headers.get("Upgrade")!=="websocket"||o!==u.host)return new Response("nada aqui",{status:403});
  const r=new Request(req);r.headers.set("x-rede-ip",req.headers.get("CF-Connecting-IP")||"");return arena().fetch(r)}
 if(u.pathname.startsWith("/figura/")){const r=await arena().fetch(new Request(u));if(r.status!==200)return new Response("nada aqui",{status:404});const f=await env.ASSETS.fetch(new Request(new URL("/bandeiras/"+await r.text()+".svg",u)));return new Response(f.body,{status:f.status,headers:{"Content-Type":"image/svg+xml","Cache-Control":"no-store"}})}
 return new Response("nada aqui",{status:404})}}; // /bandeiras/ cai aqui de propósito: o nome do arquivo entregaria a resposta
