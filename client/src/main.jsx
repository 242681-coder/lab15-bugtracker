import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,NavLink,Outlet,Link,useParams,useNavigate,useSearchParams,useLocation} from 'react-router-dom'
import * as api from './services/api'
import './style.css'

const statuses=['open','in-progress','resolved']
const levels=['low','medium','high','critical']
const label=s=>s[0].toUpperCase()+s.slice(1).replace('-',' ')
const options=values=>values.map(v=><option key={v} value={v}>{label(v)}</option>)
function Layout(){
 return <><header><nav><strong>◉ Bug Tracker</strong>
 {Object.entries({'/':'Dashboard','/bugs':'Bugs','/board':'Sprint board','/bugs/new':'Report bug'}).map(([url,text])=><NavLink key={url} end to={url}>{text}</NavLink>)}
 <b>AB</b>Ameen Bilal</nav></header><main><small>CS-301L &nbsp; / &nbsp; LAB 15</small><Outlet/></main></>
}
function Data({query='',children}){
 const {id}=useParams()
 const [version,set]=useState(0)
 const retry=()=>set(n=>n+1)
 const key=JSON.stringify([id,query,version])
 const [result,finish]=useState({})
 useEffect(()=>{
  const controller=new AbortController()
  const {signal}=controller
  const task=id?api.get(id,signal):api.list(query,signal)
  task.then(data=>{if(!signal.aborted)finish({key,data})})
   .catch(error=>{if(!signal.aborted)finish({key,error})})
  return ()=>controller.abort()
 },[id,query,key])
 if(result.key!==key)return <p>Loading…</p>
 if(result.error)return <section><h2>{result.error.message}</h2><button onClick={retry}>Retry</button> <Link to="/bugs">Back to bugs</Link></section>
 return children(result.data,retry)
}
function Rows({bugs}){
 const loc=useLocation()
 return bugs.length?<section>{bugs.map(b=><Link className="row" key={b.id} to={'/bugs/'+b.id} state={{from:loc.pathname+loc.search}}>
 <small>BUG-{b.id}</small><strong>{b.title}</strong><span>{b.assignee||'Unassigned'}</span><em className={b.severity}>{label(b.severity)}</em><span>{label(b.status)}</span></Link>)}</section>:<p>No matching bugs.</p>
}
function Dashboard(){
 return <><h1>Dashboard</h1><Data>{bugs=><>
 <div className="grid">{statuses.map((s,i)=><Link key={s} className="metric" to={'/bugs?status='+s}>{['◯','◐','✓'][i]} &nbsp;{label(s)}<strong>{bugs.filter(b=>b.status===s).length}</strong></Link>)}</div>
 <h2>Recent reports</h2><Rows bugs={bugs.slice(-5).reverse()}/></>}</Data></>
}
function List(){
 const [params,set]=useSearchParams()
 function change({target:{name,value}}){
  if(value)params.set(name,value)
  else params.delete(name)
  set(params,{replace:true})
 }
 return <><h1>All bugs</h1><div className="filters">
 <input aria-label="Search title" placeholder="Search by title" name="q" value={params.get('q')||''} onChange={change}/>
 {[['status',statuses],['severity',levels]].map(([name,values])=><select key={name} aria-label={name} name={name} value={params.get(name)||''} onChange={change}><option value="">All {name==='status'?'statuses':'severities'}</option>{options(values)}</select>)}
 <button onClick={()=>set({})}>Clear</button></div><Data query={params.toString()}>{bugs=><Rows bugs={bugs}/>}</Data></>
}
function BugForm({bug={status:'open',severity:'medium',sprint:1}}){
 const navigate=useNavigate()
 const [busy,set]=useState(false)
 const [error,show]=useState(null)
 async function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target))
  data.sprint=Number(data.sprint)
  set(true)
  try{
   const saved=await (bug.id?api.update(bug.id,data):api.create(data))
   navigate('/bugs/'+saved.id)
  }catch(err){show(err);set(false)}
 }
 return <><h1>{bug.id?'Edit bug':'Report a bug'}</h1><form onSubmit={submit}>
 {['title','description','severity','status','assignee','sprint'].map(name=>{
 const attrs={name,defaultValue:bug[name]}
 return <label key={name}>{label(name)}
 {name==='description'?<textarea {...attrs}/>:['status','severity'].includes(name)?<select {...attrs}>{options(name==='status'?statuses:levels)}</select>:<input {...attrs}/>}
 {error?.errors?.[name]&&<strong>{error.errors[name]}</strong>}</label>})}
 {error&&<p role="alert">{error.message}</p>}
 <div><button disabled={busy}>{busy?'Saving…':bug.id?'Save changes':'Create bug'}</button> &nbsp; <Link to={bug.id?'/bugs/'+bug.id:'/bugs'}>Cancel</Link></div></form></>
}
function Details(){
 const navigate=useNavigate()
 const {state}=useLocation()
 const [error,show]=useState('')
 return <Data>{b=><><h1>{b.title}</h1><article><small>BUG-{b.id} · SPRINT {b.sprint}</small><h2>{label(b.status)} · {label(b.severity)} severity</h2>
 <p>{b.description||'No description'}</p><p>Assigned to {b.assignee||'nobody'} · {new Date(b.createdAt).toLocaleDateString()}</p>
 <Link className="primary" to="edit">Edit bug</Link> <button onClick={async()=>{
 if(confirm('Delete this bug?'))try{await api.remove(b.id);navigate('/bugs')}catch(err){show(err.message)}
 }}>Delete</button> {error}</article><Link to={state?.from||'/bugs'}>← Back to bugs</Link></>}</Data>
}
function Board(){
 const [sprint,set]=useState(1)
 const [error,show]=useState('')
 return <><h1>Sprint board</h1><select aria-label="Sprint" value={sprint} onChange={e=>set(+e.target.value)}>{Array.from({length:52},(_,i)=><option key={i} value={i+1}>Sprint {i+1}</option>)}</select>
 {error&&<p>{error}</p>}<Data>{(bugs,retry)=><div className="grid">{statuses.map(s=>{
 const group=bugs.filter(b=>b.sprint===sprint&&b.status===s)
 return <div className="column" key={s}><h3>{label(s)} · {group.length}</h3>{!group.length&&<p>No bugs</p>}
 {group.map(b=><article key={b.id}><small>BUG-{b.id}</small> <em className={b.severity}>{label(b.severity)}</em><h3><Link to={'/bugs/'+b.id}>{b.title}</Link></h3><p>{b.assignee||'Unassigned'}</p>
 {statuses.filter(t=>t!==s).map(t=><button key={t} onClick={async()=>{
 try{await api.patch(b.id,t);show('');retry()}catch(err){show(err.message)}
 }}>→ {label(t)}</button>)}</article>)}</div>
 })}</div>}</Data></>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><Routes><Route element={<Layout/>}>
<Route index element={<Dashboard/>}/><Route path="bugs" element={<List/>}/>
<Route path="bugs/new" element={<BugForm/>}/><Route path="bugs/:id" element={<Details/>}/>
<Route path="bugs/:id/edit" element={<Data>{b=><BugForm bug={b}/>}</Data>}/>
<Route path="board" element={<Board/>}/><Route path="*" element={<><h1>404 · Page not found</h1><Link to="/">Back to dashboard</Link></>}/>
</Route></Routes></BrowserRouter>)
