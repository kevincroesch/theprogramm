'use strict';
const KEY='neonTraining.v1';
const START=new Date(2026,10,28), DAYS=49;
const TYPES=['Push 2','Pull 2','Legs 2','Push 1','Pull 1','Legs 1','Rest'];
const COLOR={Push:'#ff7eb6',Pull:'#4de1d2',Legs:'#ffa552',Rest:'#c9b6ff'};
const RIR=[3,2,2,2,1,1,4], RIRTXT=['3','2','2','2','1–2','1','4+'];
const FOCUS=['Find your weights','Add reps','Add weight','Add reps','Add weight + sets','Peak: add reps','Deload'];

const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateAt=i=>new Date(START.getFullYear(),START.getMonth(),START.getDate()+i);
const fmt=(d,o)=>d.toLocaleDateString('en-US',o||{weekday:'long',month:'short',day:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function todayIndex(){const n=new Date();return Math.min(DAYS-1,Math.max(0,Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-START)/864e5)))}

// state: days[date] = {liftDone, runDone, ex:{id:{sets:[{w,r}],rir}}, run:{}, vup:{sets:[]}}
let state={days:{'2026-11-28':{liftDone:true,runDone:true}}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.days)state=s}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast("Couldn't save on this phone. Export a backup.")}}
const day=d=>state.days[d]||(state.days[d]={});
const peek=d=>state.days[d]||{};

let idx=todayIndex(), view='day', tab='lift', open=null;
const info=i=>{const type=TYPES[i%7];return{i,type,week:Math.floor(i/7),date:iso(dateAt(i)),tpl:type.startsWith('Legs')?'Legs':type,color:COLOR[type.split(' ')[0]]}};

function parseTarget(t){
  let m=t.match(/^(\d+) × (\d+)/);if(m)return{sets:+m[1],reps:+m[2]};
  m=t.match(/^(\d+) sets/);return{sets:m?+m[1]:2,reps:0};
}
const filled=sets=>(sets||[]).filter(s=>s&&s.r!==''&&s.r!=null);
function lastLog(n,id){
  for(let i=n.i-1;i>=0;i--){const p=info(i);if(p.tpl!==n.tpl)continue;
    const log=peek(p.date).ex?.[id];if(log&&filled(log.sets).length)return{...log,p}}
  return null;
}
const describe=sets=>filled(sets).map(s=>`${s.w!==''&&s.w!=null?s.w+' lb × ':''}${s.r}`).join(', ');

function suggest(n,k){
  const id=n.tpl+':'+k, ex=PLAN[n.tpl][k], last=lastLog(n,id), body=!parseTarget(ex.targets[n.week]).reps, nordic=/Nordic/.test(ex.name);
  if(n.week===6){
    let ref=null;for(let i=n.i-1;i>=35;i--){const p=info(i),l=p.tpl===n.tpl&&p.week===5&&peek(p.date).ex?.[id];if(l&&filled(l.sets).length){ref=l;break}}
    if(body||nordic)return['Deload','Fewer sets and stop well short of your limit.'];
    const top=ref?Math.max(0,...filled(ref.sets).map(s=>+s.w||0)):0;
    return['Deload',top?`About 15% less than week 6: near ${Math.round(top*.85/2.5)*2.5} lb.`:'Use about 15% less weight than week 6.'];
  }
  if(!last)return['Start',nordic?'Control the lowering. Use assistance as needed.':body?'Stop at the target reps in reserve.':`Pick a weight that leaves ${RIRTXT[n.week]} reps in reserve.`];
  const t=parseTarget(ex.targets[last.p.week]), s=filled(last.sets);
  const hit=s.length>=t.sets&&s.every(x=>+x.r>=t.reps);
  const hasRir=last.rir!=null, easyEnough=hasRir&&last.rir>=RIR[last.p.week];
  if(body)return['Add reps','Try to beat last time with clean form.'];
  if(!hit)return['Hold','Last time was short of the planned sets or reps (or not all were logged). Keep the load and build. Go lighter if it was too heavy.'];
  if(hasRir&&!easyEnough)return['Hold','Last time was harder than the target effort.'];
  if(nordic)return['Add reps','Only if you can control the lowering.'];
  if(last.p.week===n.week)return['Hold','Same weight as earlier this week.'];
  if(n.week===2||n.week===4){
    if(!hasRir)return['Your call','You hit your reps. Add weight if it was at the target effort.'];
    return['Add weight','Take a small jump. Reps reset lower. If the jump is too big, hold.'];
  }
  return['Add reps','Same weight, aim for this week’s target.'];
}

