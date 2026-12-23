const express = require('express')
const app = express()
app.use(require('cors')({origin:'http://localhost:5173'}))
app.use(express.json())
const statuses = ['open','in-progress','resolved']
const levels = ['low','medium','high','critical']
const bugs = [
 ['Checkout freezes on mobile','Tap Pay on a narrow screen. The spinner never stops.','critical',0,'Ameen Bilal'],
 ['Search clears after refresh','Search for a product and reload the results page.','high',1,'Sara'],
 ['Invoice date is incorrect','Compare invoice dates across time zones.','medium',2,'Ali'],
 ['Reset link expires too soon','Open the emailed link after five minutes.','high',0,'Sara'],
 ['Avatar overlaps menu','Check the menu at 200% zoom.','low',1,'Ameen Bilal'],
 ['Export skips the last row','Export a table with 51 rows.','medium',2,'Ali']
].map(([title,description,severity,s,assignee],i)=>({id:i+1,title,description,severity,status:statuses[s],assignee,sprint:1,createdAt:new Date().toISOString()}))
let next = bugs.length+1
function fail(res,message,errors={},code=400){
 return res.status(code).json({message,errors})
}
app.get('/api/health',(req,res)=>res.json({ok:true}))
app.get('/api/bugs',({query:{status,severity,q=''}},res)=>{
 res.json(bugs.filter(b=>(!status||b.status===status)&&(!severity||b.severity===severity)&&b.title.toLowerCase().includes(String(q).toLowerCase())))
})
app.param('id',(req,res,next,id)=>{
 req.bug=bugs.find(b=>String(b.id)===id)
 if(!req.bug)return fail(res,'Bug not found',{},404)
 next()
})
function save(req,res){
 const body=req.body
 if(!body||Array.isArray(body)||typeof body!=='object')return fail(res,'Expected a JSON object')
 const fields=['title','description','severity','status','assignee','sprint']
 if(!Object.keys(body).length||Object.keys(body).some(k=>!fields.includes(k)))return fail(res,'Send editable fields only')
 const {title,description='',severity,status,assignee='',sprint}=req.method==='PATCH'?{...req.bug,...body}:body
 const errors={}
 if(typeof title!=='string'||title.trim().length<5||title.trim().length>100)errors.title='Use 5 to 100 characters.'
 if(!levels.includes(severity))errors.severity='Choose a severity.'
 if(!statuses.includes(status))errors.status='Choose a status.'
 if(!Number.isInteger(sprint)||sprint<1||sprint>52)errors.sprint='Enter a whole number from 1 to 52.'
 if(typeof description!=='string')errors.description='Enter text.'
 if(typeof assignee!=='string')errors.assignee='Enter a name.'
 if(Object.keys(errors).length)return fail(res,'Check the highlighted fields.',errors)
 const data={title:title.trim(),description,severity,status,assignee,sprint}
 if(req.bug)return res.json(Object.assign(req.bug,data))
 const bug={...data,id:next++,createdAt:new Date().toISOString()}
 bugs.push(bug)
 res.status(201).json(bug)
}
app.post('/api/bugs',save)
app.route('/api/bugs/:id').get((req,res)=>res.json(req.bug)).put(save).patch(save).delete((req,res)=>{
 bugs.splice(bugs.indexOf(req.bug),1)
 res.status(204).end()
})
app.use((req,res)=>fail(res,'Route not found',{},404))
app.use((err,req,res,next)=>fail(res,'Invalid request or JSON',{},err.status||500))
if(require.main===module)app.listen(3000)
module.exports=app
