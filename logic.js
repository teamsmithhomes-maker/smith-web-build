function calculate(values){
 const read=k=>{let v=values[k];return v==null||String(v).trim()===''?null:Number(v)};
 let price=read('price'),down=read('down'),rate=read('rate'),n=12*read('years');
 let other=[['Property taxes','tax',12],['Home insurance','insurance',12],['Mortgage insurance','mi',1],['HOA dues','hoa',1]];
 let invalid=[price,down,rate,...other.map(q=>read(q[1]))].some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>1e12));
 if(invalid || !(price>0) || !(n>0&&n<=600) || rate>100 || down>price) return {error:'Check your figures. Enter a positive price and nonnegative costs. Down payment can’t exceed the price.'};
 if(down===null||rate===null&&down!==price)return {error:'Enter your down payment and annual rate to begin. You can use zero for either.'};
 let amount=price-down,i=rate/1200,pi=amount===0?0:i===0?amount/n:amount*i/-Math.expm1(-n*Math.log1p(i));
 let rows=[['Principal & interest',pi]],missing=[];
 for (let [label,k,div] of other) {
   let v=(k==='mi'&&amount===0)?0:read(k);
   if(v===null)missing.push(label.toLowerCase());
   rows.push([label,v===null?null:v/div])
 }
 return {rows,total:rows.reduce((a,t)=>a+(t[1]||0),0),missing,amount}
}
function extractCampaign(query){
 const search=new URLSearchParams(query), data={};
 for(const key of ['utm_source','utm_medium','utm_campaign','utm_content']){
 const v=search.get(key);
 if(v&&/^[a-z0-9_. -]{1,95}$/i.test(v)&&!/\d{7}/.test(v))data[key]=v}
 return data
}