const SUN=`<svg width="190" height="196" viewBox="222 0 190 196" aria-hidden="true"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff5fa2"/></linearGradient></defs><circle cx="310" cy="112" r="64" fill="url(#s)"/><path d="M240 120H380M240 134H380M240 147H380M240 159H380" stroke="#8a2878" stroke-width="5"/><g stroke="#1c0a33" fill="none" stroke-linecap="round"><path d="M372 196Q362 130 378 76" stroke-width="7"/><path d="M378 76Q350 55 326 72M378 76Q360 45 338 44M378 76Q386 42 410 40M378 76Q405 62 414 84M378 76Q358 74 348 96" stroke-width="6"/></g></svg>`;
const MOON=`<svg width="190" height="196" viewBox="222 0 190 196" aria-hidden="true"><circle cx="360" cy="52" r="24" fill="#e9fbff"/><circle cx="371" cy="45" r="22" fill="#070719"/><path d="M222 150H412M222 162H412M222 178H412" stroke="#ff2bd6" opacity=".7"/><path d="M290 150L150 196M305 150L240 196M320 150V196M335 150L400 196M350 150L490 196" stroke="#22e8ff" stroke-width="1.5" opacity=".8"/></svg>`;
const CITY=`<svg width="412" height="196" viewBox="0 0 412 196" aria-hidden="true"><circle cx="320" cy="140" r="34" fill="#ff9d7a"/><path d="M0 150h30v-30h24v30h18v-52h28v52h20v-20h30v20h262v46H0z" fill="#120c30"/><path d="M270 162h100M290 174h64M305 186h36" stroke="#ff9d7a" stroke-width="3"/></svg>`;

function header(eyebrow,title,art,week){
  return`<header>${art}<div class="head"><div class="eyebrow">${eyebrow}</div><div class="date">${fmt(dateAt(idx))}</div><h1>${title}</h1></div><div class="bar${week===6?' deload':''}" role="img" aria-label="Week ${week+1} of 7">${[0,1,2,3,4,5,6].map(w=>`<i class="${w<=week?'on':''}"></i>`).join('')}</div></header>`;
}
const hmBar=w=>`<div class="bar" style="display:block;height:7px;border-radius:4px;background:#24244a" role="img" aria-label="Running week ${w} of 18"><i class="on" style="display:block;width:${w/18*100}%"></i></div></header>`;
const setRows=(sets,count,scope,wl)=>Array.from({length:Math.max(count,sets.length)},(_,j)=>`<div class="set"><span>Set ${j+1}</span><input inputmode="decimal" aria-label="Set ${j+1} weight" placeholder="${wl}" data-scope="${scope}" data-set="${j}" data-f="w" value="${esc(sets[j]?.w)}"><input inputmode="numeric" aria-label="Set ${j+1} reps" placeholder="reps" data-scope="${scope}" data-set="${j}" data-f="r" value="${esc(sets[j]?.r)}"></div>`).join('')+`<div class="row"><button class="btn" data-act="same" data-scope="${scope}">Same as last set</button><button class="btn" data-act="add" data-scope="${scope}" data-count="${Math.max(count,sets.length)}">+ Set</button></div>`;
const doneBtn=(kind,on)=>`<button class="done" data-act="done" data-kind="${kind}" aria-pressed="${!!on}">${on?'✓ '+kind.toUpperCase()+' DONE':'MARK '+kind.toUpperCase()+' DONE'}</button>`;

