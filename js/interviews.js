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
 const gallery=matchMedia('(min-width: 768px) and (min-height: 601px)');
 let observer, active;
 function stop(restoreFocus=false){
  if(!active)return;
  const {panel,row}=active;active=null;panel.remove();row.hidden=false;
  if(restoreFocus){row.focus({preventScroll:true});row.scrollIntoView({block:'nearest'});}
 }
 function play(row,v){
  stop();
  const panel=make('article','iv-expanded');
  const frame=make('div','iv-expanded-frame');
  const iframe=make('iframe');iframe.title=`Video: ${v.title}`;
  iframe.src=`https://drive.google.com/file/d/${encodeURIComponent(v.fileId)}/preview`;
  iframe.allow='autoplay; fullscreen; encrypted-media';iframe.allowFullscreen=true;
  frame.append(iframe);
  const bar=make('div','iv-expanded-bar');const info=make('div','iv-expanded-info');
  info.append(make('strong','',v.title),make('span','iv-date',`${date(v)} · ${v.artist}`));
  const actions=make('div','iv-expanded-actions');const external=make('a','','Open in Google Drive ↗');
  external.href=row.href;external.target='_blank';external.rel='noopener noreferrer';
  const collapse=make('button','iv-collapse','Collapse');collapse.type='button';collapse.addEventListener('click',()=>stop(true));
  actions.append(external,collapse);bar.append(info,actions);panel.append(frame,bar);
  row.before(panel);row.hidden=true;active={panel,row};collapse.focus({preventScroll:true});panel.scrollIntoView({block:'start'});
 }

 function thumbnails(){
  observer?.disconnect();
  if(!gallery.matches){list.querySelectorAll('.iv-video-thumb img').forEach(img=>img.remove());return;}
  const load=el=>{if(el.querySelector('img'))return;const img=make('img');img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove(),{once:true});img.src=`https://drive.google.com/thumbnail?id=${encodeURIComponent(el.dataset.fileId)}&sz=w640`;el.prepend(img);};
  if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);load(e.target);}},{root:list,rootMargin:'120px'});list.querySelectorAll('.iv-video-thumb').forEach(el=>observer.observe(el));}
  else list.querySelectorAll('.iv-video-thumb').forEach(el=>{load(el);el.querySelector('img')?.setAttribute('loading','lazy');});
 }
 gallery.addEventListener('change',()=>{if(dialog.open){stop();thumbnails();}});
 const date=(v,month=false)=>new Date(v.date+'T00:00:00Z').toLocaleDateString('en-GB',month?{month:'long',year:'numeric',timeZone:'UTC'}:{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
 function render(){stop();const q=search.value.trim().toLowerCase();const rows=current.videos.filter(v=>(artist==='All'||v.artist===artist)&&`${v.title} ${v.originalFilename}`.toLowerCase().includes(q));observer?.disconnect();list.replaceChildren();let month='',group;for(const v of rows){const m=date(v,true);if(m!==month){list.append(make('h3','iv-month',m));group=make('div','iv-month-grid');list.append(group);month=m;}const a=make('a','iv-video-row');a.href=`https://drive.google.com/file/d/${v.fileId}/view`;a.target='_blank';a.rel='noopener noreferrer';const icon=make('span','iv-row-icon','▶');icon.setAttribute('aria-hidden','true');const body=make('span','iv-row-body');body.append(make('strong','',v.title),make('span','iv-date',`${date(v)} · ${v.artist}`));const arrow=make('span','iv-row-arrow','↗');arrow.setAttribute('aria-hidden','true');const thumb=make('span','iv-video-thumb');thumb.dataset.fileId=v.fileId;thumb.setAttribute('aria-hidden','true');thumb.append(make('span','iv-gallery-play','▶'));a.append(icon,thumb,body,arrow);a.addEventListener('click',e=>{engage(current.id,v.fileId);if(!gallery.matches||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();play(a,v);});group.append(a);}$('#iv-results').textContent=`${rows.length} of ${current.videos.length} videos · Newest first`;if(!rows.length)list.append(make('p','iv-empty','No videos match your search.'));list.scrollTop=0;if(dialog.open)thumbnails();}
 function open(c,b){engage(c.id,null);current=c;dialog.dataset.category=c.id;trigger=b;artist='All';search.value='';$('#iv-player-title').textContent=c.title;$('#iv-count').textContent=`${c.videos.length} videos · English subtitles`;$('#iv-folder').href=`https://drive.google.com/drive/folders/${c.folderId}`;filters.replaceChildren();const artists=['OomBam','Oom','Bam'].filter(a=>c.videos.some(v=>v.artist===a));if(artists.length>1)for(const a of ['All',...artists]){const btn=make('button','',a);btn.type='button';btn.setAttribute('aria-pressed',String(a==='All'));btn.addEventListener('click',()=>{artist=a;for(const x of filters.children)x.setAttribute('aria-pressed',String(x===btn));render();});filters.append(btn);}render();dialog.showModal();thumbnails();document.body.classList.add('iv-modal-open');$('#iv-close').focus();}
 search.addEventListener('input',render);$('#iv-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{stop();observer?.disconnect();list.replaceChildren();document.body.classList.remove('iv-modal-open');trigger?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 function engage(category,video){try{const id=crypto.randomUUID();void db?.rpc('feat013_engagement',{p_event_id:id,p_category:category,p_video:video}).then(({error})=>{if(error)console.debug('Interview analytics unavailable');},()=>{});}catch(_){}}
 const db=window.OOMBAM_SHARED_SUPABASE_CLIENT;let generation=0,loadedUser=null;const gate=$('#iv-gate'),original=$('#iv-original');function clear(){if(dialog.open)dialog.close();stop();observer?.disconnect();grid.replaceChildren();list.replaceChildren();current=null;trigger=null;$('#iv-folder').removeAttribute('href');original.hidden=true;loadedUser=null;}async function sync(session){const user=session?.user?.id;if(user&&loadedUser===user)return;const token=++generation;clear();gate.hidden=!!user;if(!user){$('#iv-status').textContent='Sign in required';return;}$('#iv-status').textContent='Loading collection…';try{const {data,error}=await db.from('interview_member_catalog').select('catalog').eq('id',1).single();if(token!==generation)return;if(error||!data?.catalog)throw Error('Catalog unavailable');const d=data.catalog;let total=0;for(const c of d.categories){c.videos.sort((a,b)=>b.date.localeCompare(a.date));total+=c.videos.length;const b=make('button','iv-category');b.type='button';b.dataset.category=c.id;const top=make('span','iv-tile-top');const icon=make('span','iv-tile-icon',c.icon);icon.setAttribute('aria-hidden','true');top.append(icon,make('span','iv-row-arrow','↗'));b.append(top,make('strong','iv-tile-title',c.title),make('span','iv-tile-desc',c.description),make('span','iv-tile-count',`${c.videos.length} videos`));b.addEventListener('click',()=>open(c,b));grid.append(b);}$('#iv-status').textContent=`${total} videos`;loadedUser=user;original.hidden=false;}catch(e){if(token===generation){clear();$('#iv-status').textContent='Unable to load member collection. Please reload.';}}}if(db){db.auth.onAuthStateChange((_,session)=>setTimeout(()=>sync(session),0));db.auth.getSession().then(({data})=>sync(data.session)).catch(()=>sync(null));}else sync(null);
})();
