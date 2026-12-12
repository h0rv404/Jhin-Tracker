import {KEY,validate,totals,percent} from './model.js';
const root=document.documentElement, themes=['modern','original','mono','classic'], preference='jhin_atelier_eva_theme_v1';
let theme='modern';try{const saved=localStorage.getItem(preference);if(themes.includes(saved))theme=saved;}catch{}
root.dataset.eva=theme;
const control=document.createElement('label');control.className='eva-control';control.innerHTML='<span>INTERFACE</span><select aria-label="Interface theme"><option value="modern">EVA Modern · Jhin</option><option value="original">EVA Original</option><option value="mono">EVA Mono</option><option value="classic">Classic</option></select>';
const select=control.querySelector('select');select.value=theme;document.querySelector('.top-actions').prepend(control);
select.addEventListener('change',()=>{root.dataset.eva=select.value;try{localStorage.setItem(preference,select.value)}catch{}});
const content=document.querySelector('#content');
function update(){
 if(location.hash&&location.hash!=='#overview')return;
 if(content.querySelector('.eva-telemetry')||!content.children.length)return;
 let state;try{const raw=localStorage.getItem(KEY);if(!raw)return;state=validate(JSON.parse(raw));}catch{return;}
 const total=state.accounts.reduce((a,c)=>{const t=totals(state,c);return [a[0]+t.wins,a[1]+t.losses]},[0,0]);const rate=percent(...total);
 const active=state.accounts.filter(a=>!a.archived), linked=active.filter(a=>a.lastSync&&a.puuid).length;
 const recent=state.matches.filter(m=>m.season===state.season&&m.result!=='remake').sort((a,b)=>b.ts-a.ts).slice(0,12).reverse();
 const losses=recent.slice(-3).length===3&&recent.slice(-3).every(m=>m.result==='loss');
 const section=document.createElement('section');section.className='eva-telemetry';section.setAttribute('aria-label','Ranked telemetry');
 section.innerHTML=`<article class="eva-module"><h2>01 / SYNCHRO RATIO</h2><div class="eva-gauge"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="track" cx="40" cy="40" r="33"/><circle class="fill" cx="40" cy="40" r="33" stroke-dasharray="${207.35*(rate??0)/100} 207.35"/></svg><div><strong>${rate===null?'—':rate.toFixed(1)+'%'}</strong><small>GLOBAL WIN RATE</small></div></div></article><article class="eva-module"><h2>02 / ACCOUNT LINKS</h2><strong>${linked} / ${active.length}</strong><div class="eva-cells" role="img" aria-label="${linked} previously synchronized accounts out of ${active.length}">${Array.from({length:12},(_,i)=>'<i class="'+(i<Math.round(12*linked/Math.max(1,active.length))?'on':'')+'"></i>').join('')}</div><small>PREVIOUSLY SYNCHRONIZED</small></article><article class="eva-module"><h2>03 / COMBAT TELEMETRY</h2><div class="eva-status ${losses?'warn':''}">${losses?'THREE RECENT LOSSES':'LOCAL MATCH RECORD'}</div><div class="form-strip" style="margin:12px 0">${recent.map(m=>'<span class="'+(m.result==='win'?'win':'loss')+'">'+(m.result==='win'?'W':'L')+'</span>').join('')||'<small>No games recorded</small>'}</div><small>LAST ${recent.length} DECISIVE GAMES</small></article>`;
 content.prepend(section);
}
new MutationObserver(update).observe(content,{childList:true});update();