const liftView=n=>header(`WEEK ${n.week+1} OF 7 · ${RIRTXT[n.week]} RIR`,n.type.toUpperCase(),SUN,n.week);
function liftBody(n,d){
  return`<div class="stack"><div class="muted"><strong>${FOCUS[n.week]}.</strong> Warm-up sets don't count. Logging is optional. Tap an exercise to log it.</div>${PLAN[n.tpl].map((ex,k)=>card(n,d,ex,k)).join('')}${doneBtn('lift',d.liftDone)}</div>`;
}
function card(n,d,ex,k){
  const id=n.tpl+':'+k, log=d.ex?.[id]||{sets:[]}, t=ex.targets[n.week], pt=parseTarget(t), isOpen=open===id;
  let body='';
  if(isOpen){const last=lastLog(n,id),[tag,why]=suggest(n,k);
    body=`<div class="pad"><div class="tip"><strong>${tag}</strong> · ${why}</div><div class="muted">${last?`Last time (${fmt(dateAt(last.p.i),{month:'short',day:'numeric'})}): ${esc(describe(last.sets))}${last.rir!=null?' · RIR '+(last.rir===4?'4+':last.rir):''}`:'Last time: no log yet'}</div>
    ${/Lying hamstring/.test(ex.name)?'<div class="muted">Range 8–12. 8 is fine if form or effort calls for it.</div>':''}
    ${/calf/i.test(ex.name)?'<div class="muted">Do one set between each leg press set.</div>':''}
    ${setRows(log.sets,pt.sets,id,pt.reps?'lb':'added lb')}
    <div class="muted">Reps left after your last set (optional)</div><div class="row rir">${[0,1,2,3,4].map(v=>`<button data-act="rir" data-id="${id}" data-v="${v}" aria-pressed="${log.rir===v}">${v===4?'4+':v}</button>`).join('')}</div></div>`}
  const c=filled(log.sets).length;
  return`<section class="card${isOpen?' open':''}"><button class="ex" data-act="open" data-id="${id}" aria-expanded="${isOpen}"><span>${esc(ex.name)}${c?` <span class="muted">· ${c} logged</span>`:''}</span><b>${esc(pt.reps?t:pt.sets+' sets · '+RIRTXT[n.week]+' RIR')}</b></button>${body}</section>`;
}

function lastVup(n){for(let i=n.i-1;i>=0;i--){const v=peek(iso(dateAt(i))).vup;if(v&&filled(v.sets).length)return v}return null}
function vupTip(n){
  if(n.week===6)return'Deload: keep these easy, same dumbbell or lighter.';
  const l=lastVup(n);if(!l)return'Add reps with clean form before adding weight.';
  const s=filled(l.sets);
  return s.length>=2&&s.every(x=>+x.r>=16)?'Ready to move up if those reps were clean: take a small jump and restart around 10.':'Hold the weight and build toward 16 clean reps on both sets.';
}
function runBody(n,d){
  const text=RUNS[n.date], [a,...rest]=text.split(': ');
  let miles=a, work=rest.join(': ');
  const m=text.match(/^([\d.]+ mi) (.*)$/);if(!work&&m){miles=m[1];work=m[2]}
  const type=runType(n), guide={Intervals:'Effort 8–9 of 10. Hard but repeatable.',Tempo:'Effort 6–7 of 10. Comfortably hard.','Easy run':'Effort 3–4 of 10. Walk breaks are fine. Strides: 20 sec fast, 40 sec walk.','Long run':'Effort 3–4 of 10. Slow and conversational.'}[type];
  const warm=type==='Intervals'||type==='Tempo';
  const v=d.vup||{sets:[]}, l=lastVup(n), r=d.run||{};
  const field=(f,label,mode)=>`<label>${label}<input data-run="${f}" ${mode?`inputmode="${mode}"`:''} value="${esc(r[f])}"></label>`;
  return`<div class="stack" style="--c:#22e8ff"><section class="hero"><div class="miles">${esc(miles)}</div><div style="font-size:22px;font-weight:700">${esc(work||'Conversational pace')}</div><div style="color:#22e8ff">${guide}</div></section>
  ${warm?'<div class="card pad"><div><strong style="color:#ff6be1">WARM-UP</strong> · 10–15 min easy + a few strides</div><div><strong style="color:#22e8ff">COOL-DOWN</strong> · 5–10 min easy jog</div><div class="muted">Miles include warm-up and cool-down.</div></div>':''}
  <section class="card pad"><strong>Log your run <span class="muted">optional</span></strong><div class="two">${field('distance','Distance (mi)','decimal')}${field('time','Time')}</div>${field('effort','Effort (1–10)','numeric')}<label>Notes<textarea rows="2" data-run="notes">${esc(r.notes)}</textarea></label></section>
  <section class="card pad vup" style="--c:#f7ff4a;border-color:#f7ff4a"><strong style="color:#f7ff4a">AFTER THE RUN · WEIGHTED V-UPS</strong><div>2 × 10–16 reps</div><div class="muted">${l?'Last time: '+esc(describe(l.sets)):'Starting weight: 15 lb dumbbell'}</div><div class="muted">${vupTip(n)}</div>${setRows(v.sets,2,'vup','lb')}</section>
  ${doneBtn('run',d.runDone)}</div>`;
}
function runType(n){return['Easy run','Long run',null,'Intervals',null,'Tempo',null][n.i%7]}

