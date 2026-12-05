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
"use strict";(()=>{const db=window.OOMBAM_SHARED_SUPABASE_CLIENT,cta=document.querySelector('#beyond-cta'),exclusive=document.querySelector('#beyond-exclusive');if(!db||!cta)return;let pending=new URLSearchParams(location.search).get('interviewSignIn')==='1';function update(session){const member=!!session?.user;exclusive.classList.toggle('is-member',member);exclusive.setAttribute('aria-hidden',String(member));cta.textContent=member?'Explore Subtitled Interviews →':'🔒 Sign in to Explore';cta.href=member?'beyondlanguage.html':'index.html?interviewSignIn=1';if(member&&pending){pending=false;location.replace('beyondlanguage.html');}}cta.addEventListener('click',e=>{if(cta.getAttribute('href')==='beyondlanguage.html')return;const button=document.getElementById('homeHeaderSignin');if(button){e.preventDefault();pending=true;button.click();}});db.auth.onAuthStateChange((_,s)=>setTimeout(()=>update(s),0));db.auth.getSession().then(({data})=>{update(data.session);if(pending&&!data.session)document.getElementById('homeHeaderSignin')?.click();}).catch(()=>{});})();
