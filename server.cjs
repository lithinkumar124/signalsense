'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
function createApp({directory=__dirname,databasePath=path.join(directory,'data/experiments.sqlite')}={}){
  fs.mkdirSync(path.dirname(databasePath),{recursive:true});
  const db=new DatabaseSync(databasePath);db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS experiments(id TEXT PRIMARY KEY,name TEXT NOT NULL,payload TEXT NOT NULL,created_at TEXT NOT NULL)');
  const insert=db.prepare('INSERT INTO experiments(id,name,payload,created_at) VALUES(?,?,?,?)'),list=db.prepare('SELECT id,name,created_at FROM experiments ORDER BY rowid DESC LIMIT 200'),get=db.prepare('SELECT * FROM experiments WHERE id=?');
  const root=path.resolve(directory,'public'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
  const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
  const server=http.createServer(async(req,res)=>{
    let route;try{route=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{return send(res,400,{error:'Invalid URL'});}
    if(route==='/api/health')return send(res,200,{status:'ok',database:'sqlite'});
    if(route==='/api/experiments'&&req.method==='GET')return send(res,200,{experiments:list.all()});
    if(route==='/api/experiments'&&req.method==='POST'){
      if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'Cross-origin writes are not allowed'});}catch{return send(res,403,{error:'Invalid origin'});}}
      if(!String(req.headers['content-type']||'').startsWith('application/json'))return send(res,415,{error:'Use application/json'});
      let raw='',size=0;try{for await(const chunk of req){size+=chunk.length;if(size>524288){send(res,413,{error:'Experiment exceeds 512 KB'});req.resume();return;}raw+=chunk.toString('utf8');}const body=JSON.parse(raw);if(typeof body.name!=='string'||!body.name.trim()||body.name.length>120||!body.payload||typeof body.payload!=='object'||Array.isArray(body.payload))return send(res,400,{error:'Provide a name (1–120 characters) and an object payload'});const row={id:crypto.randomUUID(),name:body.name.trim(),created_at:new Date().toISOString()};insert.run(row.id,row.name,JSON.stringify(body.payload),row.created_at);return send(res,201,row);}catch{return send(res,400,{error:'Invalid JSON experiment'});}
    }
    if(route.startsWith('/api/experiments/')&&req.method==='GET'){const row=get.get(route.slice('/api/experiments/'.length));if(!row)return send(res,404,{error:'Experiment not found'});return send(res,200,{...row,payload:JSON.parse(row.payload)});}
    if(route.startsWith('/api/'))return send(res,404,{error:'Endpoint not found'});
    if(!['GET','HEAD'].includes(req.method))return send(res,405,{error:'Method not allowed'});
    const file=path.resolve(root,'.'+(route==='/'?'/index.html':route));if(!file.startsWith(root+path.sep))return send(res,403,{error:'Forbidden'});
    fs.readFile(file,(err,data)=>{if(err)return send(res,404,{error:'Not found'});res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);});
  });
  return {server,close:()=>new Promise(resolve=>server.close(()=>{db.close();resolve();}))};
}
if(require.main===module){const app=createApp();app.server.listen(Number(process.env.PORT)||4174,process.env.HOST||'127.0.0.1',()=>console.log('Local: http://'+(process.env.HOST||'127.0.0.1')+':'+(Number(process.env.PORT)||4174)));}
module.exports={createApp};
