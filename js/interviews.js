/**
 * OOMBAM FANSITE
 * ------------------------------------------------
 * Developed by: ObsocPH x Ben10 Admins
 * Developer / Maintainer: B9
 * Community: OomBam Society Philippines (OBSocPH)
 *
 * Independent, fan-made archive dedicated to
 * celebrating Oom Eisaya and Bam Saralee.
 *
 * © 2026 OomBam Fansite Contributors
 * ------------------------------------------------
 */
"use strict";
(() => {
 const $=s=>document.querySelector(s), grid=$('#iv-grid'), dialog=$('#iv-player'), search=$('#iv-search'), list=$('#iv-list'), filters=$('.iv-filters');
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
 let current,trigger,artist='All';
 const date=(v,month=false)=>new Date(v.date+'T00:00:00Z').toLocaleDateString('en-GB',month?{month:'long',year:'numeric',timeZone:'UTC'}:{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
 function render(){const q=search.value.trim().toLowerCase();const rows=current.videos.filter(v=>(artist==='All'||v.artist===artist)&&`${v.title} ${v.originalFilename}`.toLowerCase().includes(q));list.replaceChildren();let month='';for(const v of rows){const m=date(v,true);if(m!==month){list.append(make('h3','iv-month',m));month=m;}const a=make('a','iv-video-row');a.href=`https://drive.google.com/file/d/${v.fileId}/view`;a.target='_blank';a.rel='noopener noreferrer';const icon=make('span','iv-row-icon','▶');icon.setAttribute('aria-hidden','true');const body=make('span','iv-row-body');body.append(make('strong','',v.title),make('span','iv-date',`${date(v)} · ${v.artist}`));const arrow=make('span','iv-row-arrow','↗');arrow.setAttribute('aria-hidden','true');a.append(icon,body,arrow);list.append(a);}$('#iv-results').textContent=`${rows.length} of ${current.videos.length} videos · Newest first`;if(!rows.length)list.append(make('p','iv-empty','No videos match your search.'));list.scrollTop=0;}
 function open(c,b){current=c;trigger=b;artist='All';search.value='';$('#iv-player-title').textContent=c.title;$('#iv-count').textContent=`${c.videos.length} videos · English subtitles`;$('#iv-folder').href=`https://drive.google.com/drive/folders/${c.folderId}`;filters.replaceChildren();const artists=['OomBam','Oom','Bam'].filter(a=>c.videos.some(v=>v.artist===a));if(artists.length>1)for(const a of ['All',...artists]){const btn=make('button','',a);btn.type='button';btn.setAttribute('aria-pressed',String(a==='All'));btn.addEventListener('click',()=>{artist=a;for(const x of filters.children)x.setAttribute('aria-pressed',String(x===btn));render();});filters.append(btn);}render();dialog.showModal();document.body.classList.add('iv-modal-open');$('#iv-close').focus();}
 search.addEventListener('input',render);$('#iv-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.classList.remove('iv-modal-open');trigger?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 fetch('data/interviews.json?v=2').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{let total=0;for(const c of d.categories){c.videos.sort((a,b)=>b.date.localeCompare(a.date));total+=c.videos.length;const b=make('button','iv-category');b.type='button';b.dataset.category=c.id;const top=make('span','iv-tile-top');const icon=make('span','iv-tile-icon',c.icon);icon.setAttribute('aria-hidden','true');top.append(icon,make('span','iv-row-arrow','↗'));b.append(top,make('strong','iv-tile-title',c.title),make('span','iv-tile-desc',c.description),make('span','iv-tile-count',`${c.videos.length} videos`));b.addEventListener('click',()=>open(c,b));grid.append(b);}$('#iv-status').textContent=`${total} videos`;}).catch(()=>{$('#iv-status').textContent='Unable to load collection. Please reload or visit the original archive below.';});
})();
