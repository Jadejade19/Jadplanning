const LS='kinejade-v1';
const startDate = new Date(new Date().getFullYear(),11,1);
const endDate = new Date(new Date().getFullYear()+1,1,1);
const weekdays=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const monthNames=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

const defaultState={
 settings:{qcmGoal:2431,qcmDaily:100,casesDaily:10,educCount:5,educNames:['Activité 1','Activité 2','Activité 3','Activité 4','Activité 5']},
 qcm:{}, cases:{}, educ:{}, courses:{}
};
let state=load(); let view='month'; let cursor=new Date(Math.max(startDate.getTime(),Math.min(endDate.getTime(),new Date().getTime())));

function load(){try{return {...defaultState,...JSON.parse(localStorage.getItem(LS))}}catch(e){return structuredClone(defaultState)}}
function save(){localStorage.setItem(LS,JSON.stringify(state)); render();}
function clone(o){return JSON.parse(JSON.stringify(o))}
function key(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function addDays(d,n){let x=new Date(d);x.setDate(x.getDate()+n);return x}
function sameDay(a,b){return key(a)===key(b)}
function inRange(d){return d>=startDate&&d<=endDate}
function fmt(d){return `${d.getDate()} ${monthNames[d.getMonth()]}`}
function fmtLong(d){return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
function clampDate(d){return new Date(Math.max(startDate.getTime(),Math.min(endDate.getTime(),d.getTime())))}
function isoMonday(d){let x=new Date(d);let day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);return x}

function qcmFor(k){return Number(state.qcm[k]||0)}
function casesFor(k){return state.cases[k]||[]}
function educFor(k){return state.educ[k]||state.settings.educNames.map(()=>false)}
function courseFor(k){return state.courses[k]||[]}

function render(){
 document.getElementById('todayLabel').textContent=fmtLong(new Date());
 renderStats(); renderCalendar(); renderDetails();
}
function renderStats(){
 const today=clampDate(new Date()); let total=0, mastered=0, caseDone=0, educDone=0;
 Object.values(state.qcm).forEach(v=>total+=Number(v||0));
 Object.values(state.cases).forEach(arr=>arr.forEach(c=>{if(c.done)caseDone++;if(c.mastery)mastered++}));
 Object.values(state.educ).forEach(arr=>arr.forEach(v=>{if(v)educDone++}));
 const s=state.settings;
 const qPct=Math.min(100,total/s.qcmGoal*100);
 const dayCases=s.casesDaily*((Math.floor((endDate-startDate)/86400000))+1);
 const plannedEduc=s.educCount*((Math.floor((endDate-startDate)/86400000))+1);
 document.getElementById('stats').innerHTML=`
 <div class="stat"><div class="label">QCM réalisés</div><div class="value">${total} <small>/ ${s.qcmGoal}</small></div><div class="progress"><i style="width:${qPct}%"></i></div><small>${Math.round(qPct)}% de l’objectif</small></div>
 <div class="stat"><div class="label">Cas cliniques</div><div class="value">${caseDone} <small>/ ${dayCases}</small></div><div class="progress"><i style="width:${dayCases?Math.min(100,caseDone/dayCases*100):0}%"></i></div><small>${mastered} maîtrisés</small></div>
 <div class="stat"><div class="label">Cours ortho validés</div><div class="value">${Object.values(state.courses).flat().filter(x=>x.type==='course'&&x.done).length} <small>/ 12</small></div><small>+ rappels automatiques</small></div>
 <div class="stat"><div class="label">Éduc — activités</div><div class="value">${educDone} <small>/ ${plannedEduc}</small></div><div class="progress"><i style="width:${plannedEduc?Math.min(100,educDone/plannedEduc*100):0}%"></i></div><small>${s.educCount} activités modulables</small></div>`;
}
function renderCalendar(){
 const cal=document.getElementById('calendar'); cal.innerHTML='';
 if(view==='month') cal.appendChild(monthView(cursor));
 if(view==='2months') cal.appendChild(twoMonthsView(cursor));
 if(view==='week') cal.appendChild(weekView(cursor));
 if(view==='day') cal.appendChild(dayView(cursor));
 document.getElementById('periodTitle').textContent=titleForView();
}
function titleForView(){
 if(view==='day') return fmtLong(cursor);
 if(view==='week'){let a=isoMonday(cursor),b=addDays(a,6);return `${fmt(a)} → ${fmt(b)}`}
 if(view==='2months'){let a=new Date(cursor.getFullYear(),cursor.getMonth(),1),b=new Date(a.getFullYear(),a.getMonth()+1,1);return `${monthNames[a.getMonth()]} → ${monthNames[b.getMonth()]}`}
 return `${monthNames[cursor.getMonth()]} ${cursor.getFullYear()}`;
}
function monthView(d){
 let box=document.createElement('div');box.className='month-grid';
 weekdays.forEach(w=>{let e=document.createElement('div');e.className='weekday';e.textContent=w;box.appendChild(e)});
 let first=new Date(d.getFullYear(),d.getMonth(),1), last=new Date(d.getFullYear(),d.getMonth()+1,0);
 let start=addDays(first,-((first.getDay()+6)%7));
 let end=addDays(last,6-((last.getDay()+6)%7));
 for(let x=new Date(start);x<=end;x=addDays(x,1))box.appendChild(dayCell(x));
 return box;
}
function twoMonthsView(d){
 let wrap=document.createElement('div');wrap.className='two-months';
 for(let i=0;i<2;i++){let m=new Date(d.getFullYear(),d.getMonth()+i,1),section=document.createElement('div');section.className='month';let h=document.createElement('div');h.style.padding='14px 16px';h.style.fontWeight='800';h.textContent=`${monthNames[m.getMonth()]} ${m.getFullYear()}`;section.append(h,monthView(m));wrap.appendChild(section)}
 return wrap;
}
function dayCell(d){
 let e=document.createElement('div');e.className='day-cell'+(d.getMonth()!==cursor.getMonth()?' outside':'')+(sameDay(d,new Date())?' today':'');
 let num=document.createElement('div');num.className='day-num';num.innerHTML=`<span>${d.getDate()}</span>${sameDay(d,new Date())?'<span class="today-pill">aujourd’hui</span>':''}`;e.appendChild(num);
 let t=document.createElement('div');t.className='tasks';
 let q=qcmFor(key(d)); if(q){t.appendChild(task(`QCM · ${q}/${state.settings.qcmDaily}`,q>=state.settings.qcmDaily))}
 const cs=casesFor(key(d)); cs.forEach(c=>t.appendChild(task(`Cas · ${c.type} ${c.done?'✓':''}`,c.done,c.typeClass)));
 courseFor(key(d)).forEach(c=>t.appendChild(task(c.label,c.done,c.kind==='reminder'?'reminder':'course')));
 const ed=educFor(key(d)); ed.forEach((v,i)=>{if(v)t.appendChild(task(`Éduc · ${state.settings.educNames[i]}`,true))});
 if(!t.children.length)t.innerHTML='<div style="font-size:10px;color:#b0b4c0;margin-top:12px">Aucun élément</div>';
 e.appendChild(t);e.onclick=()=>openDay(d);return e;
}
function task(label,done=false,cls=''){let e=document.createElement('div');e.className=`task ${done?'done':''} ${cls}`;e.innerHTML=`<span class="check"></span><span>${label}</span>`;return e}
function weekView(d){
 let wrap=document.createElement('div');wrap.style.overflow='auto';let g=document.createElement('div');g.className='week-grid';
 let blank=document.createElement('div');blank.className='head';blank.textContent='';g.appendChild(blank);
 let start=isoMonday(d);for(let i=0;i<7;i++){let x=addDays(start,i),h=document.createElement('div');h.className='head';h.innerHTML=`${weekdays[i]}<br><b>${x.getDate()} ${monthNames[x.getMonth()].slice(0,4)}</b>`;g.appendChild(h)}
 let time=document.createElement('div');time.className='time';time.innerHTML='Toute<br><br>la journée';g.appendChild(time);
 for(let i=0;i<7;i++){let x=addDays(start,i),cell=document.createElement('div');cell.className='slot';cell.appendChild(dayCell(x).querySelector('.tasks'));g.appendChild(cell)}
 wrap.appendChild(g);return wrap;
}
function dayView(d){
 let wrap=document.createElement('div');wrap.className='day-view';
 wrap.innerHTML=`<div class="panel"><h4>Objectifs du jour</h4><div id="dayObjectives"></div></div><div class="panel"><h4>Rappels & cours</h4><div id="dayCourses"></div></div>`;
 setTimeout(()=>populateDay(d),0);return wrap;
}
function populateDay(d){
 let a=document.getElementById('dayObjectives'),b=document.getElementById('dayCourses');if(!a)return;
 let k=key(d), q=qcmFor(k), cases=casesFor(k), ed=educFor(k);
 a.innerHTML=`<div class="item-row"><span>QCM</span><b>${q} / ${state.settings.qcmDaily}</b></div>`;
 cases.forEach((c,i)=>a.innerHTML+=`<div class="item-row"><label><input type="checkbox" ${c.done?'checked':''} onchange="toggleCase('${k}',${i},this.checked)"> Cas ${i+1} · ${c.type}</label><label title="Maîtrisé"><input type="checkbox" ${c.mastery?'checked':''} onchange="toggleMastery('${k}',${i},this.checked)"> maîtrisé</label></div>`);
 state.settings.educNames.forEach((n,i)=>a.innerHTML+=`<div class="item-row"><label><input type="checkbox" ${ed[i]?'checked':''} onchange="toggleEduc('${k}',${i},this.checked)"> ${n}</label></div>`);
 b.innerHTML='';
 courseFor(k).forEach((c,i)=>b.innerHTML+=`<div class="item-row"><label><input type="checkbox" ${c.done?'checked':''} onchange="toggleCourse('${k}',${i},this.checked)"> ${c.label}</label><small>${c.kind==='reminder'?'Rappel':''}</small></div>`);
 if(!courseFor(k).length)b.innerHTML='<div style="color:var(--muted);font-size:12px">Aucun cours ou rappel.</div>';
}
function renderDetails(){document.getElementById('details').innerHTML=`<div class="hint">💡 Clique sur un jour pour modifier tes objectifs. Les données restent sur ton téléphone grâce au stockage local. Les cours validés créent automatiquement des rappels à J+1, J+3, J+5 et J+7.</div>`}
function openDay(d){
 cursor=clampDate(d);let dlg=document.getElementById('dayDialog');document.getElementById('dayTitle').textContent=fmtLong(d);
 let content=document.getElementById('dayContent'),k=key(d);
 content.innerHTML=`<label>QCM réalisés ce jour<input id="qcmInput" type="number" min="0" value="${qcmFor(k)}"></label><div class="course-row"><div><strong>Cas cliniques</strong><br><small>${state.settings.casesDaily} à faire et maîtriser</small></div><button type="button" class="soft-btn" onclick="addCase('${k}')">＋ Ajouter</button></div><div id="caseEditor"></div><div class="course-row"><div><strong>Projet éduc</strong><br><small>${state.settings.educCount} activités</small></div></div><div id="educEditor"></div><div class="course-row"><div><strong>Cours d’ortho</strong><br><small>Validation → rappels automatiques</small></div></div><div id="courseEditor"></div>`;
 document.getElementById('qcmInput').onchange=e=>{state.qcm[k]=Number(e.target.value)||0;save()};
 renderCaseEditor(k);renderEducEditor(k);renderCourseEditor(k);dlg.showModal();
}
function renderCaseEditor(k){let el=document.getElementById('caseEditor');if(!el)return;let arr=casesFor(k);el.innerHTML=arr.map((c,i)=>`<div class="item-row"><label><input type="checkbox" ${c.done?'checked':''} onchange="toggleCase('${k}',${i},this.checked)"> ${c.type} — cas ${i+1}</label><label><input type="checkbox" ${c.mastery?'checked':''} onchange="toggleMastery('${k}',${i},this.checked)"> maîtrisé</label></div>`).join('')||'<small style="color:var(--muted)">Ajoute tes 10 cas du jour.</small>'}
function renderEducEditor(k){let el=document.getElementById('educEditor');if(!el)return;let arr=educFor(k);el.innerHTML=state.settings.educNames.map((n,i)=>`<div class="item-row"><label><input type="checkbox" ${arr[i]?'checked':''} onchange="toggleEduc('${k}',${i},this.checked)"> ${n}</label></div>`).join('')}
function renderCourseEditor(k){let el=document.getElementById('courseEditor');if(!el)return;el.innerHTML=courseFor(k).map((c,i)=>`<div class="item-row"><label><input type="checkbox" ${c.done?'checked':''} onchange="toggleCourse('${k}',${i},this.checked)"> ${c.label}</label><small>${c.kind==='reminder'?'rappel':''}</small></div>`).join('')||'<small style="color:var(--muted)">Aucun cours planifié.</small>'}
function addCase(k){let arr=casesFor(k);arr.push({type:'Neuro',done:false,mastery:false,typeClass:'case-neuro'});state.cases[k]=arr;save();renderCaseEditor(k)}
function toggleCase(k,i,v){state.cases[k][i].done=v;save();if(document.getElementById('caseEditor'))renderCaseEditor(k)}
function toggleMastery(k,i,v){state.cases[k][i].mastery=v;save();if(document.getElementById('caseEditor'))renderCaseEditor(k)}
function toggleEduc(k,i,v){let a=educFor(k);a[i]=v;state.educ[k]=a;save();if(document.getElementById('educEditor'))renderEducEditor(k)}
function toggleCourse(k,i,v){state.courses[k][i].done=v;save();if(document.getElementById('courseEditor'))renderCourseEditor(k)}
window.addCase=addCase;window.toggleCase=toggleCase;window.toggleMastery=toggleMastery;window.toggleEduc=toggleEduc;window.toggleCourse=toggleCourse;

function ensureCourseSeed(){
 const items=[['Papal',1],['Papal',2],['Papal',3],['Papal',4],['Papal',5],['Papal',6],['Desmet',1],['Desmet',2],['Desmet',3],['Desmet',4],['Desmet',5],['Desmet',6]];
 const baseDates=[];let d=new Date(startDate);while(d<=endDate){baseDates.push(new Date(d));d=addDays(d,1)}
 // Keep course planning intentionally modular: first 12 days receive one course each.
 items.forEach((it,i)=>{let k=key(baseDates[i]);if(!state.courses[k])state.courses[k]=[];if(!state.courses[k].some(x=>x.kind==='course'))state.courses[k].push({kind:'course',label:`Cours ${it[0]} ${it[1]}`,done:false,courseId:`${it[0]}-${it[1]}`})});
 items.forEach(it=>{let source=Object.keys(state.courses).find(k=>state.courses[k].some(x=>x.courseId===`${it[0]}-${it[1]}`));if(!source)return;let src=new Date(source);[1,3,5,7].forEach(n=>{let r=addDays(src,n);if(inRange(r)){let rk=key(r);state.courses[rk]??=[];let label=`Rappel ${it[0]} ${it[1]} · J+${n}`;if(!state.courses[rk].some(x=>x.label===label))state.courses[rk].push({kind:'reminder',label,done:false,courseId:`${it[0]}-${it[1]}-r${n}`})}})});
}
ensureCourseSeed();save();

document.getElementById('viewSwitcher').onclick=e=>{let b=e.target.closest('button');if(!b)return;view=b.dataset.view;document.querySelectorAll('#viewSwitcher button').forEach(x=>x.classList.toggle('active',x===b));renderCalendar()};
document.getElementById('prevBtn').onclick=()=>move(-1);document.getElementById('nextBtn').onclick=()=>move(1);document.getElementById('todayBtn').onclick=()=>{cursor=clampDate(new Date());render()};
function move(n){if(view==='day')cursor=addDays(cursor,n);if(view==='week')cursor=addDays(cursor,7*n);if(view==='month')cursor=new Date(cursor.getFullYear(),cursor.getMonth()+n,1);if(view==='2months')cursor=new Date(cursor.getFullYear(),cursor.getMonth()+2*n,1);cursor=clampDate(cursor);renderCalendar()}
document.getElementById('settingsBtn').onclick=()=>{
 qcmGoal.value=state.settings.qcmGoal;qcmDaily.value=state.settings.qcmDaily;casesDaily.value=state.settings.casesDaily;educCount.value=state.settings.educCount;renderEducNames();document.getElementById('settingsDialog').showModal();
};
function renderEducNames(){let n=Number(educCount.value||5),old=state.settings.educNames;document.getElementById('educNames').innerHTML=Array.from({length:n},(_,i)=>`<label>Nom activité ${i+1}<input type="text" data-educ-name="${i}" value="${old[i]||`Activité ${i+1}`}"></label>`).join('')}
educCount.oninput=renderEducNames;
document.getElementById('settingsForm').onsubmit=e=>{e.preventDefault();let names=[...document.querySelectorAll('[data-educ-name]')].map(x=>x.value.trim()||'Activité');state.settings={qcmGoal:Number(qcmGoal.value)||2431,qcmDaily:Number(qcmDaily.value)||100,casesDaily:Number(casesDaily.value)||10,educCount:Number(educCount.value)||5,educNames:names};localStorage.setItem(LS,JSON.stringify(state));document.getElementById('settingsDialog').close();render()};
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js');
let deferredPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;installBtn.classList.remove('hidden')});installBtn.onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.classList.add('hidden')}};
render();
