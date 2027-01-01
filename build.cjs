// Run with Node 22+ from this directory. No dependency install required.
const fs=require('node:fs'), path=require('node:path');
process.chdir(__dirname);
const read=x=>fs.readFileSync(x,'utf8'), l=JSON.parse(read('listing.json')), write=(p,x)=>fs.writeFileSync(p,x);
const tourChunks=Array.from({length:7},(_,n)=>'media/tour-'+String(n+1).padStart(2,'0')+'.part');
if (fs.existsSync('media')) {
 const video=Buffer.concat(tourChunks.map(f=>fs.readFileSync(f)));
 if(require('node:crypto').createHash('sha256').update(video).digest('hex')!=='7423723dfa0f858e2785a1c50bbe775e1e9cd86b756e7622ff8874d905db7f87')throw Error('Incomplete walkthrough');
 fs.writeFileSync(path.join('dist',l.video),video);
}
const url=process.env.LISTING_URL||(process.env.NETLIFY==='true'?process.env.URL:'');
if(url){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Use a public HTTPS URL');l.canonical=u.href.replace(/\/?$/,'/')}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const Icons={
 phone:"M5 3h3l2 5-2 2q2 4 6 6l2-2 5 2v3q0 2-2 2Q5 19 3 5q0-2 2-2Z",
 menu:"M3 6h18M3 12h18M3 18h18",close:"M5 5l14 14M5 19L19 5",
 play:"M7 4l12 8-12 8Z",pin:"M12 22S4.5 14.5 4.5 9a7.5 7.5 0 1 1 15 0C19.5 14.5 12 22 12 22ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
 calendar:"M3 5h18v16H3ZM3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2",left:"M15 5l-7 7 7 7",right:"M9 5l7 7-7 7",
 grid:"M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
 book:"M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15",
 message:"M3 5q0-2 2-2h14q2 0 2 2v10q0 2-2 2H9l-6 4ZM7 8h10M7 12h7",
 bed:"M2 20V7M22 20v-8H2v5h20M5 12V5h14v7M7 12V9h4v3M13 12V9h4v3",
 bath:"M2 12h20M3 12l1 4q1 3 4 3h8q3 0 4-3l1-4M6 21l1-2M18 21l-1-2M5 12V5q1-5 5-1M8 6l4-4",
 land:"M2 13q7-5 12 0l8 5M2 21q6-6 13-8l7-2M2 16l6-3M8 21l6-5M15 21l2-2M18 11V3l-3 5h6L18 3M4 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
 barn:"M2 12l4-7 6-3 6 3 4 7M4 10v11h16V10M8 21v-9h8v9M8 12l8 9M16 12l-8 9M11 7h2v2h-2Z",
 home:"M2 11l10-9 10 9M4 10v11h16V10M10 21v-8h4v8M16 6V3h3v6"
};
const price=l.price.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}), addr=l.street+', '+l.city+', '+l.state+' '+l.zip, number='+1'+l.phone.replace(/\D/g,''), pic=id=>l.gallery.find(x=>x.id===id), first=pic(l.hero[0]);
// Refresh previously cached photos and social previews when the files change.
const assetURL=file=>file+'?v='+require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join('dist',file))).digest('hex').slice(0,10);
for(const p of l.gallery.filter(p=>p.outlined)){
 p.src=assetURL(p.src);
 p.thumb=assetURL(p.thumb);
}
const share=assetURL('share.jpg');
const title=l.street+' | '+l.city+', '+l.state+' Cabin & Horse Barn', desc='Tour a '+l.year+' '+l.cabin+' with a new horse barn on '+l.acres+' acres in '+l.city+', Texas. '+price+'. Watch the video or plan a visit with '+l.agent+', '+l.brokerage+'.';
const stages=[
 ['The cabin','porch-fireplace','Start at the porch fireplace','The stone fireplace sits under the covered porch. Walk inside the '+l.year+' '+l.cabin+' and you can see from the living room into the kitchen. Take the stairs for a different view of both.','Try the stairs and check the upstairs headroom. How would you use that space?','living-room','Look inside'],
 ['The land','aerial-property','Two views of the pasture','From the road, you can see the cabin and new horse barn with open pasture stretching out behind them. The second photo looks back across the field toward the cabin.','The yellow lines show approximate boundaries. A survey will confirm the property lines and final acreage.','fields','View from the pasture'],
 ['The barn','barn','Bring a tape measure','Walk from the cabin to the new horse barn, then circle back past the small shed and carport. If you’re bringing equipment, let’s measure the openings and check how much room you have to turn.','What do you need for water, access or storage? Bring your list and we’ll check it together.','pasture-and-barn','View the barn and land']
];
const faq=[
 ['Where are the property lines?','The cabin and pasture are part of a larger tract. The yellow lines in the aerial photos show the approximate boundaries. Ask me for the latest survey information.'],
 ['How is the upstairs counted?','The cabin is listed with '+l.beds+' bedrooms and '+l.baths+' bathroom. The upstairs is shown separately in the photos. I’ll confirm how it fits into the bedroom count and the documented living area before you rely on either.'],
 ['What’s outside the cabin?','There’s a covered porch with a stone fireplace, a deck, a new horse barn, a small shed behind the cabin and covered parking. Ask for the written list of items that stay with the property.'],
 ['Can I keep horses here?','The property has a new horse barn. Before making plans, check permitted uses, water, pasture conditions and fencing. I can help request available records and set up a closer look.'],
 ['What should I ask about utilities?','Bring your questions about the water source, power, internet and wastewater system. I can request the available disclosures and records before your visit.'],
 ['Can I finance the property?','A lender can review how the cabin is classified, how it’s installed and what acreage is included. Get a property-specific answer before counting on a particular loan.'],
 ['How do I arrange a visit?','Send a preferred day and a backup time below or call me at '+l.phone+'. If you’re working with an agent, they can coordinate with me. Please wait for confirmation before visiting.']
];
const choice=(key,prompt,list)=>'<label>'+prompt+'<select name="'+key+'"><option value="">Choose if you like</option>'+list.map(v=>'<option>'+v+'</option>').join('')+'</select></label>';
function form(type){
 const g=type==='guide',s=type==='showing';
 const heading=g?'Get the property guide':s?'Request a private showing':'Ask Justin a question';
 return '<h3>'+heading+'</h3><form method="post" name="mabank-'+type+'" data-netlify="true" netlify-honeypot="company-site" data-kind="'+type+'">'+
 '<label class="trap" hidden aria-hidden="true">Leave blank<input name="company-site" tabindex="-1" autocomplete="off"></label>'+
 ['listing','request','reference','timestamp','utm_source','utm_medium','utm_campaign','utm_content'].map(k=>'<input type="hidden" name="'+k+'">').join('')+
 '<label>'+(g?'First name':'Your name')+'<input name="name" autocomplete="'+(g?'given-name':'name')+'" maxlength="85" required></label>'+
 (g?'<input type="hidden" name="preferred" value="email">':'<label>Best way to reach you<select name="preferred"><option value="text">Text me</option><option value="call">Call me</option><option value="email">Email me</option></select></label>')+
 '<div class="fields"><label><span class="emt">Email address</span><input name="email" type="email" autocomplete="email" maxlength="150" '+(g?'required':'')+'></label><label><span class="pht">Phone</span><input name="phone" type="tel" autocomplete="tel" maxlength="26" '+(g?'':'required')+'></label></div>'+
 (s?'<div class="fields"><label>Preferred day or time<input name="day" required maxlength="90" placeholder="Saturday morning"></label><label>Backup time (optional)<input name="backup" maxlength="90" placeholder="Monday after 4"></label></div>':'')+
 (g?'':'<label>'+(s?'Questions (optional)':'Your question')+'<textarea rows="2" name="question" maxlength="500" '+(s?'':'required')+'></textarea></label>')+
 (g?'':choice('timeline','When would you like to move? (optional)',['Immediately','Within 30 days','1–3 months','3–6 months','6–12 months','Just exploring'])+
 '<details><summary>More about your plans (optional)</summary><div class="fields">'+choice('represented','Working with an agent?',['Yes','No'])+choice('payment','How will you buy?',['Cash','Financing','Undecided'])+choice('approved','Pre-approved?',['Yes','No','In progress','Paying cash'])+choice('sell','Need to sell first?',['Yes','No','Unsure'])+'</div></details>')+
 '<label class="check"><input type="checkbox" name="consentEmail" value="Yes">Email me occasional property updates from '+esc(l.agent)+' at '+esc(l.brokerage)+'. I can unsubscribe anytime.</label>'+
 '<label class="check"><input type="checkbox" name="consentSms" value="Yes">Text me property updates from '+esc(l.agent)+' at '+esc(l.brokerage)+'. Frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.</label>'+
 '<span class="help">Both permissions are optional. '+(s?'Please wait for Justin to confirm your visit. ':'')+'<span class="how"></span></span>'+
 '<div role="alert" class="problem"></div><button class="btn solid send" type="submit">Review request</button></form>'+
 '<div class="delivery" hidden></div><p class="fine">Prefer to talk? <a href="tel:'+number+'">Call '+esc(l.phone)+'</a> or <a href="sms:'+number+'">text Justin</a>.</p>';
}
const data=l;
const schema={'@context':'https://schema.org','@type':'RealEstateListing',name:title,description:desc,...(l.canonical?{url:l.canonical,image:l.gallery.slice(0,4).map(p=>new URL(p.src,l.canonical).href)}:{}),provider:{'@type':'RealEstateAgent',name:l.brokerage,telephone:number,employee:{'@type':'Person',name:l.agent}},offers:{'@type':'Offer',price:l.price,priceCurrency:'USD'},about:{'@type':'Residence',name:l.year+' '+l.cabin,address:{'@type':'PostalAddress',streetAddress:l.street,addressLocality:l.city,addressRegion:l.state,postalCode:l.zip,addressCountry:'US'}}};
const facts=[['land',l.acres,'Acres'],['bed',l.beds,'Bedrooms'],['bath',l.baths,'Bathroom'+(l.baths===1?'':'s')],['home',l.year,l.cabin],['barn','New','Horse barn']];
const icon=s=>'<svg class="icon" aria-hidden="true"><use href="#i-'+s+'"/></svg>';
const tpl=read('template.html');
const raw={
 TITLE:esc(title),SUMMARY:esc(desc),PRICE:esc(price),ADDRESS:esc(addr),TEL:'tel:'+number,SMS:'sms:'+number+'?body='+encodeURIComponent('Hi Justin, I’m interested in '+l.street+' in '+l.city+'. Could we set up a time to see it?'),
 FIRST:first.src,FIRSTALT:esc(first.alt),COUNT:l.gallery.length,TAX:l.annualTaxes??'',FORM:form('showing'),ASK:form('question'),GUIDE:form('guide'),
 LENDER:esc(l.approvedApplication||l.lenderProfile),LENDERNOTE:l.approvedApplication?'Opens the lender’s website':'Select Apply Online on Ronna’s page',
 PORTRAIT:'<img alt="" loading="lazy" class="'+(l.headshot?'portrait':'seal')+'" src="'+esc(l.headshot||l.logo)+'">',
 IABS:'<a href="'+esc(l.iabs)+'" target="_blank" rel="noopener noreferrer">TREC Information About Brokerage Services</a>',
 CANON:l.canonical?'<link rel="canonical" href="'+esc(l.canonical)+'"><meta property="og:url" content="'+esc(l.canonical)+'">':'',
 SHARE:l.canonical?esc(new URL(share,l.canonical).href):share,
 FIELDS:esc(pic('fields').src),FIELDSALT:esc(pic('fields').alt),
 SCHEMA:JSON.stringify(schema).replaceAll('<','\\u003c'),CSS:read('style.css'),LOGIC:read('logic.js'),APP:read('site.js'),DATA:JSON.stringify(data).replaceAll('<','\\u003c'),
 ICONS:'<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>'+Object.entries(Icons).map(([id,d])=>'<symbol id="i-'+id+'" viewBox="0 0 24 24"><path d="'+d+'"/></symbol>').join('')+'</defs></svg>',
 FACTS:facts.map(([i,v,name])=>'<div class="stat">'+icon(i)+'<div><strong>'+esc(v)+'</strong><span>'+esc(name)+'</span></div></div>').join(''),
 STOPS:stages.map(([s],i)=>'<button aria-pressed="'+(i===0)+'" data-stop="stop'+i+'" aria-controls="stop'+i+'">'+s+'</button>').join(''),
 STORIES:stages.map(([s,id,h,p,n,other,action],i)=>'<article class="stage" id="stop'+i+'" '+(i?'hidden':'')+'><button data-photo="'+id+'" aria-label="Enlarge '+s.toLowerCase()+' photo"><img src="'+pic(id).src+'" loading="lazy" alt="'+esc(pic(id).alt)+'"></button><div><h3>'+h+'</h3><p>'+esc(p)+'</p><aside>'+esc(n)+'</aside><button class="under" data-photo="'+other+'">'+icon('grid')+action+'</button></div></article>').join(''),
 FILTERS:['All','Exterior','Interior','Upstairs','Land','Barn','Aerial'].map(g=>'<button data-group="'+g+'" aria-pressed="'+(g==='All')+'">'+g+'</button>').join(''),
 GRID:l.gallery.map((p,i)=>'<button data-photo="'+esc(p.id)+'" '+(i>5?'hidden':'')+'><img loading="lazy" src="'+esc(p.thumb)+'" alt="'+esc(p.alt)+'"></button>').join(''),
 FAQ:faq.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')
};
// Keep bookmarked and printed links on the same path, including their campaign and section.
const legacyHost='mabankcabin.netlify.app';
const primary='https://mabankcabin.com';
const routeToListing="if(location.hostname==="+JSON.stringify(legacyHost)+"){location.replace("+JSON.stringify(primary)+"+location.pathname+location.search+location.hash)}";
const html=tpl.replace(/@@(\w+)@@/g,(_,tag)=>{if(tag in raw)return raw[tag];if(tag in l)return esc(l[tag]);throw Error(tag)}).replace(/\[i:(\w+)\]/g,(_,symbol)=>icon(symbol));
write('dist/index.html',html.replace('<script>const listing=', '<script>'+routeToListing+'\nconst listing='));
write('dist/_redirects',['https','http'].map(protocol=>protocol+'://'+legacyHost+'/*  '+primary+'/:splat  301!').join('\n')+'\n');
write('dist/robots.txt','User-agent: *\nAllow: /\n'+(l.canonical?'Sitemap: '+new URL('sitemap.xml',l.canonical).href+'\n':''));
if(l.canonical)write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+esc(l.canonical)+'</loc></url></urlset>');
else fs.rmSync('dist/sitemap.xml',{force:true});
console.log('Assembled '+l.gallery.length+' photos, '+l.street+', '+price);
