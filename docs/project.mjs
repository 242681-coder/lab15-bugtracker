// Run once after the six stories have merged.
if (!process.env.GH_TOKEN) throw Error('GH_TOKEN with project access required')
async function query(query,variables={}) {
 const response=await fetch('https://api.github.com/graphql',{
  method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN},
  body:JSON.stringify({query,variables})
 })
 const {data,errors}=await response.json()
 if(errors||!data)throw Error(errors?.[0]?.message||response.statusText)
 return data
}
const {viewer,repository}=await query(`{
 viewer { login id }
 repository(owner:"242681-coder",name:"lab15-bugtracker"){
 id issues(first:6,orderBy:{field:CREATED_AT,direction:ASC}){nodes{id number closed}}
 }
}`)
if(viewer.login!=='242681-coder'||repository.issues.nodes.length!==6)throw Error('Check account and issues')
const {createProjectV2:{project}}=await query(`mutation($owner:ID!,$repo:ID!){
 createProjectV2(input:{ownerId:$owner,repositoryId:$repo,title:"Lab 15 Sprint 1"}){
 project{id url field(name:"Status"){... on ProjectV2SingleSelectField{id options{id name}}}}
 }}`,{owner:viewer.id,repo:repository.id})
console.log(project.url)
for(const issue of repository.issues.nodes){
 const {addProjectV2ItemById:{item}}=await query(`mutation($p:ID!,$i:ID!){
 addProjectV2ItemById(input:{projectId:$p,contentId:$i}){item{id}}}`,{p:project.id,i:issue.id})
 const status=project.field.options.find(o=>o.name===(issue.closed?'Done':'Todo'))
 await query(`mutation($p:ID!,$i:ID!,$f:ID!,$s:String!){
 updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{singleSelectOptionId:$s}}){clientMutationId}}`,
 {p:project.id,i:item.id,f:project.field.id,s:status.id})
 console.log(issue.number,status.name)
}
