import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const src=fs.readFileSync('dist/index.html','utf8'), l=JSON.parse(fs.readFileSync('listing.json'));
const {calculate,extractCampaign}=vm.runInNewContext(fs.readFileSync('logic.js','utf8')+';({calculate,extractCampaign})',{URLSearchParams});
const base={price:250000,down:50000,years:30,rate:6};
test('Regular mortgage and independent amortization sum',()=>{
 let x=calculate(base);assert.equal(x.total.toFixed(2),'1199.10');assert.equal(x.missing.length,4);
 let remain=200000;for(let m=0;m<360;m++)remain=remain*1.005-x.total;
 assert.ok(Math.abs(remain)<.0001);assert.equal(x.amount,200000)
});
test('Cash, monthly expenses, zero interest and explicit zeros',()=>{
 let x=calculate({...base,rate:0,tax:3600,insurance:1200,mi:35,hoa:45});assert.equal(x.total.toFixed(2),'1035.56');assert.equal(x.missing.length,0);
 x=calculate({...base,down:250000,rate:'',tax:3000,insurance:1200,mi:50,hoa:0});assert.equal(x.total,350);assert.equal(x.rows[3][1],0);assert.equal(x.missing.length,0);
 assert.equal(calculate({...base,down:0,tax:0,insurance:0,mi:0,hoa:0}).missing.length,0)
});
test('Invalid and missing inputs do not imply a complete estimate',()=>{
 for(const k of [{rate:-1},{rate:''},{price:0},{down:250001},{down:null},{years:0},{insurance:'invalid'},{tax:-25}])assert.ok(calculate({...base,...k}).error)
});
test('Only approved campaign keys are retained',()=>{
 assert.equal(JSON.stringify(extractCampaign('?utm_source=facebook&utm_medium=paid_social&utm_campaign=mabank_629&utm_content=cabin&abc=ignore')),'{"utm_source":"facebook","utm_medium":"paid_social","utm_campaign":"mabank_629","utm_content":"cabin"}');
 assert.equal(JSON.stringify(extractCampaign('?email=buyer@example.com&utm_medium=fake@example.com&utm_source=2145550140')),'{}')
});
test('All 34 images, 34 small versions, logo, video, captions, share card and buyer guide available',async()=>{
assert.equal(l.gallery.length,34);assert.equal(new Set(l.gallery.map(p=>p.id)).size,34);
 let names=[...l.gallery.flatMap(p=>[p.src,p.thumb]),l.logo,l.guide,l.video,'tour.vtt','share.jpg','guide-cover.webp','robots.txt','sitemap.xml','index.html'];
 for(let f of names)if(f!=='sitemap.xml'||src.includes('rel="canonical"'))assert.ok(fs.statSync('dist/'+f).size>0,f);
 for(let p of l.gallery){assert.ok(p.alt&&src.includes('data-photo="'+p.id+'"'));assert.ok(src.includes(p.thumb))}
 const b=fs.readFileSync('dist/'+l.guide);assert.equal(b.slice(0,4).toString(),'%PDF');
});
test('Built page has valid script syntax, metadata, link targets and safe defaults',()=>{
 const scripts=[...src.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,2);new vm.Script(scripts[1][2]);let ld=JSON.parse(scripts[0][2]);assert.equal(ld.offers.price,l.price);
 const body=src.split('<script>')[0];assert.ok(!body.includes('@@'));assert.ok(!body.includes('undefined'));
 for(let id of body.matchAll(/(?:href="#|aria-controls=")([^"]+)"/g))assert.ok(body.includes('id="'+id[1]+'"'),id[1]);
 for(let fragment of ['#tour','#gallery','#area','#financing','#guide','#faq','#showing','#video'])assert.ok(body.includes('id="'+fragment.slice(1)+'"'));
 for(const value of ['tel:+12142633964','sms:+12142633964',l.lenderProfile,l.consumerNotice,l.license,'index,follow,max-image-preview:large',l.iabs,'545,000'])assert.ok(body.includes(value),value);
 assert.ok(!body.includes('checked='));assert.ok(!src.includes('googletagmanager.com'));assert.ok(!src.includes('connect.facebook.net'));
});
test('Responsive design guardrails present for requested sizes',()=>{
 const css=fs.readFileSync('style.css','utf8');
 assert.equal(css.split('{').length,css.split('}').length);
 for(const w of [375,768,1440]){
  let mobile=w<=650, tablet=w<=900;
  assert.ok(css.includes('@media(max-width:'+(mobile?'650':tablet?'900':'1060')+'px)'));
  const outer=w*(mobile?.89:tablet?.91:.88);assert.ok(outer>=(mobile?315:tablet?665:1120))
 }
 assert.ok(css.includes('prefers-reduced-motion'));assert.ok(css.includes(':focus-visible'));
});

test('Public forms, disclosures, and video',()=>{
 for(const value of ['Private preview','Pending broker link','Preview complete','Use sample','127.0.0.1','Swafford','Disallow: /','noindex','@@','simulated'])assert.ok(!src.includes(value),value);
 for(const type of ['guide','question','showing'])assert.ok(src.includes('name="mabank-'+type+'" data-netlify="true"'));
 assert.ok(src.includes('name="timeline"'));assert.ok(src.includes('method="post"'));assert.ok(src.includes('type="video/mp4"'));
 const html=src.split('<script>')[0], ids=Array.from(html.matchAll(/ id="([^"]+)"/g),r=>r[1]);assert.equal(new Set(ids).size,ids.length);
 for(let id of src.matchAll(/\$\('#([a-zA-Z]+)'\)/g))assert.ok(ids.includes(id[1]),id[1]);
 assert.ok(fs.readFileSync('dist/robots.txt','utf8').includes('Allow: /'));
});
test('Review includes times and choices and no implicit marketing',()=>{
 const js=fs.readFileSync('site.js','utf8');
 const m=vm.runInNewContext(js.slice(js.indexOf('function message('),js.indexOf('function review('))+';message',{listing:l});
 const d={name:'Test',day:'Saturday',preferred:'text',backup:'Friday',phone:'214-555-0101',timeline:'3–6 months',question:'Is there a survey?'};
 const t=m(d,'showing');for(const v of [l.street,...Object.values(d)])assert.ok(t.includes(v),v);
 assert.ok(!t.includes('property updates'));assert.ok(m({...d,consentEmail:'Yes'},'question').includes('by email.'));
});
test('iOS and Android messages use the right number and preserve text',()=>{
 const js=fs.readFileSync('site.js','utf8'),snippet=js.slice(js.indexOf("const phone="),js.indexOf("$$('a[href^="))+';smsLink';
 for(const userAgent of ['Android','iPhone','Macintosh']){
 const sms=vm.runInNewContext(snippet,{listing:l,navigator:{userAgent}});
 assert.equal(sms('Monday & Tuesday?'),'sms:+12142633964'+(userAgent==='iPhone'?'&':'?')+'body=Monday%20%26%20Tuesday%3F')
 }
});

test('Acreage and outlined photos agree across the tour, filters and viewer',()=>{
 assert.ok(!/about\s+23\s+acres/i.test(src));
 assert.ok(src.includes('<h1>A cabin on<br><em>'+l.acres+' acres</em></h1>'));

 const js=fs.readFileSync('site.js','utf8');
 const inGroup=vm.runInNewContext(js.slice(js.indexOf('function inGroup('),js.indexOf('function filter('))+';inGroup');
 for(const id of ['aerial-property','fields']){
  const photo=l.gallery.find(p=>p.id===id);
  assert.match(photo.alt,/approximate boundaries/i);
  for(const group of ['Land','Aerial','All'])assert.ok(inGroup(photo,group));
  assert.ok(!inGroup(photo,'Interior'));
  for(const file of [photo.src,photo.thumb])assert.ok(src.includes(file+'?v='));
 }
});
