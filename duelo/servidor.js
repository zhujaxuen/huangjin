// Servidor do duelo neste computador. Uso: node duelo/servidor.js  ->  http://localhost:8100
// Sem dependências; só aceita conexões daqui (127.0.0.1). As regras ficam em nucleo.js, o mesmo código que roda na Cloudflare (worker.mjs).
// SITE=1 liga o modo do site (sem exemplos, robô fora do ranking, travas). Placar: duelo/placar.db ou placar-site.db (fora do git).
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{DatabaseSync}=require("node:sqlite"),N=require("./nucleo.js");
const SITE=process.env.SITE==="1",PORTA=+process.env.PORT||8100,ARQ=process.env.PLACAR||path.join(__dirname,SITE?"placar-site.db":"placar.db"),PUB=path.join(__dirname,"publico"),FLAGS=path.join(__dirname,"../node_modules/flag-icons/flags/4x3");
const RAPIDO=+process.env.RAPIDO||1; // testes: divide as esperas
const db=new DatabaseSync(ARQ),prep={};db.exec("PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL");
const nucleo=N.cria({sql:(q,...p)=>(prep[q]=prep[q]||db.prepare(q)).all(...p),site:SITE,rapido:RAPIDO});
// placar antigo do protótipo (placar.json): lido uma vez, sem apagar
const velho=path.join(__dirname,"placar.json");if(nucleo.novo&&!SITE&&!process.env.PLACAR&&fs.existsSync(velho)){nucleo.importa(JSON.parse(fs.readFileSync(velho,"utf8")));nucleo.relogio()}
setInterval(()=>nucleo.relogio(),30000).unref();
const TIPO={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml"},base="window.B="+N.BASE(SITE);
const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x").pathname;const ok=(b,t)=>{r.writeHead(200,{"Content-Type":t,"Cache-Control":"no-store"});r.end(b)};
 if(u==="/base.js")return ok(base,TIPO[".js"]);
 if(u.startsWith("/figura/")){const c=nucleo.figura(u.slice(8));if(c)return ok(N.limpa(fs.readFileSync(path.join(FLAGS,c+".svg"),"utf8")),TIPO[".svg"])}
 const f={"/":"index.html","/app.js":"app.js","/estilo.css":"estilo.css"}[u];if(f)return ok(fs.readFileSync(path.join(PUB,f)),TIPO[path.extname(f)]);
 r.writeHead(404);r.end("nada aqui")});
// WebSocket à mão, para não depender de nada
srv.on("upgrade",async(q,s)=>{const k=q.headers["sec-websocket-key"],o=q.headers.origin;let host;try{host=o&&new URL(o).host}catch(e){host="?"}if(!k||(o&&host!==q.headers.host))return s.destroy();s.on("error",()=>tchau());
 let buf=Buffer.alloc(0),saiu=false,con=null;const tchau=()=>{if(saiu)return;saiu=true;if(con)con.fechou();s.destroy()};s.on("close",tchau);
 const quadro=(op,b)=>{b=Buffer.from(b||"");const h=b.length<126?Buffer.from([128|op,b.length]):b.length<65536?Buffer.from([128|op,126,b.length>>8,b.length&255]):(()=>{const x=Buffer.alloc(10);x[0]=128|op;x[1]=127;x.writeBigUInt64BE(BigInt(b.length),2);return x})();if(!s.destroyed)s.write(Buffer.concat([h,b]))};
 const rede=await nucleo.rede(RAPIDO>1&&q.headers["x-teste-ip"]||s.remoteAddress);if(saiu)return;con=nucleo.abre({envia:t=>quadro(1,t),fecha(){quadro(8);s.end()}},rede);if(!con)return tchau();
 s.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+crypto.createHash("sha1").update(k+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64")+"\r\n\r\n");s.setNoDelay(true);
 s.on("data",d=>{buf=Buffer.concat([buf,d]);while(buf.length>=6){const op=buf[0]&15;let n=buf[1]&127,p=2;if(!(buf[1]&128)||!(buf[0]&128)||n===127)return tchau();if(n===126){n=buf.readUInt16BE(2);p=4}if(n>4096)return tchau();if(buf.length<p+4+n)return;
   const mk=buf.subarray(p,p+4),b=Buffer.from(buf.subarray(p+4,p+4+n));for(let i=0;i<n;i++)b[i]^=mk[i&3];buf=buf.subarray(p+4+n);if(op===8)return tchau();if(op===9)quadro(10,b);else if(op===1)con.recebe(b.toString())}})});
srv.listen(PORTA,"127.0.0.1",()=>console.log("Divisa em http://localhost:"+PORTA+(SITE?" (modo do site)":"")));
