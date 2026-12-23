const base=import.meta.env.VITE_API_URL || '/api'
async function request(path,method='GET',data,signal){
 let res
 try{
  res=await fetch(base+'/bugs'+path,{method,signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 }catch(error){
  if(error.name==='AbortError')throw error
  throw new Error('Cannot reach the server. Check your connection.')
 }
 if(res.status===204)return
 const result=await res.json().catch(()=>null)
 if(!res.ok||!result)throw Object.assign(new Error(result?.message||'Server unavailable. Please try again.'),{errors:result?.errors})
 return result
}
export const list=(query,signal)=>request('?'+query,'GET',undefined,signal)
export const get=(id,signal)=>request('/'+encodeURIComponent(id),'GET',undefined,signal)
export const create=data=>request('','POST',data)
export const update=(id,data)=>request('/'+id,'PUT',data)
export const patch=(id,status)=>request('/'+id,'PATCH',{status})
export const remove=id=>request('/'+id,'DELETE')