function calendar(){
  let h=`<div class="stack"><h1>THE BLOCK</h1><div class="muted">☀ lift · ☾ run · ✓ done. Tap a day.</div>`;
  for(let w=0;w<7;w++){h+=`<div class="eyebrow">WEEK ${w+1} · ${FOCUS[w].toUpperCase()} · ${RIRTXT[w]} RIR</div><div class="week">`;
    for(let j=0;j<7;j++){const n=info(w*7+j),d=peek(n.date),dt=dateAt(n.i);
      h+=`<button class="cell${n.i===todayIndex()?' today':''}" style="background:${n.color}" data-act="goto" data-i="${n.i}" aria-label="${fmt(dt)}, ${n.type}"><span>${fmt(dt,{weekday:'short'})}</span><strong>${dt.getDate()}</strong><span>${n.type}</span><span>${n.type==='Rest'?'':'☀'+(d.liftDone?'✓':'')} ${RUNS[n.date]?'☾'+(d.runDone?'✓':''):''}</span></button>`}
    h+='</div>'}
  return h+`<section class="card pad" style="--c:#ff7eb6"><strong>Backup</strong><div class="muted">Logs stay on this phone. Export now and then.</div><div class="row"><button class="btn" data-act="json">Export backup</button><button class="btn" data-act="csv">Export spreadsheet (CSV)</button><button class="btn" data-act="import">Restore backup</button></div><input type="file" id="file" accept=".json,application/json" hidden></section></div>`;
}

function render(keep){
  const y=scrollY, app=document.getElementById('app'), n=info(idx), d=peek(n.date);
  let h;
  if(view==='cal'){app.className='twilight';h=calendar()}
  else if(n.type==='Rest'){app.className='twilight';h=header(`WEEK ${n.week+1} OF 7`,'REST DAY',CITY,n.week)+'<div class="stack" style="text-align:center"><div class="date">Recover and enjoy it.</div></div>'}
  else{
    const hasRun=!!RUNS[n.date], t=hasRun?tab:'lift';
    app.className=t;app.style.setProperty('--c',t==='run'?'#22e8ff':n.color);
    const head=t==='lift'?liftView(n,d):header(`HALF MARATHON · WEEK ${Math.floor((n.i+5)/7)+1} OF 18`,runType(n).toUpperCase(),MOON,n.week).replace(/<div class="bar[\s\S]*?<\/div><\/header>/,hmBar(Math.floor((n.i+5)/7)+1));
    h=head+(hasRun?`<nav class="tabs" aria-label="Session">${['lift','run'].map(x=>`<button data-act="tab" data-tab="${x}" aria-pressed="${t===x}">${x.toUpperCase()}${d[x+'Done']?' ✓':''}</button>`).join('')}</nav>`:'')+(t==='lift'?liftBody(n,d):runBody(n,d));
  }
  app.innerHTML=h+`<nav class="nav"><button data-act="prev" ${view==='day'&&idx>0?'':'disabled'}>‹ Prev</button><button data-act="today">Today</button><button data-act="cal">Calendar</button><button data-act="next" ${view==='day'&&idx<DAYS-1?'':'disabled'}>Next ›</button></nav>`;
  document.querySelector('meta[name=theme-color]').content=app.className==='run'?'#070719':'#2b1055';
  scrollTo(0,keep?y:0);
}
function go(i){idx=Math.max(0,Math.min(DAYS-1,i));view='day';open=null;tab='lift';render()}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)}

