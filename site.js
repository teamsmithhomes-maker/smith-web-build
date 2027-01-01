const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)), getPhoto=id=>listing.gallery.find(p=>p.id===id);
const file=path=>path, campaign=extractCampaign(location.search);
const seenEvents=new Set();
const track=(event)=>{if(['video_play','gallery_view'].includes(event)){if(seenEvents.has(event))return;seenEvents.add(event)}document.dispatchEvent(new CustomEvent('listing-event',{detail:{event,listing:listing.id}}))};
const cash=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const video=$('#movie');
let index=0,photos=listing.gallery,group='All',selected=0;
function feature(step){
 index=(index+step+listing.hero.length)%listing.hero.length;
 let p=getPhoto(listing.hero[index]);$('#heroimg').src=file(p.src);$('#heroimg').alt=p.alt;
 $('#frame').textContent=String(index+1).padStart(2,'0')+'  /  '+String(listing.hero.length).padStart(2,'0')
}
$$('[data-slide]').forEach(b=>b.onclick=()=>feature(+b.dataset.slide));
const menu=$('.menuBtn');function closeNav(){menu.setAttribute('aria-expanded','false');$('#menu').classList.remove('open')}
menu.onclick=()=>menu.setAttribute('aria-expanded',String($('#menu').classList.toggle('open')));
document.addEventListener('click',e=>{if(!e.target.closest('.menuBtn'))closeNav();let a=e.target.closest('a');if(a?.href.startsWith('tel:'))track('call_click');if(a?.href.startsWith('sms:'))track('text_click')});
$('#watch').onclick=()=>{$('#video').scrollIntoView({behavior:prefersReduced?'instant':'smooth'});video.play().catch(()=>{video.focus({preventScroll:true})})};
video.addEventListener('play',()=>track('video_play'));video.querySelector('source').addEventListener('error',()=>$('#movieFail').hidden=false);
$('#lender').onclick=()=>track('lender_click');
$('#mapBtn').onclick=()=>{let m=document.createElement('iframe');m.title='Town map of Mabank, Texas';m.src='https://www.google.com/maps?q=Mabank%2C+Texas+75147&z=12&output=embed';m.referrerPolicy='no-referrer';$('.map').replaceChildren(m)};
$$('[data-stop]').forEach(b=>b.onclick=()=>{
 $$('[data-stop]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('.stage').forEach(x=>x.hidden=x.id!==b.dataset.stop)
});
const mod=$('#lightbox'),popup=$('#popup'),more=$('#more');
// Both marked views belong in the land and aerial galleries.
function inGroup(p,g){
 return g==='All'||p.group===g||(p.outlined&&(g==='Aerial'||g==='Land'))
}
function filter(g,expanded=false){
 group=g; let shown=0;
 $('#grid').classList.toggle('landscape',g==='Aerial'||g==='Land');
 $$('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===g));
 $$('#grid button').forEach(b=>{let pass=inGroup(getPhoto(b.dataset.photo),g);
 if(pass)shown++;
 b.hidden=!pass||(!expanded&&shown>6)});
 more.hidden=shown<=6;more.setAttribute('aria-expanded',expanded);more.textContent=expanded?'Show fewer photos':'Show all '+shown+' photos'
}
$$('[data-group]').forEach(b=>b.onclick=()=>filter(b.dataset.group));
more.onclick=()=>{const expanded=more.getAttribute('aria-expanded')==='true';filter(group,!expanded);if(expanded)$('#gallery').scrollIntoView()};
function display(delta){
 selected=(selected+delta+photos.length)%photos.length;
 let p=photos[selected];$('#full').src=file(p.src);$('#full').alt=p.alt;$('#caption').textContent=p.alt;$('#counter').textContent=(selected+1)+' / '+photos.length
}
function openImage(id,g='All'){
 photos=listing.gallery.filter(x=>inGroup(x,g));
 selected=Math.max(0,photos.findIndex(x=>x.id===id));display(0);mod.showModal();track('gallery_view')
}
$('#allPhotos').onclick=()=>openImage(listing.hero[index]);
$$('[data-photo]').forEach(b=>b.onclick=()=>openImage(b.dataset.photo,b.closest('#grid')?group:'All'));
$$('[data-next]').forEach(b=>b.onclick=()=>display(+b.dataset.next));
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(let d of [mod,popup])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav();if(mod.open&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();display(e.key==='ArrowRight'?1:-1)}});
function swipe(el,cb){let x,y;el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{let dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)cb(Math.sign(dx))},{passive:true})}
swipe(mod,display);swipe($('.hero'),feature);
const calc=$('#numbers'), fields=calc.elements;let downMode='pct',used=false;
function update(e){
 if(e){
 let key=e.target.name;
 if(['pct','down'].includes(key))downMode=key;
 const p=+fields.price.value;
 if(['pct','down','price'].includes(key)){
 if(downMode==='pct')fields.down.value=(!fields.pct.value||p<=0)?'':(p*+fields.pct.value/100).toFixed(2);
 else fields.pct.value=(!fields.down.value||p<=0)?'':Number((100*+fields.down.value/p).toFixed(5))
 }}
 let res=calculate(Object.fromEntries(new FormData(calc)));
 if(!calc.checkValidity())res={error:'Check the highlighted figures. Use 0 to 100 for percentages, and enter positive amounts or zero for costs.'};
 const heading=$('#estimateTitle'),sum=$('#sum'),table=$('#breakdown'),note=$('#costNote');
 table.replaceChildren();heading.textContent='Monthly estimate';
 if(res.error){sum.textContent='Add your figures';note.textContent=res.error;return}
 if(e&&!used){used=true;track('calculator_use')}
 if(res.missing.length)heading.textContent='Partial monthly estimate';
 sum.textContent=cash(res.total);
 for(const [label,v] of res.rows){let row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=v===null?'Unknown':cash(v);row.append(dt,dd);table.append(row)}
 note.textContent=(res.amount>0?'Loan amount '+cash(res.amount)+'. ':'Cash purchase. ')+(res.missing.length?'Excludes '+res.missing.join(', ')+'.':'All listed costs included.')
}
calc.oninput=update;calc.onsubmit=e=>e.preventDefault();calc.onreset=()=>{downMode='pct';setTimeout(()=>update(),0)};update();
const phone='+1'+listing.phone.replace(/\D/g,'');
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const smsLink=txt=>'sms:'+phone+(ios?'&':'?')+'body='+encodeURIComponent(txt);
$$('a[href^="sms:"][href*="body="]').forEach(a=>{a.href=smsLink(decodeURIComponent(a.getAttribute('href').split('body=')[1]))});
const extra=$('#extraForms'), question=$('#askBox'), guide=$('#guideBox');
const isHostedForm=f=>location.protocol==='https:'&&!f.hasAttribute('data-netlify')&&f.querySelector('input[type=hidden][name="form-name"]')?.value===f.getAttribute('name');
function message(d,t){
 const title=t==='question'?'I have a question about ':t==='guide'?'Could you email me the guide for ':'I’d like to see ';
 const parts=['Hi Justin, '+title+listing.street+' in Mabank'+(t==='guide'?'?':'.'),d.name+' • please '+d.preferred+' me.',d.phone,d.email];
 for(const [key,label] of Object.entries({day:'Preferred time',backup:'Backup',timeline:'Move',represented:'Working with an agent',payment:'Buying with',approved:'Pre-approved',sell:'Sell first',question:'Question'}))if(d[key])parts.push(label+': '+d[key]);
 if(d.consentEmail)parts.push('I’d like property updates by email.');
 if(d.consentSms)parts.push('I’d like property updates by text.');
 return parts.filter(Boolean).join('\n')
}
function review(box,f,d,t){
 const out=box.querySelector('.delivery'),msg=message(d,t);
 f.hidden=true;out.hidden=false;
 out.innerHTML='<p tabindex="-1"><strong>One more step.</strong> Open your text or email app, then tap Send to reach Justin.'+(t==='showing'?' Your visit is pending until Justin confirms.':'')+'</p><label>Your message<textarea readonly rows="6"></textarea></label><div class="actions"><a class="btn solid byText">Open text</a><a class="btn line byEmail">Open email</a></div><button class="link copy">Copy message</button><button class="link edit">Edit details</button><div role="status" class="fine"></div><p class="fine">No messaging app? Copy your message into <a href="https://briarrealtytx.com/agents/justin-smith" target="_blank" rel="noopener noreferrer">Justin’s contact form at Briar Realty</a>.</p>';
 const ta=out.querySelector('textarea');ta.value=msg;
 out.querySelector('.byText').href=smsLink(msg);
 out.querySelector('.byEmail').href='mailto:'+listing.email+'?subject='+encodeURIComponent((t==='showing'?'Showing request':t==='question'?'Property question':'Guide request')+' | '+listing.street)+'&body='+encodeURIComponent(msg);
 out.querySelector('.copy').onclick=async()=>{const status=out.querySelector('[role=status]');try{await navigator.clipboard.writeText(msg);status.textContent='Copied. Paste the message into your preferred app.'}catch{ta.focus();ta.select();status.textContent='Use Copy on the selected message.'}};
 out.querySelector('.edit').onclick=()=>{out.hidden=true;out.replaceChildren();f.hidden=false;f.elements.namedItem('name').focus()};
 out.querySelector('p').focus();track(t+'_review')
}
function attach(box){
 const f=box.querySelector('form'), el=f.elements,t=f.dataset.kind,live=isHostedForm(f),send=f.querySelector('.send'),err=f.querySelector('.problem'),help=f.querySelector('.how');
 const text=live?({showing:'Request a Private Showing',question:'Send My Question',guide:'Get the Guide'})[t]:'Review request';
 const id=listing.id+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
 send.textContent=text;help.textContent=live?'Your request goes to Justin through this website.':'Review your request, then send it by text or email.';
 const sync=()=>{
  el.phone.required=el.preferred.value!=='email'||el.consentSms.checked;
  el.email.required=el.preferred.value==='email'||el.consentEmail.checked;
  f.querySelector('.pht').textContent=el.phone.required?'Phone number':'Phone (optional)';
  f.querySelector('.emt').textContent=el.email.required?'Email address':'Email (optional)'
 };
 f.onchange=sync;sync();
 f.onsubmit=async e=>{
  e.preventDefault();if(send.disabled)return;
  err.replaceChildren();sync();if(!f.reportValidity())return;
  const d=Object.fromEntries(new FormData(f));for(let k in d)d[k]=d[k].trim();
  if(d['company-site']||!d.name||t==='showing'&&!d.day||t==='question'&&!d.question){err.textContent='Please complete the required fields.';return}
  if((el.phone.required||d.phone)&&!/^1?\d{10}$/.test(d.phone.replace(/[ ()+.-]/g,''))){err.textContent='Please check the 10-digit phone number.';el.phone.focus();return}
  if((el.email.required||d.email)&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){err.textContent='Please check the email address.';el.email.focus();return}
  if(!live){review(box,f,d,t);return}
  Object.assign(d,campaign,{listing:listing.street+', '+listing.city,reference:id,request:t,timestamp:new Date().toISOString(),consentEmail:d.consentEmail||'No',consentSms:d.consentSms||'No'});
  send.disabled=true;send.textContent='Sending…';
  try{
   const res=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString(),signal:AbortSignal.timeout(16000)});
   if(!res.ok)throw Error('form');
   const reply=await res.text();if(reply.includes('id="showForm"'))throw Error('page');
   f.hidden=true;f.reset();
   const out=box.querySelector('.delivery');out.hidden=false;
   out.innerHTML='<p role="status" tabindex="-1">'+(t==='showing'?'Thanks for reaching out. I’ll check that time and get back to you to confirm.':t==='guide'?'Your guide is ready. Download a copy to fill in the checklist.':'Thanks for your question. I’ll get back to you using your preferred contact method.')+'<br>Justin Smith · Briar Realty</p>'+(t==='guide'?'<a class="btn solid receipt" href="Mabank-Property-Guide.pdf" download>Download the PDF guide</a>':'');
   out.querySelector('p').focus();track(t+'_received')
  }catch{
   err.textContent='We couldn’t confirm delivery. Your details are still here. Try again or ';
   const alt=document.createElement('button');alt.type='button';alt.className='link';alt.textContent='use text or email';alt.onclick=()=>review(box,f,d,t);err.append(alt);
   send.disabled=false;send.textContent=text
  }
 }
}
for(const b of [$('#showForm'),question,guide])attach(b);
function openBox(content){
 const inside=$('#inside');
 for(const b of [question,guide])if(inside.contains(b))extra.append(b);
 inside.replaceChildren(content);popup.showModal();popup.scrollTop=0
}
$$('[data-request]').forEach(b=>b.onclick=()=>{if(b.dataset.request==='question')return openBox(question);if(isHostedForm(guide.querySelector('form')))return openBox(guide);
 const card=document.createElement('div');card.innerHTML='<h3>Your property guide</h3><p>Save a copy for your visit. You can check off items and type your notes right in the PDF.</p><a href="Mabank-Property-Guide.pdf" class="btn solid receipt" download>Download the PDF guide</a><p class="fine"><a href="Mabank-Property-Guide.pdf" target="_blank" rel="noopener">View in your browser</a></p><button class="link">Request a copy by email</button>';card.querySelector('button').onclick=()=>{popup.close();openBox(guide)};openBox(card)
});
$('#privacy').onclick=()=>{const card=document.createElement('div');card.innerHTML='<h3>Privacy &amp; contact choices</h3><p>'+(isHostedForm($('#showForm form'))?'When you submit a request, Netlify stores your contact information, answers, request time and campaign source for Justin Smith at Briar Realty. Justin uses them to respond to your request.':'Your form details stay on this page until you open a messaging app or copy them. You choose when to send your request to Justin Smith at Briar Realty.')+'</p><p>Property updates are optional. You may unsubscribe by email or reply STOP to texts. Call '+listing.phone+' to update your contact preferences or ask about your information.</p><p>The calculator runs on this device. The lender link doesn’t include your entries. Google loads the map only when you request it. The hosting provider processes standard web requests. External sites have their own privacy policies.</p>';openBox(card)};

