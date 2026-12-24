// The training roster is per person, process and primary goal. Extra risks are not extra tasks.
export function myRiskTasks(state,lab,records=[]){
 const lookup=new Map(records.map(r=>[r.process_id,r.data]));
 return (lab?.jobs||[]).filter(j=>j.person===state.me).map(j=>{
  const rows=state.rows.filter(r=>r.kind==='risk'&&r.author===j.person&&!r.sources?.length&&
    r.code===j.goal&&r.data?.process===j.pid);
  const pending=rows.find(r=>r.status==='returned')||rows.find(r=>r.status==='draft');
  const sent=rows.some(r=>['submitted','included','approved'].includes(r.status));
  const flow=lookup.get(j.pid);
  return {...j,flow,pending,sent,rows};
 }).sort((a,b)=>a.unit-b.unit||(a.flow?.ref||a.pid).localeCompare(b.flow?.ref||b.pid));
}
export function trainingProgress(ctx){
 const lab=ctx.space==='training'&&ctx.riskState?.lab;
 if(!lab)return;
 const tasks=myRiskTasks(ctx.state,lab,ctx.records);
 if(tasks.length)return {tasks,done:tasks.filter(j=>j.sent).length,total:tasks.length};
 if(lab.coverage?.length)return {tasks,done:lab.coverage.filter(j=>j.sent===j.expected).length,total:lab.coverage.length};
}
