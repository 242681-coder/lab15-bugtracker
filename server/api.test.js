const {test,after}=require('node:test')
const assert=require('node:assert/strict')
const server=require('./app').listen(0)
after(()=>server.close())
async function call(path='',method='GET',body){
 return fetch('http://localhost:'+server.address().port+'/api/'+path,{method,headers:{'Content-Type':'application/json'},body})
}
for(const [path,status] of [['health',200],['bugs/1',200],['bugs/999',404],['unknown',404]]){
 test(path,async()=>assert.equal((await call(path)).status,status))
}
test('combined filters',async()=>{
 const rows=await (await call('bugs?q=CHECK&severity=critical&status=open')).json()
 assert.deepEqual(rows.map(b=>b.id),[1])
})
test('malformed JSON',async()=>{
 const r=await call('bugs','POST','{')
 assert.equal(r.status,400)
 assert.ok((await r.json()).message)
})
test('validation',async()=>{
 const r=await call('bugs','POST','{"title":"x","sprint":1.5}')
 assert.equal(r.status,400)
 assert.equal(Object.keys((await r.json()).errors).length,4)
})
test('create, replace, move and delete',async()=>{
 const data={title:'Login issue',status:'open',severity:'low',sprint:2}
 const r=await call('bugs','POST',JSON.stringify(data))
 assert.equal(r.status,201)
 const path='bugs/'+(await r.json()).id
 assert.equal((await call(path,'PUT',JSON.stringify({...data,title:'Login fails'}))).status,200)
 const updated=await (await call(path,'PATCH','{"status":"resolved"}')).json()
 assert.equal(updated.title,'Login fails')
 assert.equal(updated.status,'resolved')
 assert.equal((await call(path,'DELETE')).status,204)
 assert.equal((await call(path)).status,404)
})
test('CI demonstration',()=>assert.equal(1,2))
