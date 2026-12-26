(()=>{'use strict';
const $=s=>document.querySelector(s);
const make=(tag,attrs,parent,text)=>{const e=document.createElement(tag);Object.entries(attrs||{}).forEach(([k,v])=>e.setAttribute(k,v));if(text!==undefined)e.textContent=text;(parent||document.body).append(e);return e};
const download=(blob,name)=>{const u=URL.createObjectURL(blob),a=make('a',{href:u,download:name});a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};
const safeName='aluminium13-backup-'+new Date().toISOString().slice(0,10)+'.json';
async function boot(){
const main=$('main'),nav=$('nav');if(!main||!nav)return;
const first=main.querySelector('h2')||main.firstElementChild;
const tools=make('div',{id:'al13-tools','aria-label':'App tools'},main);
const dashboard=make('section',{id:'al13-dashboard','aria-label':'Routine overview'},main);
const searchWrap=make('div',{id:'al13-search'},main);
const search=make('input',{type:'search',placeholder:'Search CT and assignment rows…','aria-label':'Search routines'},searchWrap);
const message=make('p',{id:'al13-message','aria-live':'polite'},main,'Free tools · Your existing routine data is kept.');
const stat=(label,value)=>{const card=make('div',{class:'al13-stat'},dashboard);make('strong',{},card,String(value));make('span',{},card,label)};
let data={};
try{const r=await fetch('data.json',{cache:'no-store'});if(r.ok)data=await r.json()}catch(e){}
const ct=Array.isArray(data.ct)?data.ct:[],as=Array.isArray(data.as)?data.as:[];
stat('CT entries',ct.length);stat('Assignments',as.length);
stat('Upcoming CTs',ct.filter(x=>(x.s||'Upcoming')!=='Done').length);
const button=(label,fn)=>{const b=make('button',{type:'button'},tools,label);b.addEventListener('click',fn);return b};
const themeKey='al13-theme';
const setTheme=t=>{document.body.dataset.al13Theme=t;try{localStorage.setItem(themeKey,t)}catch(e){}};
try{setTheme(localStorage.getItem(themeKey)||'light')}catch(e){setTheme('light')}
button('🌙 / ☀️ Theme',()=>setTheme(document.body.dataset.al13Theme==='dark'?'light':'dark'));
button('🖨 Print routine',()=>window.print());
button('📅 Export calendar',()=>{
const rows=[...ct.map(x=>({...x,kind:'CT'})),...as.map(x=>({...x,kind:'Assignment'}))].filter(x=>x.d&&x.d.length===10&&x.d[4]==='-');
const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const stamp=d=>d.replace(/-/g,'');
const events=rows.map((x,i)=>'BEGIN:VEVENT\r\nUID:al13-'+i+'-'+stamp(x.d)+'@routine-ch-13\r\nDTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')+'Z\r\nDTSTART;VALUE=DATE:'+stamp(x.d)+'\r\nSUMMARY:'+esc(x.kind+': '+(x.t||'Routine'))+'\r\nDESCRIPTION:'+esc(x.c||x.s||'')+'\r\nEND:VEVENT').join('\r\n');
const ics='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Aluminium 13//Routine//EN\r\nCALSCALE:GREGORIAN\r\n'+events+'\r\nEND:VCALENDAR';
download(new Blob([ics],{type:'text/calendar;charset=utf-8'}),'aluminium13-routine.ics');
message.textContent=rows.length?'Calendar file created. Import it into your calendar app.':'No dated routine entries were found.';
});
button('⬇ Backup JSON',async()=>{try{let backup=data;const raw=localStorage.getItem('draft');if(raw){try{const d=JSON.parse(raw);if(d&&Array.isArray(d.ct)&&Array.isArray(d.as))backup=d}catch(e){}}download(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),safeName);message.textContent='Backup downloaded. Keep this file somewhere safe.'}catch(e){message.textContent='Could not create backup.'}});
button('↥ Restore backup',()=>{const input=make('input',{type:'file',accept:'application/json,.json',hidden:'hidden'});document.body.append(input);input.addEventListener('change',async()=>{const file=input.files&&input.files[0];if(!file){input.remove();return}try{const obj=JSON.parse(await file.text());if(!obj||!Array.isArray(obj.ct)||!Array.isArray(obj.as))throw Error('Invalid backup');if(!confirm('Restore this backup in the editor? This replaces the current local draft only.'))return;localStorage.setItem('draft',JSON.stringify(obj));message.textContent='Backup restored to this device. Reload the page with ?edit to review and publish it.'}catch(e){message.textContent='Backup file is invalid or could not be read.'}finally{input.remove()}},{once:true});input.click()});
let deferred=null;
const installBtn=button('＋ Install app',()=>{if(deferred){deferred.prompt();deferred.userChoice.finally(()=>{deferred=null;installBtn.hidden=true})}else message.textContent='Use your browser menu → Add to Home screen / Install app.'});
installBtn.hidden=true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;installBtn.hidden=false});
window.addEventListener('appinstalled',()=>{installBtn.hidden=true;message.textContent='App installed.'});
const filter=()=>{const q=search.value.trim().toLocaleLowerCase();['#ct .r','#as .r'].forEach(sel=>document.querySelectorAll(sel).forEach(row=>{row.hidden=!!q&&!row.textContent.toLocaleLowerCase().includes(q)}))};
search.addEventListener('input',filter);
const observe=new MutationObserver(filter);['#ct','#as'].forEach(sel=>{const e=$(sel);if(e)observe.observe(e,{childList:true,subtree:true})});
main.insertBefore(tools,nav.nextSibling);main.insertBefore(dashboard,tools.nextSibling);main.insertBefore(searchWrap,dashboard.nextSibling);main.insertBefore(message,searchWrap.nextSibling);
message.textContent='Search routines · Switch theme · Backup or restore your data · Install this app.';
}
let started=false;const start=()=>{if(started||!$('nav'))return;started=true;boot()};const observer=new MutationObserver(start);observer.observe(document.documentElement,{childList:true,subtree:true});start();
})();