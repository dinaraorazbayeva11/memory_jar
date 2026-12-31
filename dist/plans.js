/* A personal, optional planning list. Plans belong to a year or one month
   and are stored with the existing device-local preferences and backup. */
const PLAN_MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const PLAN_MONTH_IDS=PLAN_MONTHS.map((_,i)=>'2027-'+String(i+1).padStart(2,'0'));
let planView='year',planMonth='2027-01',editingPlanId=null;
const planDrafts=new Map();
function validPlanPeriod(period){return period==='year'||PLAN_MONTH_IDS.includes(period)}
function cleanPlans(value){
  if(!Array.isArray(value))return [];
  const seen=new Set(),out=[];
  for(const item of value){
    if(!item||typeof item.id!=='string'||!item.id||item.id.length>100||seen.has(item.id)||typeof item.text!=='string'||!item.text.trim()||!validPlanPeriod(item.period))continue;
    seen.add(item.id);
    out.push({id:item.id,text:item.text.trim().slice(0,500),period:item.period,done:item.done===true,created:Number.isFinite(item.created)?item.created:0,updated:Number.isFinite(item.updated)?item.updated:0});
  }
  return out;
}
function mergeBackupPlans(current,incoming){
  const map=new Map(cleanPlans(current).map(p=>[p.id,p]));
  for(const p of cleanPlans(incoming)){const old=map.get(p.id);if(!old||p.updated>old.updated)map.set(p.id,p)}
  return [...map.values()];
}
function planPeriod(){return planView==='year'?'year':planMonth}
function savePlans(next){
  const before=prefs.plans;
  prefs.plans=next;
  try{localStorage.setItem('good2027_prefs',JSON.stringify(prefs));return true}
  catch{prefs.plans=before;toast('Не удалось сохранить план на устройстве.');return false}
}
function createPlanId(){return globalThis.crypto?.randomUUID?.()||'plan-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function changePlanView(view,newMonth=planMonth){
  planDrafts.set(planPeriod(),$('planText').value);
  planView=view;planMonth=newMonth;
  $('planText').value=planDrafts.get(planPeriod())||'';
  renderPlans();
}
function planRow(plan){
  const row=document.createElement('div');row.className='plan-row'+(plan.done?' is-completed':'');
  const label=document.createElement('label');label.className='plan-check';
  const box=document.createElement('input');box.type='checkbox';box.checked=plan.done;
  box.setAttribute('aria-label',(plan.done?'Снять отметку: ':'Отметить выполненным: ')+plan.text);
  box.dataset.planId=plan.id;
  const title=document.createElement('span');title.className='plan-row-text';title.textContent=plan.text;
  label.append(box,title);
  box.addEventListener('change',()=>{
    const wasFocused=document.activeElement===box;
    if(savePlans(prefs.plans.map(p=>p.id===plan.id?{...p,done:box.checked,updated:Date.now()}:p))){
      if(box.checked)toast('План выполнен ✨');
      renderPlans();
      if(wasFocused)[...document.querySelectorAll('.plan-check input')].find(el=>el.dataset.planId===plan.id)?.focus({preventScroll:true});
    }else box.checked=plan.done;
  });
  const edit=document.createElement('button');edit.type='button';edit.className='plan-edit-btn';edit.textContent='Изменить';edit.setAttribute('aria-label','Изменить план: '+plan.text);
  edit.addEventListener('click',()=>openPlanEdit(plan.id));
  row.append(label,edit);return row;
}
function renderPlans(){
  const period=planPeriod(),monthly=planView==='month';
  $('plansYear').setAttribute('aria-pressed',String(!monthly));$('plansMonth').setAttribute('aria-pressed',String(monthly));
  $('plansMonthWrap').hidden=!monthly;$('plansMonthSelect').value=planMonth;
  $('planText').placeholder=monthly?'Что хочется сделать в этом месяце?':'Что хочется осуществить в 2027 году?';
  const current=cleanPlans(prefs.plans).filter(p=>p.period===period);
  const todo=current.filter(p=>!p.done),done=current.filter(p=>p.done);
  $('plannedList').replaceChildren(...todo.map(planRow));$('completedPlanList').replaceChildren(...done.map(planRow));
  $('emptyPlans').hidden=current.length!==0;$('completedPlanSection').hidden=!done.length;
  $('completedPlanTitle').textContent='Выполнено · '+done.length;
}
function openPlanEdit(id){
  const p=prefs.plans.find(item=>item.id===id);if(!p)return;
  editingPlanId=id;$('planEditText').value=p.text;$('planEditPeriod').value=p.period;
  $('planEditDialog').showModal();
}
function wirePlans(){
  prefs.plans=cleanPlans(prefs.plans);
  const m=new Date();if(m.getFullYear()===2027)planMonth=PLAN_MONTH_IDS[m.getMonth()];
  const select=$('plansMonthSelect'),editPeriod=$('planEditPeriod');
  editPeriod.add(new Option('На весь 2027 год','year'));
  PLAN_MONTHS.forEach((name,i)=>{select.add(new Option(name,PLAN_MONTH_IDS[i]));editPeriod.add(new Option(name+' 2027',PLAN_MONTH_IDS[i]))});
  $('plansYear').onclick=()=>changePlanView('year');$('plansMonth').onclick=()=>changePlanView('month');
  select.onchange=()=>changePlanView('month',select.value);
  $('addPlanForm').onsubmit=e=>{
    e.preventDefault();
    const input=$('planText'),text=input.value.trim();if(!text){input.focus();return}
    const now=Date.now(),period=planPeriod();
    if(savePlans([...prefs.plans,{id:createPlanId(),text,period,done:false,created:now,updated:now}])){
      input.value='';planDrafts.delete(period);renderPlans();input.focus();
    }
  };
  $('planEditForm').onsubmit=e=>{
    e.preventDefault();const text=$('planEditText').value.trim(),period=$('planEditPeriod').value;
    if(!text||!validPlanPeriod(period)||!prefs.plans.some(p=>p.id===editingPlanId))return;
    if(savePlans(prefs.plans.map(p=>p.id===editingPlanId?{...p,text,period,updated:Date.now()}:p))){
      $('planEditDialog').close();renderPlans();
      if(period!==planPeriod())toast('План перенесён в выбранный период');
    }
  };
  $('deletePlan').onclick=async()=>{
    if(!prefs.plans.some(p=>p.id===editingPlanId))return;
    if(!(await askConfirm('План будет удалён из списка.',{title:'Удалить этот план?',confirmLabel:'Удалить',danger:true})))return;
    if(savePlans(prefs.plans.filter(p=>p.id!==editingPlanId))){$('planEditDialog').close();renderPlans();toast('План удалён')}
  };
  $('planEditDialog').addEventListener('close',()=>editingPlanId=null);
  renderPlans();
}