function setsFor(scope){const d=day(info(idx).date);
  if(scope==='vup')return(d.vup||(d.vup={sets:[]})).sets;
  d.ex||(d.ex={});return(d.ex[scope]||(d.ex[scope]={sets:[]})).sets}
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.scope){const s=setsFor(el.dataset.scope),j=+el.dataset.set;for(let q=0;q<=j;q++)s[q]||(s[q]={w:'',r:''});s[j][el.dataset.f]=el.value.trim().replace(',','.');save()}
  else if(el.dataset.run){const d=day(info(idx).date);(d.run||(d.run={}))[el.dataset.run]=el.value;save()}});

function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function csv(){
  const rows=[['Date','Day','Item','Set','Weight (lb)','Reps','RIR','Distance','Time','Effort','Notes']];
  for(let i=0;i<DAYS;i++){const n=info(i),d=peek(n.date);
    for(const[id,l]of Object.entries(d.ex||{})){const[t,k]=id.split(':');l.sets.forEach((s,j)=>{if(s.w||s.r)rows.push([n.date,n.type,PLAN[t][k].name,j+1,s.w,s.r,l.rir??''])})}
    (d.vup?.sets||[]).forEach((s,j)=>{if(s.w||s.r)rows.push([n.date,n.type,'Weighted V-ups',j+1,s.w,s.r])});
    if(d.run&&Object.values(d.run).some(Boolean))rows.push([n.date,n.type,'Run','','','','',d.run.distance,d.run.time,d.run.effort,d.run.notes]);
    for(const k of['lift','run'])if(d[k+'Done'])rows.push([n.date,n.type,k+' done'])}
  // Prefix formula-like text so spreadsheets treat it as text.
  return rows.map(r=>r.map(v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,n=info(idx);
  if(a==='prev')go(idx-1);else if(a==='next')go(idx+1);else if(a==='today')go(todayIndex());else if(a==='goto')go(+b.dataset.i);
  else if(a==='cal'){view='cal';render()}
  else if(a==='tab'){tab=b.dataset.tab;render()}
  else if(a==='open'){open=open===b.dataset.id?null:b.dataset.id;render(true)}
  else if(a==='rir'){setsFor(b.dataset.id);const l=day(n.date).ex[b.dataset.id],v=+b.dataset.v;if(l.rir===v)delete l.rir;else l.rir=v;save();render(true)}
  else if(a==='add'){const s=setsFor(b.dataset.scope),c=+b.dataset.count;for(let q=0;q<=c;q++)s[q]||(s[q]={w:'',r:''});save();render(true)}
  else if(a==='same'){const s=setsFor(b.dataset.scope);let last=-1;s.forEach((x,j)=>{if(x&&(x.w||x.r))last=j});
    if(last<0){toast('Log one set first, then use this.');return}
    s[last+1]={...s[last]};save();render(true)}
  else if(a==='done'){const d=day(n.date),k=b.dataset.kind+'Done';d[k]=!d[k];save();render(true);if(d[k])document.querySelector('.done').classList.add('flicker')}
  else if(a==='json')download(`neon-training-backup-${iso(new Date())}.json`,JSON.stringify(state),'application/json');
  else if(a==='csv')download(`neon-training-log-${iso(new Date())}.csv`,csv(),'text/csv');
  else if(a==='import')document.getElementById('file').click();
});
document.addEventListener('change',async e=>{if(e.target.id!=='file'||!e.target.files[0])return;
  try{const s=JSON.parse(await e.target.files[0].text());if(!s.days||typeof s.days!=='object')throw 0;
    if(confirm('Replace the logs on this phone with this backup?')){state=s;save();render();toast('Backup restored.')}}
  catch(err){toast("That file isn't a Neon Training backup.")}e.target.value=''});
let sx,sy;
addEventListener('touchstart',e=>{sx=e.target.closest('input,textarea,.nav')?null:e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{if(sx==null||view!=='day')return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>80&&Math.abs(dx)>2*Math.abs(dy))go(idx+(dx<0?1:-1))},{passive:true});
// Follow the calendar if the app is reopened on a new day.
let seen=iso(new Date());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&iso(new Date())!==seen){seen=iso(new Date());go(todayIndex())}});
render();
navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
