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
 const grid=document.querySelector('#iv-grid'), status=document.querySelector('#iv-status'), more=document.querySelector('#iv-more'), search=document.querySelector('#iv-search'), dialog=document.querySelector('#iv-player'), frame=document.querySelector('#iv-frame');
 const filters=[...document.querySelectorAll('[data-artist][aria-pressed]')];
 let videos=[], artist='All', limit=12, trigger=null;
 const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el;};
 const credit=()=>{const a=make('a','','@JustCappucino');a.href='https://x.com/JustCappucino';a.target='_blank';a.rel='noopener noreferrer';return a;};
 const original=v=>`https://drive.google.com/file/d/${v.fileId}/view`;
 function open(v,button){trigger=button;document.querySelector('#iv-player-title').textContent=v.title;document.querySelector('#iv-original').href=original(v);const iframe=make('iframe');iframe.title=v.title;iframe.src=`https://drive.google.com/file/d/${v.fileId}/preview`;iframe.allow='autoplay; fullscreen';iframe.allowFullscreen=true;frame.replaceChildren(iframe);dialog.showModal();document.querySelector('#iv-close').focus();}
 function card(v){const article=make('article','iv-card'), button=make('button','iv-thumb');button.type='button';button.dataset.artist=v.artist;button.setAttribute('aria-label',`Play ${v.title}`);const img=make('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove(),{once:true});img.src=`https://drive.google.com/thumbnail?id=${v.fileId}&sz=w640`;const play=make('span','iv-play','▶');play.setAttribute('aria-hidden','true');button.append(img,play);button.addEventListener('click',()=>open(v,button));const body=make('div','iv-card-body');const date=new Date(v.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});const c=make('p','iv-card-credit','English subtitles by ');c.append(credit());body.append(make('p','iv-meta',`${v.artist} · ENG SUB`),make('h3','',v.title),make('p','iv-date',date),c);article.append(button,body);return article;}
 function render(append=false){const q=search.value.trim().toLowerCase();const matches=videos.filter(v=>(artist==='All'||v.artist===artist)&&`${v.title} ${v.originalFilename}`.toLowerCase().includes(q));const shown=matches.slice(0,limit);const start=append?grid.children.length:0;if(!append)grid.replaceChildren();grid.append(...shown.slice(start).map(card));status.textContent=matches.length?`Showing ${shown.length} of ${matches.length} videos`:'No interviews match your search.';more.hidden=shown.length>=matches.length;}
 filters.forEach(b=>b.addEventListener('click',()=>{artist=b.dataset.artist;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));limit=12;render();}));search.addEventListener('input',()=>{limit=12;render();});more.addEventListener('click',()=>{const first=grid.children.length;limit+=12;render(true);grid.children[first]?.querySelector('button')?.focus();});document.querySelector('#iv-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{frame.replaceChildren();trigger?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 fetch('data/interviews.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json();}).then(data=>{videos=data.videos.filter(v=>/^[\w-]+$/.test(v.fileId)&&['Oom','Bam','OomBam'].includes(v.artist)).sort((a,b)=>b.date.localeCompare(a.date));render();}).catch(()=>{status.textContent='Unable to load interviews. Please reload or visit the original archive below.';});
})();
