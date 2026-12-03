const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createApp}=require('./server.cjs');
test('API validates inputs and restores SQLite records after restart',async()=>{
  const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'lithin-project-')),databasePath=path.join(temporary,'experiments.sqlite');
  let app=createApp({databasePath});const start=async()=>{await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));return 'http://127.0.0.1:'+app.server.address().port;};let base=await start();
  try{
    assert.equal((await fetch(base+'/api/health')).status,200);
    const response=await fetch(base+'/api/experiments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'My test',payload:{query:'machine learning',points:[{x:.2,y:.4}]}})});assert.equal(response.status,201);const saved=await response.json();
    assert.equal((await(await fetch(base+'/api/experiments')).json()).experiments.length,1);
    assert.equal((await(await fetch(base+'/api/experiments/'+saved.id)).json()).payload.query,'machine learning');
    assert.equal((await fetch(base+'/api/experiments',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"name":"","payload":{}}'})).status,400);
    assert.equal((await fetch(base+'/api/experiments',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://unrelated.example'},body:'{}'})).status,403);
    assert.equal((await fetch(base+'/api/experiments/missing')).status,404);
    await app.close();app=createApp({databasePath});base=await start();const restored=await(await fetch(base+'/api/experiments/'+saved.id)).json();assert.equal(restored.name,'My test');assert.equal(restored.payload.points[0].x,.2);
  }finally{await app.close();fs.rmSync(temporary,{recursive:true,force:true});}
});
