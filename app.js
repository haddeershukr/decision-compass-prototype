/* Decision Compass prototype: shared data, maths, saved state and UI helpers.
   Every page reads its numbers from here, so a figure can only have one value. */
(function(){
'use strict';
var DC=window.DC={}, mem={}, PRE='dc2:';
/* ---------- saved state (this browser only) ---------- */
DC.get=function(k,d){try{var v=localStorage.getItem(PRE+k);if(v!==null)return JSON.parse(v);}catch(e){}return k in mem?mem[k]:d;};
DC.set=function(k,v){mem[k]=v;try{localStorage.setItem(PRE+k,JSON.stringify(v));}catch(e){}};
DC.patch=function(k,o){var c=Object.assign({},DC.get(k,{}),o);DC.set(k,c);return c;};
DC.reset=function(){mem={};try{Object.keys(localStorage).forEach(function(k){if(k.indexOf(PRE)===0||k.indexOf('dc-workspace')===0)localStorage.removeItem(k);});}catch(e){}};
DC.qs=function(k){return new URLSearchParams(location.search).get(k);};
var esc=DC.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};

/* ---------- data (illustrative) ---------- */
DC.BUDGET=4600;
DC.DOCS={
 fs26:{t:'Financial Statement of the State Budget, FY 2025/26',s:'Statement 2025/26',pub:'Ministry of Finance',lang:'Arabic',pages:64,ar:1},
 fs25:{t:'Financial Statement of the State Budget, FY 2024/25',s:'Statement 2024/25',pub:'Ministry of Finance',lang:'Arabic',pages:61,ar:1},
 fs22:{t:'Financial Statement of the State Budget, FY 2021/22',s:'Statement 2021/22',pub:'Ministry of Finance',lang:'Arabic',pages:58,ar:1},
 mfr:{t:'Monthly Financial Report, latest issue',s:'Monthly report',pub:'Ministry of Finance',lang:'Arabic / English',pages:40},
 mpc:{t:'Monetary Policy Committee press release',s:'MPC release',pub:'Central Bank of Egypt',lang:'English',pages:2},
 bul:{t:'Monthly Statistical Bulletin, latest issue',s:'CBE bulletin',pub:'Central Bank of Egypt',lang:'English',pages:120},
 cpi:{t:'Monthly CPI bulletin, latest issue',s:'CPI bulletin',pub:'CAPMAS',lang:'Arabic / English',pages:12},
 imf:{t:'IMF country report on Egypt',s:'IMF report',pub:'IMF',lang:'English',pages:88}
};
DC.FIND=[
 {id:'food',item:'Food subsidies',ar:'دعم السلع التموينية',dim:'Subsidies',doc:'fs26',page:37,num:160,kind:'bn',period:'FY 2025/26, budget',quote:'دعم السلع التموينية ............ ١٦٠٫٠',rtl:1,conf:'Read with high confidence',flag:'Definition differs from 2021/22'},
 {id:'petrol',item:'Petroleum subsidies',ar:'دعم المواد البترولية',dim:'Subsidies',doc:'fs26',page:37,num:75,kind:'bn',period:'FY 2025/26, budget',quote:'دعم المواد البترولية ............ ٧٥٫٠',rtl:1,conf:'Read with high confidence'},
 {id:'interest',item:'Domestic interest payments',ar:'فوائد الدين المحلي',dim:'Debt servicing',doc:'fs26',page:29,num:2040,kind:'bn',period:'FY 2025/26, budget',quote:'فوائد الدين المحلي ............ ٢ ٠٤٠٫٠',rtl:1,conf:'Needs review: number spans two cells',why:'the number is split across two table cells, so one digit group may be missing. Compare it with the page before accepting.'},
 {id:'share',item:'Interest share of expenditure',ar:'نسبة الفوائد من المصروفات',dim:'Debt servicing',doc:'imf',page:12,num:47,kind:'%',period:'FY 2024/25, estimate',quote:'Interest payments as a share of total expenditure: 47%',conf:'Needs review: outside estimate',why:'this is an estimate from an external source. It may differ from Ministry of Finance figures for the same year.'},
 {id:'wages',item:'Compensation of employees',ar:'الأجور وتعويضات العاملين',dim:'Expenditure',doc:'fs26',page:26,num:679.1,kind:'bn',period:'FY 2025/26, budget',quote:'الأجور وتعويضات العاملين ............ ٦٧٩٫١',rtl:1,conf:'Read with high confidence'},
 {id:'goods',item:'Purchases of goods and services',ar:'شراء السلع والخدمات',dim:'Expenditure',doc:'fs26',page:27,num:166,kind:'bn',period:'FY 2025/26, budget',quote:'شراء السلع والخدمات ............ ١٦٦٫٠',rtl:1,conf:'Read with high confidence'},
 {id:'cpi',item:'Headline inflation',ar:'معدل التضخم العام',dim:'Inflation',doc:'cpi',page:2,num:12.1,kind:'%',period:'Nov 2026, y/y',quote:'Annual urban headline inflation recorded 12.1%',conf:'Read with high confidence'},
 {id:'rate',item:'Policy rate',ar:'سعر العائد الأساسي',dim:'Interest rates',doc:'mpc',page:1,num:20,kind:'%2',period:'latest meeting',quote:'The overnight deposit rate was kept at 20.00%',conf:'Read with high confidence'}
];
var byId={};DC.FIND.forEach(function(f){byId[f.id]=f;});DC.f=function(id){return byId[id];};
DC.nf=function(v,d){return Number(v).toLocaleString('en-US',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});};
DC.dec=function(){return DC.get('dec',{food:'Accepted',petrol:'Accepted'});};
DC.decide=function(id,v){var d=Object.assign({},DC.dec());if(v)d[id]=v;else delete d[id];DC.set('dec',d);};
DC.count=function(){var d=DC.dec(),a=0,e=0,l=0;DC.FIND.forEach(function(f){if(d[f.id]==='Accepted')a++;else if(d[f.id]==='Excluded')e++;else l++;});return{total:DC.FIND.length,accepted:a,excluded:e,left:l,used:DC.FIND.length-e};};
DC.val=function(id){var v=DC.get('vals',{})[id];return v==null?byId[id].num:v;};
DC.show=function(id){var f=byId[id],v=DC.val(id);return f.kind==='bn'?DC.nf(v)+' bn':f.kind==='%2'?DC.nf(v,2)+'%':(Math.round(v*10)/10)+'%';};
DC.usable=function(id){return DC.dec()[id]!=='Excluded';};
DC.docHref=function(d,p){return'Document.dc.html?d='+d+'&p='+p;};

/* ---------- scenario maths ---------- */
DC.PDEF={repr:0.35,stock:10200,food:0.6,fx:0.8,wage:null};
DC.params=function(){return Object.assign({},DC.PDEF,DC.get('params',{}));};
DC.PRESETS=[{n:'Baseline',ar:'الأساس',r:0,pi:0,fx:0},{n:'Higher inflation',ar:'تضخم أعلى',r:3,pi:6,fx:15},{n:'Faster disinflation',ar:'تراجع أسرع للتضخم',r:-2,pi:-4,fx:-5}];
DC.scens=function(){return DC.PRESETS.concat(DC.get('scens',[]));};
DC.scen=function(){return DC.get('scen',{p:1,r:3,pi:6,fx:15});};
DC.scenName=function(){var s=DC.scen(),l=DC.scens();return l[s.p]?l[s.p].n:'Custom';};
DC.calc=function(s){
 var P=DC.params(),L=[
 {id:'interest',name:'Interest payments',ar:'مدفوعات الفوائد',src:'interest',formula:'repricing share × domestic debt stock × Δ policy rate',k:P.repr*P.stock*s.r/100,ps:['Repricing share '+P.repr+', set by researcher','Debt stock '+DC.nf(P.stock,0)+' bn, sample value to confirm'],drv:s.r},
 {id:'food',name:'Food subsidies',ar:'دعم السلع التموينية',src:'food',formula:'food subsidy × pass-through × Δ inflation',k:DC.val('food')*P.food*s.pi/100,ps:['Pass-through '+P.food+', set by researcher']},
 {id:'petrol',name:'Petroleum subsidies',ar:'دعم المواد البترولية',src:'petrol',formula:'petroleum subsidy × FX pass-through × Δ exchange rate',k:DC.val('petrol')*P.fx*s.fx/100,ps:['FX pass-through '+P.fx+', set by researcher']},
 {id:'goods',name:'Purchases of goods and services',ar:'شراء السلع والخدمات',src:'goods',formula:'goods and services × Δ inflation',k:DC.val('goods')*s.pi/100,ps:[]},
 {id:'wages',name:'Compensation of employees',ar:'الأجور وتعويضات العاملين',src:'wages',formula:'wage bill × indexation share × Δ inflation',k:P.wage==null?null:DC.val('wages')*P.wage*s.pi/100,ps:[P.wage==null?'Indexation share not set: no official source':'Indexation share '+P.wage+', assumption without a source'],assume:P.wage!=null}
 ];
 var t=0;
 L.forEach(function(l){var f=byId[l.src];l.input=f.item+' '+DC.show(l.src)+', '+DC.DOCS[f.doc].s+' p. '+f.page;l.href=DC.docHref(f.doc,f.page);
  l.why='';if(!DC.usable(l.src)){l.k=null;l.why='Not estimated: the figure was excluded in review';}else if(l.k===null)l.why='Not estimated: no official indexation share';
  l.bn=l.k;l.pct=l.k===null?null:l.k/DC.val(l.src)*100;if(l.k!==null)t+=l.k;});
 return{lines:L,total:t,share:t/DC.BUDGET*100};
};
DC.sg=function(v,d){var x=Number(v.toFixed(d==null?1:d));return(x>0?'+':x<0?'−':'')+DC.nf(Math.abs(x),d);};
DC.bn=function(v){return v==null?'Not estimated':Math.abs(v)<0.05?'0.0':DC.sg(v);};

/* ---------- people, workspaces, briefs ---------- */
DC.ME={mona:{n:'Mona Adel',r:'Economic Analyst',i:'MA',home:'Main.dc.html',start:'A0SignIn.dc.html'},karim:{n:'Karim Saad',r:'Economic Researcher',i:'KS',home:'RHome.dc.html',start:'R0SignIn.dc.html'},hany:{n:'Dr. Hany',r:'Decision Maker',i:'DH',home:'Dm1Inbox.dc.html',start:'D0SignIn.dc.html'}};
DC.role=function(){return DC.get('role','mona');};
DC.Q='How could rising inflation affect government expenditure in Egypt?';
DC.stage=function(){var d=DC.get('decision',{}).infl;if(d)return{ok:'Approved',cond:'Approved with conditions',back:'Sent back'}[d.v];if(DC.get('signed'))return'Waiting approval';if(DC.get('sent'))return'In fact check';return'Draft';};
DC.workspaces=function(){var c=DC.count();return[
 {id:'014',k:'mine',name:DC.Q,docs:10,finds:c.total,stage:{Draft:'Analysis'}[DC.stage()]||DC.stage(),team:'Mona, Karim, Dr. Hany',owner:'Mona Adel',review:c.left,when:'2h ago',href:'Canvas.dc.html',brief:'infl'},
 {id:'011',k:'shared',name:'Subsidy bill exposure to energy prices',docs:11,finds:14,stage:'Research',team:'Youssef, Karim',owner:'Youssef Nabil',review:7,when:'Yesterday',brief:null,
  list:['fs26','fs25','mfr','imf'],items:[['Petroleum subsidies, FY 2025/26: 75.0 bn','fs26',37,'Accepted'],['Total subsidies, grants and social benefits: 742.0 bn','fs26',37,'Accepted'],['Fuel price indexation started before FY 2024/25','imf',41,'To review'],['Electricity subsidy is reported inside a wider line','fs26',37,'To review']],note:'Karim is still collecting monthly fuel price notices. Seven findings wait for a decision.'},
 {id:'009',k:'mine',name:'Debt servicing outlook under rate scenarios',docs:9,finds:21,stage:'Report review',team:'Mona, Dr. Hany',owner:'Mona Adel',review:0,when:'3 days ago',brief:'intr',
  list:['fs26','mpc','bul','imf'],items:[['Domestic interest payments, FY 2025/26: 2,040.0 bn','fs26',29,'Accepted'],['External interest payments, FY 2025/26: 260.0 bn','fs26',29,'Accepted'],['Policy rate kept at 20.00%','mpc',1,'Accepted']],note:'The brief is with Dr. Hany. All findings are decided.'},
 {id:'012',k:'shared',name:'Wage bill sensitivity to inflation',docs:6,finds:8,stage:'Sent back',team:'Youssef, Dr. Hany',owner:'Youssef Nabil',review:2,when:'28 Nov',brief:'wage',
  list:['fs26','fs22'],items:[['Compensation of employees, FY 2025/26: 679.1 bn','fs26',26,'Accepted'],['Compensation of employees, FY 2021/22: 361.0 bn','fs22',40,'Accepted'],['Wages follow inflation in full','fs26',26,'To review']],note:'Dr. Hany sent the brief back: the indexation share needs an official source.'},
 {id:'008',k:'mine',name:'Energy subsidy cost under the new fuel pricing',docs:7,finds:12,stage:'Approved',team:'Mona, Karim, Dr. Hany',owner:'Mona Adel',review:0,when:'3 Dec',brief:'energy',
  list:['fs26','fs22','imf'],items:[['Petroleum subsidies, FY 2025/26: 75.0 bn','fs26',37,'Accepted'],['Petroleum subsidies, FY 2021/22: 28.0 bn','fs22',44,'Accepted']],note:'Approved by Dr. Hany on 3 December. The approved version is locked.'}
 ].concat(DC.get('drafts',[]).map(function(d,i){return{id:'D'+(i+1),k:'mine',name:d.q,docs:0,finds:0,stage:'Scope',team:'Mona',owner:'Mona Adel',review:0,when:'Just now',brief:null,list:[],items:[],note:'Scope saved with '+d.dims.length+' dimensions, '+d.from+' to FY 2025/26. Sample documents exist only for the inflation question, so this workspace starts empty.',dims:d.dims};}))
 .map(function(w){if(!w.href)w.href='WsDetail.dc.html?w='+w.id;return w;});};
DC.briefs=function(){var P=DC.params(),pp=function(n){return DC.nf(P.repr*P.stock*n/100);},st=DC.stage(),D=DC.get('decision',{});
 var S=function(id,def){return D[id]?{ok:'Approved',cond:'Approved with conditions',back:'Sent back'}[D[id].v]:def;};
 return{
 infl:{id:'infl',title:'Fiscal impact of rising inflation on government expenditure',by:'Mona Adel',ws:'014',status:st,read:'4 min',checked:'5 of 5',due:'Due Thursday',cites:12,secs:6},
 intr:{id:'intr',title:'Interest cost sensitivity brief',by:'Mona Adel',ws:'009',status:S('intr','Waiting approval'),read:'3 min',checked:'4 of 4',due:'Due next week',cites:4,secs:3,
  pts:[['Each percentage point on the policy rate changes the interest bill by about EGP '+pp(1)+' bn within a year.','fs26',29],['The policy rate was kept at 20.00% at the latest meeting.','mpc',1],['About '+Math.round(P.repr*100)+'% of domestic debt reprices within a year, so the effect builds over several budgets.','fs26',41]],
  th:['Policy rate change','Interest bill, EGP bn'],tr:[['+1 pp','+'+pp(1)],['+2 pp','+'+pp(2)],['+3 pp','+'+pp(3)]],gap:'The domestic debt stock is a sample value until the researcher confirms it.',cm:[['Dr. Hany','What if rates fall faster than expected?'],['Dr. Hany','Please keep the table to three rows.']]},
 debt:{id:'debt',title:'Debt service outlook for the second half of the fiscal year',by:'Youssef Nabil',ws:'009',status:S('debt','In fact check'),read:'6 min',checked:'2 of 3',due:'Sent yesterday',cites:3,secs:3,
  pts:[['Interest payments are budgeted at EGP 2,300.0 bn, half of total expenditure.','fs26',29],['Domestic interest is EGP 2,040.0 bn of that; external interest is EGP 260.0 bn.','fs26',29],['The policy rate was kept at 20.00%, so new bills are priced close to current levels.','mpc',1]],
  th:['Line','EGP bn'],tr:[['Domestic interest','2,040.0'],['External interest','260.0'],['Total interest','2,300.0']],gap:'Monthly outturns for the second quarter are not published yet.',cm:[['Karim Saad','Checking the external interest line against the page.']]},
 energy:{id:'energy',title:'Energy subsidy cost under the new fuel pricing',by:'Mona Adel',ws:'008',status:S('energy','Approved'),read:'5 min',checked:'4 of 4',due:'Approved 3 Dec',cites:3,secs:3,
  pts:[['Petroleum subsidies are budgeted at EGP 75.0 bn, up from EGP 28.0 bn in FY 2021/22.','fs26',37],['A 10% weaker pound adds about EGP '+DC.nf(75*P.fx*0.1)+' bn.','fs26',37],['Fuel price indexation limits how far the cost can rise.','imf',41]],
  th:['Pound vs. dollar','Change, EGP bn'],tr:[['5% weaker','+'+DC.nf(75*P.fx*.05)],['10% weaker','+'+DC.nf(75*P.fx*.1)],['15% weaker','+'+DC.nf(75*P.fx*.15)]],gap:'International oil prices are held constant.',cm:[]},
 wage:{id:'wage',title:'Wage bill sensitivity to inflation',by:'Youssef Nabil',ws:'012',status:S('wage','Sent back'),read:'3 min',checked:'2 of 3',due:'Sent back 28 Nov',cites:2,secs:3,
  pts:[['The wage bill is budgeted at EGP 679.1 bn, up from EGP 361.0 bn in FY 2021/22.','fs26',26],['If a tenth of wages followed inflation, 6 points more inflation would add about EGP '+DC.nf(679.1*.1*.06)+' bn.','fs26',26]],
  th:['Share of wages linked to inflation','Change at +6 pp, EGP bn'],tr:[['10%','+'+DC.nf(679.1*.1*.06)],['25%','+'+DC.nf(679.1*.25*.06)],['50%','+'+DC.nf(679.1*.5*.06)]],gap:'No official document states how far wages follow inflation.',cm:[['Dr. Hany','Send this back with a sourced indexation share, or show it as a range.']]}
 };};
/* claims Karim checks, and what he flagged */
DC.CLAIMS=function(){var P=DC.params(),h=DC.calc(DC.PRESETS[1]);return[
 {t:'Interest payments are the largest spending line in the FY 2025/26 budget.',d:'fs26',p:14,v:'Largest line, economic table',q:'تمثل مدفوعات الفوائد أكبر بنود المصروفات في موازنة العام المالي',rtl:1},
 {t:'About '+Math.round(P.repr*100)+'% of domestic debt reprices within one year, so policy rate moves reach the interest bill quickly.',d:'fs26',p:41,v:'Repricing share '+P.repr,q:'يُعاد تسعير نحو ٣٥٪ من الدين المحلي خلال عام',rtl:1},
 {t:'Food subsidy costs rise with food prices because ration quantities are fixed.',d:'fs26',p:37,v:'Pass-through '+P.food,q:'تتأثر تكلفة الدعم بأسعار السلع الغذائية مع ثبات الكميات',rtl:1},
 {t:'The policy rate was kept at 20.00% at the latest MPC meeting.',d:'mpc',p:1,v:'Policy rate '+DC.show('rate'),q:'The overnight deposit rate was kept at 20.00%'},
 {t:'Wage costs are expected to follow inflation in full.',d:null,p:null,v:'No source found',q:'No passage in the documents supports full indexation of wages.'}];};
DC.flags=function(){var m=DC.get('marks');if(!m)return[4];return Object.keys(m).filter(function(k){return m[k]==='flag';}).map(Number);};
DC.comments=function(b){var base=b==='infl'?[['Karim Saad','Wages: the claim that pay follows inflation in full has no official source, so the wage line is not estimated.']]:DC.briefs()[b].cm;return base.concat(DC.get('cm',{})[b]||[]);};
DC.addComment=function(b,who,t){var c=Object.assign({},DC.get('cm',{}));c[b]=(c[b]||[]).concat([[who,t]]);DC.set('cm',c);};

/* ---------- the brief: one text, used by the draft, reader and exports ---------- */
DC.SECS=[['sum','Summary','الملخص'],['find','Key findings','أهم النتائج'],['imp','Fiscal impact by spending line','الأثر المالي حسب بند الإنفاق'],['cmp','Scenario comparison','مقارنة السيناريوهات'],['lim','Assumptions and limits','الافتراضات والحدود'],['src','Sources','المصادر']];
DC.briefOpts=function(){return Object.assign({lang:'en',len:'short',off:{},rw:false},DC.get('brief',{}));};
DC.brief=function(o){
 o=Object.assign(DC.briefOpts(),o||{});var ar=o.lang==='ar',s=DC.scen(),c=DC.calc(s),P=DC.params(),nm=DC.scens()[s.p]||{n:'Custom',ar:'سيناريو مخصص'};
 var est=c.lines.filter(function(l){return l.bn!==null;}).sort(function(a,b){return Math.abs(b.bn)-Math.abs(a.bn);}),top=est[0],sec=est[1];
 var C=function(id){var f=byId[id];return{l:DC.DOCS[f.doc].s+' p. '+f.page,h:DC.docHref(f.doc,f.page)};},SC={l:(ar?'سيناريو: ':'Scenario: ')+(ar?nm.ar||nm.n:nm.n),h:'Demo5WhatIf.dc.html'};
 var up=c.total>=0,abs=DC.nf(Math.abs(c.total)),out=[];
 var flat=Math.abs(c.total)<0.05;
 var A={
 sum:function(){
  if(flat||!top)return{p:[[ar?'السيناريو الأساسي لا يغيّر الإنفاق. اختر سيناريو آخر لعرض الأثر.':'The baseline scenario does not change expenditure. Choose another scenario to show an effect.',[SC]]]};
  var a=ar?'في سيناريو «'+(nm.ar||nm.n)+'» '+(up?'يرتفع':'ينخفض')+' الإنفاق الحكومي بنحو '+abs+' مليار جنيه، أي '+DC.nf(Math.abs(c.share))+'٪ من موازنة 2025/26.':o.rw?'Expenditure would '+(up?'rise':'fall')+' by about EGP '+abs+' bn in the '+nm.n+' scenario, or '+DC.nf(Math.abs(c.share))+'% of the FY 2025/26 budget.':'Under the '+nm.n+' scenario, government expenditure '+(up?'rises':'falls')+' by about EGP '+abs+' bn, or '+DC.nf(Math.abs(c.share))+'% of the FY 2025/26 budget.';
  var p=[[a,[SC]],[ar?'أكبر أثر يأتي من '+top.ar+' ('+DC.bn(top.bn)+' مليار جنيه).':o.rw?top.name+' account for most of the change (EGP '+DC.bn(top.bn)+' bn).':'Most of it comes from '+top.name.toLowerCase()+' (EGP '+DC.bn(top.bn)+' bn).',[C(top.src)]]];
  if(sec)p.push([ar?'يليه '+sec.ar+' ('+DC.bn(sec.bn)+' مليار جنيه).':sec.name+' '+(o.rw?'follow':'come second')+' (EGP '+DC.bn(sec.bn)+' bn).',[C(sec.src)]]);return{p:p};},
 find:function(){return{li:DC.FIND.filter(function(f){return DC.usable(f.id);}).slice(0,o.len==='long'?99:5).map(function(f){return[(ar?f.ar:f.item)+(ar?': ':', '+f.period+': ')+(f.kind==='bn'?(ar?DC.nf(DC.val(f.id))+' مليار جنيه':'EGP '+DC.show(f.id)):DC.show(f.id))+'.',[C(f.id)]];})};},
 imp:function(){return{th:ar?['البند','التغير (مليار جنيه)','النسبة من البند']:['Spending line','Change, EGP bn','Share of the line'],tr:c.lines.map(function(l){return[ar?l.ar:l.name,l.bn===null?(ar?'غير مقدّر':'Not estimated'):DC.bn(l.bn),l.bn===null?'–':DC.sg(l.pct)+'%'];}).concat([[ar?'الإجمالي':'Total',DC.bn(c.total),DC.sg(c.share)+(ar?'٪ من الموازنة':'% of budget')]]),p:o.len==='long'?[[ar?'كل نتيجة تظهر معادلتها ومدخلاتها في شاشة السيناريوهات.':'Each result shows its formula and inputs on the what-if screen.',[SC]]]:[]};},
 cmp:function(){var x=DC.PRESETS.map(DC.calc);return{p:[[ar?'السيناريو الأعلى تضخمًا يضيف '+DC.bn(x[1].total)+' مليار جنيه، والتراجع الأسرع للتضخم يغيّر الإنفاق بمقدار '+DC.bn(x[2].total)+' مليار جنيه مقارنة بالأساس.':'Against the baseline, higher inflation changes expenditure by EGP '+DC.bn(x[1].total)+' bn and faster disinflation by EGP '+DC.bn(x[2].total)+' bn.',[{l:ar?'مقارنة السيناريوهات':'Scenarios',h:'Scenarios.dc.html'}]]]};},
 lim:function(){var l=[[ar?'النتائج آثار أولية وليست توقعات.':'Results are first-order effects, not forecasts.',[]],
   [ar?(P.wage==null?'لم يُقدَّر أثر الأجور لعدم وجود مصدر رسمي لنسبة ربطها بالتضخم.':'أثر الأجور مبني على افتراض بلا مصدر رسمي ('+P.wage+').'):(P.wage==null?'Wages are not estimated: no official source says how far they follow inflation.':'The wage line rests on an assumed indexation share of '+P.wage+', without an official source.'),[C('wages')]],
   [ar?'تعريف دعم السلع التموينية يختلف بين 2021/22 و2025/26.':'Food subsidies are defined differently in 2021/22 and 2025/26.',[{l:DC.DOCS.fs22.s+' p. 44',h:DC.docHref('fs22',44)}]],
   [ar?'رصيد الدين المحلي قيمة توضيحية حتى يؤكدها الباحث.':'The domestic debt stock is a sample value until the researcher confirms it.',[]]];return{li:l};},
 src:function(){var u={};DC.FIND.forEach(function(f){if(DC.usable(f.id))(u[f.doc]=u[f.doc]||[]).push(f.page);});(u.fs22=u.fs22||[]).push(44);
   return{li:Object.keys(u).map(function(d){var pg=u[d].filter(function(x,i,a){return a.indexOf(x)===i;}).sort(function(a,b){return a-b;});return[(DC.DOCS[d].t.indexOf(DC.DOCS[d].pub)===0?'':DC.DOCS[d].pub+', ')+DC.DOCS[d].t+', '+(pg.length>1?'pp. ':'p. ')+pg.join(', '),[]];})};}
 };
 DC.SECS.forEach(function(x){if(o.off[x[0]])return;out.push(Object.assign({id:x[0],h:ar?x[2]:x[1]},A[x[0]]()));});
 return{title:ar?'الأثر المالي لارتفاع التضخم على الإنفاق الحكومي':DC.briefs().infl.title,ar:ar,secs:out,docs:(function(){var n={};DC.FIND.forEach(function(f){if(DC.usable(f.id))n[f.doc]=1;});n.fs22=1;return Object.keys(n).length;})()};
};
DC.staticBrief=function(id){var b=DC.briefs()[id];return{title:b.title,ar:false,secs:[
 {id:'sum',h:'Summary',li:b.pts.map(function(p){return[p[0],[{l:DC.DOCS[p[1]].s+' p. '+p[2],h:DC.docHref(p[1],p[2])}]];})},{id:'imp',h:'Numbers',th:b.th,tr:b.tr},{id:'lim',h:'Limits',p:[[b.gap,[]]]}]};};
DC.anyBrief=function(id,o){return id==='infl'?DC.brief(o):DC.staticBrief(id);};
DC.cite=function(c){return'<a class="dcx-cite" href="'+esc(c.h)+'">'+esc(c.l)+'</a>';};
DC.secHtml=function(s){var line=function(x){return esc(x[0])+(x[1]||[]).map(function(c){return' '+DC.cite(c);}).join('');};var h='';
 if(s.p)h+=s.p.length?'<p>'+s.p.map(line).join(' ')+'</p>':'';
 if(s.li)h+='<ul>'+s.li.map(function(x){return'<li>'+line(x)+'</li>';}).join('')+'</ul>';
 if(s.tr)h='<div class="dcx-scroll"><table class="dcx-t"><thead><tr>'+s.th.map(function(x){return'<th scope="col">'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+s.tr.map(function(r){return'<tr><th scope="row">'+esc(r[0])+'</th>'+r.slice(1).map(function(x){return'<td>'+esc(x)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>'+h;
 return h;};
/* ---------- toast, dialog, menu ---------- */
DC.toast=function(m){var t=document.getElementById('dcx-toast');if(!t){t=document.createElement('div');t.id='dcx-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t);}
 t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on');},3200);};
DC.dialog=function(o){ /* {title, html, actions:[{t,pri,go(dialog,form)}], wide} go returns false to stay open */
 var d=document.createElement('dialog');d.className='dcx-dlg'+(o.wide?' wide':'');d.setAttribute('aria-labelledby','dcx-h');
 d.innerHTML='<form method="dialog" novalidate><div class="dcx-top"><h2 id="dcx-h">'+esc(o.title)+'</h2><button type="button" class="dcx-x" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="dcx-body">'+(o.html||'')+'</div><p class="dcx-err" role="alert"></p><div class="dcx-acts"></div></form>';
 var f=d.querySelector('form'),acts=d.querySelector('.dcx-acts'),prev=document.activeElement;
 d.err=function(m){d.querySelector('.dcx-err').textContent=m;return false;};
 (o.actions||[{t:'Close'}]).forEach(function(a){var b=document.createElement(a.href?'a':'button');b.textContent=a.t;b.className='btn dcx-btn'+(a.pri?' pri':'')+(a.bad?' bad':'');if(a.href)b.href=a.href;else{b.type=a.pri?'submit':'button';b.addEventListener('click',function(e){e.preventDefault();if(!a.go||a.go(d,f)!==false)d.close();});}acts.appendChild(b);});
 d.querySelector('.dcx-x').onclick=function(){d.close();};
 d.addEventListener('click',function(e){if(e.target===d)d.close();});
 d.addEventListener('close',function(){d.remove();if(prev&&prev.focus)prev.focus();});
 document.body.appendChild(d);d.showModal();var i=d.querySelector('.dcx-body input,.dcx-body textarea,.dcx-body select');if(i)i.focus();if(o.ready)o.ready(d,f);return d;};
DC.menu=function(btn,items){var old=document.querySelector('.dcx-menu');if(old){old.remove();if(old._b===btn)return;}
 var m=document.createElement('div');m.className='dcx-menu';m.setAttribute('role','menu');m._b=btn;
 items.forEach(function(it){var b=document.createElement(it.href?'a':'button');b.setAttribute('role','menuitem'+(it.on!=null?'radio':''));if(it.on!=null)b.setAttribute('aria-checked',String(!!it.on));b.textContent=it.t;if(it.href)b.href=it.href;else b.type='button';b.addEventListener('click',function(){shut(true);it.go&&it.go();});m.appendChild(b);});
 document.body.appendChild(m);var r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w>8?r.right-w:r.left))+'px';m.style.top=(r.bottom+h+8>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px';
 btn.setAttribute('aria-expanded','true');var L=[].slice.call(m.children);L[0].focus();
 function shut(back){m.remove();btn.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',out,true);removeEventListener('scroll',sc,true);if(back)btn.focus();}
 function out(e){if(!m.contains(e.target)&&!btn.contains(e.target))shut();}function sc(){shut();}
 document.addEventListener('pointerdown',out,true);addEventListener('scroll',sc,true);
 m.addEventListener('keydown',function(e){var i=L.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();L[(i+1)%L.length].focus();}else if(e.key==='ArrowUp'){e.preventDefault();L[(i-1+L.length)%L.length].focus();}else if(e.key==='Escape'){e.stopPropagation();shut(true);}else if(e.key==='Tab')shut();});};
var field=DC.field=function(l,n,v,t,ex){return'<label class="dcx-f">'+esc(l)+(t==='area'?'<textarea name="'+n+'" rows="3" '+(ex||'')+'>'+esc(v||'')+'</textarea>':'<input name="'+n+'" type="'+(t||'text')+'" value="'+esc(v||'')+'" '+(ex||'')+'>')+'</label>';};
DC.ask=function(o){DC.dialog({title:o.title,html:(o.text?'<p>'+esc(o.text)+'</p>':'')+field(o.label,'v',o.value,o.area?'area':'text'),actions:[{t:'Cancel'},{t:o.ok||'Save',pri:1,go:function(d,f){var v=f.elements.v.value.trim();if(!v)return d.err(o.need||'Write something first.');o.go(v);}}]});};
DC.message=function(to,b,about){DC.ask({title:'Ask '+to,label:'Your question',area:1,ok:'Send',need:'Write your question first.',go:function(v){DC.addComment(b||'infl',DC.ME[DC.role()].n,(about?about+': ':'')+v);DC.set('sentmsg',true);DC.toast('Sent to '+to+'. It is saved in the brief comments.');}});};

/* ---------- real files: CSV, DOCX, PDF ---------- */
DC.save=function(name,data,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);};
DC.csv=function(name,rows){DC.save(name,'\ufeff'+rows.concat([['Illustrative data, not official figures']]).map(function(r){return r.map(function(c){c=String(c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(',');}).join('\r\n'),'text/csv;charset=utf-8');DC.toast(name+' downloaded');};
function crc(b){var c,t=crc.t;if(!t){t=crc.t=[];for(var n=0;n<256;n++){c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}}c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function zip(files){var E=new TextEncoder(),out=[],cd=[],off=0;function rec(a){var u=new Uint8Array(a.reduce(function(s,x){return s+x[1];},0)),v=new DataView(u.buffer),p=0;a.forEach(function(x){if(x[1]===2)v.setUint16(p,x[0],true);else v.setUint32(p,x[0],true);p+=x[1];});return u;}
 files.forEach(function(f){var n=E.encode(f[0]),d=E.encode(f[1]),c=crc(d),h=rec([[0x04034b50,4],[20,2],[2048,2],[0,2],[0,2],[0x5b8f,2],[c,4],[d.length,4],[d.length,4],[n.length,2],[0,2]]);out.push(h,n,d);cd.push(rec([[0x02014b50,4],[20,2],[20,2],[2048,2],[0,2],[0,2],[0x5b8f,2],[c,4],[d.length,4],[d.length,4],[n.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[off,4]]),n);off+=h.length+n.length+d.length;});
 var L=cd.reduce(function(s,x){return s+x.length;},0);return new Blob(out.concat(cd,[rec([[0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[L,4],[off,4],[0,2]])]));}
function notes(id){return DC.comments(id).map(function(c){return[c[0]+': '+c[1],[]];});}
DC.exportBrief=function(id,fmt,o){o=o||{};var b=DC.anyBrief(id,{off:o.off||DC.briefOpts().off});
 if(o.comments)b.secs.push({id:'cm',h:'Reviewer comments',li:notes(id)});
 var base=(o.name||(id==='infl'?'Inflation and expenditure brief v3':b.title)).replace(/\.(docx|pdf)$/i,'').replace(/[\\/:*?"<>|]/g,' ').trim()||'Brief';
 if(fmt==='pdf'&&b.ar){printBrief(b);return'print';}
 DC.save(base+'.'+fmt,fmt==='pdf'?pdf(b):docx(b),fmt==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document');DC.toast(base+'.'+fmt+' downloaded');return base+'.'+fmt;};
var txt=function(x){return x[0]+(x[1]||[]).map(function(c){return' ['+c.l+']';}).join('');};
function docx(b){var r=b.ar,X=function(s){return esc(s).replace(/&#39;/g,'&apos;');};
 function P(t,st,pre){return'<w:p><w:pPr>'+(st?'<w:pStyle w:val="'+st+'"/>':'')+(r?'<w:bidi/>':'')+'</w:pPr><w:r><w:rPr>'+(r?'<w:rtl/>':'')+'</w:rPr><w:t xml:space="preserve">'+(pre||'')+X(t)+'</w:t></w:r></w:p>';}
 var h=P(b.title,'Title')+P(r?'بيانات توضيحية وليست أرقامًا رسمية':'Illustrative data, not official figures');
 b.secs.forEach(function(s){h+=P(s.h,'Heading1');
  if(s.tr){var W=Math.floor(9000/s.th.length);h+='<w:tbl><w:tblPr>'+(r?'<w:bidiVisual/>':'')+'<w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(function(k){return'<w:'+k+' w:val="single" w:sz="4" w:space="0" w:color="C9D6C8"/>';}).join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+s.th.map(function(){return'<w:gridCol w:w="'+W+'"/>';}).join('')+'</w:tblGrid>'+[s.th].concat(s.tr).map(function(row){return'<w:tr>'+row.map(function(c){return'<w:tc><w:tcPr><w:tcW w:w="'+W+'" w:type="dxa"/></w:tcPr>'+P(c)+'</w:tc>';}).join('')+'</w:tr>';}).join('')+'</w:tbl>'+P('');}
  (s.p||[]).forEach(function(x){h+=P(txt(x));});(s.li||[]).forEach(function(x){h+=P(txt(x),'',s.id==='src'?'':'• ');});});
 var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 var st=function(id,n,sz,sp){return'<w:style w:type="paragraph" w:styleId="'+id+'"><w:name w:val="'+n+'"/><w:pPr><w:keepNext/><w:spacing w:before="'+sp+'" w:after="100"/></w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="1F3D2B"/><w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr></w:style>';};
 return zip([['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
 ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
 ['word/_rels/document.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
 ['word/styles.xml',H+'<w:styles '+NS+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+st('Title','Title',36,0)+st('Heading1','heading 1',26,280)+'</w:styles>'],
 ['word/document.xml',H+'<w:document '+NS+'><w:body>'+h+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>']]);}
function pdf(b){var cx=document.createElement('canvas').getContext('2d'),pages=[],cur='',y=780,L=56,W=483;
 var cl=function(s){return s.replace(/−/g,'-').replace(/–/g,'-').replace(/Δ/g,'change in ').replace(/×/g,'x').replace(/•/g,'\x95').replace(/[^\x20-\x7e\x95]/g,' ');};
 function flush(){pages.push(cur);cur='';y=780;}
 function put(s,x,sz,bold,col){cur+='BT /'+(bold?'F2':'F1')+' '+sz+' Tf '+(col||'0.09 0.15 0.11')+' rg '+x+' '+y.toFixed(1)+' Td ('+cl(s).replace(/[\\()]/g,'\\$&')+') Tj ET\n';}
 function wrap(s,sz,bold,w){cx.font=(bold?'bold ':'')+sz+'px Arial, Helvetica, sans-serif';var o=[],l='';cl(s).split(' ').forEach(function(x){if(l&&cx.measureText(l+' '+x).width>w){o.push(l);l=x;}else l=l?l+' '+x:x;});o.push(l);return o;}
 function para(s,sz,bold,ind,gap,col){wrap(s,sz,bold,(W-(ind||0))*.97).forEach(function(l){if(y<64)flush();put(l,L+(ind||0),sz,bold,col);y-=sz*1.45;});y-=gap||0;}
 para(b.title,18,1,0,2,'0.12 0.24 0.17');para('Illustrative data, not official figures',9,0,0,8,'0.45 0.25 0.05');
 b.secs.forEach(function(s){if(y<130)flush();y-=8;para(s.h,13,1,0,3,'0.12 0.24 0.17');
  if(s.tr){var w=W/s.th.length;[s.th].concat(s.tr).forEach(function(r,i){if(y<64)flush();r.forEach(function(c,j){put(String(c),L+j*w,10,i===0||i===s.tr.length&&/Total/.test(r[0]));});y-=6;cur+='0.85 0.89 0.85 RG 0.7 w '+L+' '+y.toFixed(1)+' m '+(L+W)+' '+y.toFixed(1)+' l S\n';y-=13;});y-=4;}
  (s.p||[]).forEach(function(x){para(txt(x),10.5,0,0,4);});(s.li||[]).forEach(function(x){para('• '+txt(x),10.5,0,s.id==='src'?0:8,3);});});flush();
 var o=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids ['+pages.map(function(_,i){return(5+i*2)+' 0 R';}).join(' ')+'] /Count '+pages.length+' >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 pages.forEach(function(p,i){p+='BT /F1 9 Tf 0.4 0.45 0.4 rg 56 34 Td (Decision Compass  |  Page '+(i+1)+' of '+pages.length+') Tj ET\n';o.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(6+i*2)+' 0 R >>','<< /Length '+p.length+' >>\nstream\n'+p+'endstream');});
 var s='%PDF-1.4\n',x=[];o.forEach(function(d,i){x.push(s.length);s+=(i+1)+' 0 obj\n'+d+'\nendobj\n';});var q=s.length;s+='xref\n0 '+(o.length+1)+'\n0000000000 65535 f \n'+x.map(function(n){return('0000000000'+n).slice(-10)+' 00000 n \n';}).join('')+'trailer\n<< /Size '+(o.length+1)+' /Root 1 0 R >>\nstartxref\n'+q+'\n%%EOF';
 var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u;}
function printBrief(b){var f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);var d=f.contentDocument;d.open();
 d.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(b.title)+'</title><style>body{font:13px/1.8 "IBM Plex Sans Arabic",Tahoma,sans-serif;margin:32px;color:#17251C}h1{font-size:22px}h2{font-size:16px;margin:22px 0 6px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccd6cb;padding:6px;text-align:right}a{color:#46524A;font-size:11px;text-decoration:none}</style></head><body><h1>'+esc(b.title)+'</h1><p>بيانات توضيحية وليست أرقامًا رسمية</p>'+b.secs.map(function(s){return'<h2>'+esc(s.h)+'</h2>'+DC.secHtml(s);}).join('')+'</body></html>');d.close();
 setTimeout(function(){f.contentWindow.focus();f.contentWindow.print();setTimeout(function(){f.remove();},1500);},350);DC.toast('Choose “Save as PDF” in the print window');}

/* ---------- search (Ctrl/⌘ K) ---------- */
DC.palette=function(q){if(document.querySelector('.dcx-pal'))return;
 var items=[['Page','Home',DC.ME[DC.role()].home],['Page','New workspace','Demo1Ask.dc.html'],['Page','What-if scenarios','Demo5WhatIf.dc.html'],['Page','Evidence map','EvidenceMap.html'],['Page','Reports','Reports.dc.html'],['Page','Saved items','Saved.dc.html'],['Page','Settings','Settings.dc.html']];
 DC.workspaces().forEach(function(w){items.push(['Workspace',w.name,w.href]);});var B=DC.briefs();Object.keys(B).forEach(function(k){items.push(['Report',B[k].title,'ReportView.dc.html?b='+k]);});
 DC.FIND.forEach(function(f){items.push(['Finding',f.item+' · '+DC.show(f.id),DC.docHref(f.doc,f.page)]);});Object.keys(DC.DOCS).forEach(function(k){items.push(['Document',DC.DOCS[k].t,DC.docHref(k,1)]);});
 var d=DC.dialog({title:'Search',html:'<input class="dcx-q" type="search" aria-label="Search reports, findings or documents" placeholder="Search reports, findings or documents" value="'+esc(q||'')+'"><ul class="dcx-res"></ul>',actions:[]});d.classList.add('dcx-pal');
 var i=d.querySelector('.dcx-q'),u=d.querySelector('.dcx-res');
 function draw(){var v=i.value.trim().toLowerCase(),r=items.filter(function(x){return!v||(x[1]+' '+x[0]).toLowerCase().indexOf(v)>=0;});u.innerHTML=r.length?r.slice(0,v?30:9).map(function(x){return'<li><a href="'+esc(x[2])+'"><span>'+esc(x[1])+'</span><small>'+x[0]+'</small></a></li>';}).join(''):'<li class="dcx-none">Nothing matches “'+esc(i.value)+'”. Try a shorter word, such as “subsid”.</li>';}
 i.oninput=draw;draw();i.setSelectionRange(i.value.length,i.value.length);
 d.addEventListener('keydown',function(e){var L=[].slice.call(u.querySelectorAll('a')),k=L.indexOf(document.activeElement);if(e.key==='ArrowDown'&&L.length){e.preventDefault();L[Math.min(k+1,L.length-1)].focus();}if(e.key==='ArrowUp'&&L.length){e.preventDefault();k<=0?i.focus():L[k-1].focus();}if(e.key==='Enter'&&document.activeElement===i&&L[0]){e.preventDefault();location.href=L[0].href;}});};
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();DC.palette();}});

/* ---------- shared actions: <button data-act="name" data-x="..."> ---------- */
var ACT=DC.ACT={
 toast:function(b){DC.toast(b.dataset.x);},
 search:function(){DC.palette();},
 notme:function(){DC.dialog({title:'Choose an account',html:'<ul class="dcx-res">'+['mona','karim','hany'].map(function(k){var m=DC.ME[k];return'<li><a href="'+m.start+'"><span>'+m.n+'</span><small>'+m.r+'</small></a></li>';}).join('')+'</ul>',actions:[{t:'Cancel'}]});},
 forgot:function(){DC.dialog({title:'Reset your password',html:'<p>Ministry accounts are managed centrally. In the real system this sends a reset link to your work email.</p><p>In this prototype no password is needed: choose <strong>Sign in</strong> to continue.</p>',actions:[{t:'Got it',pri:1}]});},
 it:function(){DC.dialog({title:'Contact IT support',html:'<p>In the real system this opens a ticket with the Ministry service desk, with your account and browser details attached.</p><p>This prototype has no live support line.</p>',actions:[{t:'Close',pri:1}]});},
 askmona:function(){DC.message('Mona Adel','infl','Scope');},askanalyst:function(){DC.message('Mona Adel','infl');},
 dl:function(b){DC.exportBrief(b.dataset.x,b.dataset.f||'pdf');},
 print:function(){print();},
 share:function(){var u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){DC.toast('Link copied');},function(){DC.dialog({title:'Copy this link',html:field('Link','v',u,'text','readonly')});});}
};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(b&&ACT[b.dataset.act]){e.preventDefault();ACT[b.dataset.act](b,e);}
 var r=e.target.closest&&e.target.closest('.jb-rs');if(r)DC.reset();});

/* ---------- Arabic on the sign-in screens ---------- */
var AR={'Sign in':'تسجيل الدخول','Not you?':'مش أنت؟','Continue with Government SSO':'المتابعة بالدخول الحكومي الموحد','or use your ministry account':'أو استخدم حساب الوزارة','Work email':'البريد الوظيفي','Password':'كلمة المرور','Keep me signed in on this device':'تذكرني على هذا الجهاز','Forgot password?':'نسيت كلمة المرور؟','Contact IT support':'تواصل مع الدعم الفني','Turn a fiscal question into a cited brief in minutes.':'حوّل السؤال المالي إلى موجز موثق بالمصادر في دقائق.',"Economic intelligence and fiscal decision support, built on the Ministry's own documents and official data.":'تحليل اقتصادي ودعم للقرار المالي، مبني على وثائق الوزارة والبيانات الرسمية.','Restricted government system. Activity is logged for audit.':'نظام حكومي مقيّد. يتم تسجيل النشاط للمراجعة.','Ministry of Finance · Arab Republic of Egypt':'وزارة المالية · جمهورية مصر العربية','As Economic Analyst, you will':'كمحلل اقتصادي، يمكنك','As Economic Researcher, you will':'كباحث اقتصادي، يمكنك','As Decision Maker, you will':'كصاحب قرار، يمكنك','Ask a fiscal question in Arabic or English':'طرح سؤال مالي بالعربية أو الإنجليزية','Review AI findings, each linked to a document page':'مراجعة النتائج، وكل نتيجة مرتبطة بصفحة في الوثيقة','Build what-if scenarios and a cited brief':'بناء سيناريوهات وموجز موثق','Your role is set by your ministry account. You see only the workspaces and briefs shared with you. Trouble signing in?':'يتحدد دورك من حساب الوزارة، وترى فقط ما تمت مشاركته معك. مشكلة في الدخول؟'};
ACT.lang=function(b){var on=b.textContent.trim()==='English',root=document.querySelector('section[aria-label="About Decision Compass"]').parentElement;
 var w=document.createTreeWalker(root,4),n;while(n=w.nextNode()){if(b.contains(n))continue;var t=n.nodeValue.trim().replace(/\s+/g,' ');if(on){if(n._en){n.nodeValue=n._en;}}else if(AR[t]){n._en=n.nodeValue;n.nodeValue=' '+AR[t]+' ';}}
 [].forEach.call(root.children,function(c){if(!c.classList.contains('jb'))c.dir=on?'ltr':'rtl';});b.textContent=on?'العربية':'English';b.lang=on?'ar':'en';};
var SIDE={"mona": "<a class=\"dcs-brand\" href=\"Main.dc.html\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 200 200\" aria-hidden=\"true\"><circle cx=\"100\" cy=\"100\" r=\"86\" fill=\"none\" stroke=\"#2F6B45\" stroke-width=\"12\"><\/circle><g transform=\"rotate(45 100 100)\"><polygon points=\"100,22 76,100 100,100\" fill=\"#7CC36E\"><\/polygon><polygon points=\"100,22 124,100 100,100\" fill=\"#2F6B45\"><\/polygon><polygon points=\"76,100 100,166 100,100\" fill=\"#6FAF7E\"><\/polygon><polygon points=\"124,100 100,166 100,100\" fill=\"#16281D\"><\/polygon><\/g><circle cx=\"100\" cy=\"100\" r=\"13\" fill=\"#FFFFFF\" stroke=\"#16281D\" stroke-width=\"8\"><\/circle><\/svg><span>Decision Compass<\/span><\/a><nav class=\"dcs-navs\"><a class=\"dcs-nav\" href=\"Main.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><rect x=\"4\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"><\/rect><rect x=\"13.5\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"><\/rect><rect x=\"4\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"><\/rect><rect x=\"13.5\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.5\"><\/rect><\/svg>Home<\/a><a class=\"dcs-nav\" href=\"Evidence.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"6.5\"><\/circle><path d=\"M20 20l-4.2-4.2\"><\/path><\/svg>Explore<\/a><a class=\"dcs-nav\" href=\"Workspaces.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M12 3l8 4.5v9L12 21l-8-4.5v-9z\"><\/path><path d=\"M4 7.5l8 4.5 8-4.5M12 12v9\"><\/path><\/svg>Workspaces<\/a><a class=\"dcs-nav\" href=\"Reports.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M7 3h7l5 5v13H7z\"><\/path><path d=\"M14 3v5h5M10 13h6M10 17h4\"><\/path><\/svg>Reports<\/a><a class=\"dcs-nav\" href=\"Saved.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M7 3h10v18l-5-3.5L7 21z\"><\/path><\/svg>Saved items<\/a><a class=\"dcs-nav\" href=\"Settings.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"><\/circle><path d=\"M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8\"><\/path><\/svg>Settings &amp; Collaboration<\/a><\/nav><div class=\"dcs-user\"><span class=\"dcs-av\" aria-hidden=\"true\">MA<\/span><div class=\"dcs-name\">Mona Adel<\/div><div class=\"dcs-role\">Economic Analyst<\/div><div class=\"dcs-swh\">Switch account<\/div><a class=\"dcs-sw\" href=\"R0SignIn.dc.html\">Karim Saad · Researcher<\/a><a class=\"dcs-sw\" href=\"D0SignIn.dc.html\">Dr. Hany · Decision Maker<\/a><\/div>", "karim": "<a class=\"dcs-brand\" href=\"Res1Scope.dc.html\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 200 200\" aria-hidden=\"true\"><circle cx=\"100\" cy=\"100\" r=\"86\" fill=\"none\" stroke=\"#2F6B45\" stroke-width=\"12\"><\/circle><g transform=\"rotate(45 100 100)\"><polygon points=\"100,22 76,100 100,100\" fill=\"#7CC36E\"><\/polygon><polygon points=\"100,22 124,100 100,100\" fill=\"#2F6B45\"><\/polygon><polygon points=\"76,100 100,166 100,100\" fill=\"#6FAF7E\"><\/polygon><polygon points=\"124,100 100,166 100,100\" fill=\"#16281D\"><\/polygon><\/g><circle cx=\"100\" cy=\"100\" r=\"13\" fill=\"#FFFFFF\" stroke=\"#16281D\" stroke-width=\"8\"><\/circle><\/svg><span>Decision Compass<\/span><\/a><nav class=\"dcs-navs\"><a class=\"dcs-nav\" href=\"RHome.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h10M4 18h6\"><\/path><\/svg>Scope requests<\/a><a class=\"dcs-nav\" href=\"Res2Corpus.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M6 4h9l3 3v13H6z\"><\/path><path d=\"M9 10h6M9 14h6\"><\/path><\/svg>Document corpus<\/a><a class=\"dcs-nav\" href=\"Res3Params.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M4 7h10M18 7h2M4 17h4M12 17h8\"><\/path><circle cx=\"16\" cy=\"7\" r=\"2\"><\/circle><circle cx=\"10\" cy=\"17\" r=\"2\"><\/circle><\/svg>Scenario parameters<\/a><a class=\"dcs-nav\" href=\"Res4FactCheck.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M9 11l3 3 8-8\"><\/path><path d=\"M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9\"><\/path><\/svg>Fact-check<\/a><a class=\"dcs-nav\" href=\"Evidence.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M5 4h4v16H5zM11 4h4v16h-4z\"><\/path><path d=\"M17 5l3 .8-3.8 14.5-3-.8\"><\/path><\/svg>Evidence library<\/a><a class=\"dcs-nav\" href=\"Settings.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"><\/circle><path d=\"M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8\"><\/path><\/svg>Settings &amp; Collaboration<\/a><\/nav><div class=\"dcs-user\"><span class=\"dcs-av\" aria-hidden=\"true\">KS<\/span><div class=\"dcs-name\">Karim Saad<\/div><div class=\"dcs-role\">Economic Researcher<\/div><div class=\"dcs-swh\">Switch account<\/div><a class=\"dcs-sw\" href=\"A0SignIn.dc.html\">Mona Adel · Analyst<\/a><a class=\"dcs-sw\" href=\"D0SignIn.dc.html\">Dr. Hany · Decision Maker<\/a><\/div>", "hany": "<a class=\"dcs-brand\" href=\"Dm1Inbox.dc.html\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 200 200\" aria-hidden=\"true\"><circle cx=\"100\" cy=\"100\" r=\"86\" fill=\"none\" stroke=\"#2F6B45\" stroke-width=\"12\"><\/circle><g transform=\"rotate(45 100 100)\"><polygon points=\"100,22 76,100 100,100\" fill=\"#7CC36E\"><\/polygon><polygon points=\"100,22 124,100 100,100\" fill=\"#2F6B45\"><\/polygon><polygon points=\"76,100 100,166 100,100\" fill=\"#6FAF7E\"><\/polygon><polygon points=\"124,100 100,166 100,100\" fill=\"#16281D\"><\/polygon><\/g><circle cx=\"100\" cy=\"100\" r=\"13\" fill=\"#FFFFFF\" stroke=\"#16281D\" stroke-width=\"8\"><\/circle><\/svg><span>Decision Compass<\/span><\/a><nav class=\"dcs-navs\"><a class=\"dcs-nav\" href=\"Dm1Inbox.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M4 13l2.5-8h11L20 13v6H4z\"><\/path><path d=\"M4 13h5l1 2h4l1-2h5\"><\/path><\/svg>Inbox<\/a><a class=\"dc-cta dcs-nav\" href=\"Reports.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M7 3h7l5 5v13H7z\"><\/path><path d=\"M14 3v5h5M10 13h6M10 17h4\"><\/path><\/svg>All reports<\/a><a class=\"dcs-nav\" href=\"Demo7Decide.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M4 18l5-5 4 3 7-8\"><\/path><path d=\"M15 8h5v5\"><\/path><\/svg>Decision insights<\/a><a class=\"dcs-nav\" href=\"Settings.dc.html\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"><\/circle><path d=\"M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8\"><\/path><\/svg>Settings &amp; Collaboration<\/a><\/nav><div class=\"dcs-user\"><span class=\"dcs-av\" aria-hidden=\"true\">DH<\/span><div class=\"dcs-name\">Dr. Hany<\/div><div class=\"dcs-role\">Decision Maker<\/div><div class=\"dcs-swh\">Switch account<\/div><a class=\"dcs-sw\" href=\"A0SignIn.dc.html\">Mona Adel · Analyst<\/a><a class=\"dcs-sw\" href=\"R0SignIn.dc.html\">Karim Saad · Researcher<\/a><\/div>"};
/* ---------- views drawn into <div data-view="name"> ---------- */
var V=DC.V={};
var tag=function(s){var ok=/^(Approved|Accepted|Analysis|Matches)/.test(s)&&!/conditions/.test(s),w=/Sent back|review|Review|Missing|Conflict|conditions|Waiting|flag/i.test(s);return'<span class="dcx-tag '+(ok?'ok':w?'warn':'')+'">'+esc(s)+'</span>';};
function cmBox(b,root){var L=DC.comments(b);return'<section class="card dcx-pad"><h2>Comments ('+L.length+')</h2>'+L.map(function(c){return'<div class="dcx-cm"><strong>'+esc(c[0])+'</strong><span>'+esc(c[1])+'</span></div>';}).join('')+(L.length?'':'<p class="dcx-mut">No comments yet.</p>')+'<form data-cm="'+b+'"><label class="dcx-f"><span>New comment<span class="dcx-on"></span></span><textarea name="t" rows="3" placeholder="'+(DC.role()==='hany'?'Ask the analyst a question':'Reply or leave a note')+'"></textarea></label><p class="dcx-err" role="alert"></p><button class="btn" type="submit">Add comment</button></form></section>';}
function wireCm(root,redraw){var f=root.querySelector('[data-cm]');if(!f)return;f.onsubmit=function(e){e.preventDefault();var v=f.elements.t.value.trim();if(!v){f.querySelector('.dcx-err').textContent='Write a comment first.';f.elements.t.focus();return;}DC.addComment(f.dataset.cm,DC.ME[DC.role()].n,(f._on?'On '+f._on+': ':'')+v);redraw();DC.toast('Comment added');};
 root.querySelectorAll('[data-on]').forEach(function(b){b.onclick=function(){f._on=b.dataset.on;f.querySelector('.dcx-on').textContent=' on '+b.dataset.on;f.elements.t.focus();f.scrollIntoView({block:'center',behavior:'smooth'});};});}
function doc(b,extra){return'<article class="card dcx-doc"'+(b.ar?' dir="rtl" lang="ar"':'')+'>'+b.secs.map(function(s){return'<section id="s-'+s.id+'"><div class="dcx-row"><h2>'+esc(s.h)+'</h2>'+(extra?extra(s):'')+'</div>'+DC.secHtml(s)+'</section>';}).join('')+'</article>';}

/* 6 · Brief */
V.brief=function(r){var o=DC.briefOpts(),total=DC.SECS.filter(function(s){return!o.off[s[0]];}).length,st=DC.get('briefDone')?99:0,tm;
 function draw(){o=DC.briefOpts();var b=DC.brief(),n=b.secs.length,c=DC.count(),done=st>=n;
  var show={title:b.title,ar:b.ar,secs:b.secs.slice(0,done?n:st)};
  r.innerHTML='<div class="dcx-split"><aside class="card dcx-pad dcx-set"><h1>Write the brief</h1><p class="dcx-mut">Built from '+c.used+' reviewed findings and the '+esc(DC.scenName())+' scenario. Sentences without a source are left out.</p>'+
  '<fieldset><legend>Sections</legend>'+DC.SECS.map(function(s){return'<label class="dcx-ck"><input type="checkbox" data-sec="'+s[0]+'"'+(o.off[s[0]]?'':' checked')+'>'+s[1]+'</label>';}).join('')+'</fieldset>'+
  '<label class="dcx-f">Length<select data-o="len"><option value="short"'+(o.len==='short'?' selected':'')+'>Short, 1 page</option><option value="long"'+(o.len==='long'?' selected':'')+'>Standard, every finding</option></select></label>'+
  '<label class="dcx-f">Language<select data-o="lang"><option value="en"'+(o.lang==='en'?' selected':'')+'>English</option><option value="ar"'+(o.lang==='ar'?' selected':'')+'>العربية</option></select></label>'+
  '<button class="btn" data-again>'+(done?'Write again':'Skip the animation')+'</button></aside>'+
  '<div class="dcx-col"><div class="dcx-row"><span class="dcx-mut" role="status">'+(done?n+' of '+n+' sections written. Every figure has a source.':'Writing section '+(st+1)+' of '+n)+'</span><span class="dcx-acts2"><a class="btn" href="Report.dc.html">Edit the text</a><a class="btn pri" href="Demo7Decide.dc.html">Preview as the decision maker</a></span></div>'+
  '<h2 class="dcx-h"'+(b.ar?' dir="rtl" lang="ar"':'')+'>'+esc(b.title)+'</h2>'+(n?doc(show,function(s){return s.id==='sum'?'<button class="btn" data-rw>'+(o.rw?'Restore previous':'Rewrite this section only')+'</button>':'';}):'<p class="card dcx-pad">Choose at least one section.</p>')+
  (done?'':'<div class="card dcx-pad" aria-hidden="true"><span class="dcx-sk" style="width:40%"></span><span class="dcx-sk"></span><span class="dcx-sk" style="width:80%"></span></div>')+
  '<p class="dcx-note">1 sentence was left out because it had no source: a claim that wages follow inflation in full.</p></div></div>';
  r.querySelectorAll('[data-sec]').forEach(function(i){i.onchange=function(){var x=Object.assign({},o.off);if(i.checked)delete x[i.dataset.sec];else x[i.dataset.sec]=1;DC.patch('brief',{off:x});keep('[data-sec="'+i.dataset.sec+'"]');};});
  r.querySelectorAll('[data-o]').forEach(function(i){i.onchange=function(){var x={};x[i.dataset.o]=i.value;DC.patch('brief',x);keep('[data-o="'+i.dataset.o+'"]');};});
  r.querySelector('[data-again]').onclick=function(){if(done){st=0;DC.set('briefDone',false);run();}else{st=99;fin();}draw();};
  var w=r.querySelector('[data-rw]');if(w)w.onclick=function(){DC.patch('brief',{rw:!o.rw});draw();DC.toast(o.rw?'Summary rewritten. The other sections were not changed.':'Previous summary restored');};}
 function keep(s){st=99;fin();draw();var e=r.querySelector(s);if(e)e.focus();}
 function fin(){clearInterval(tm);DC.set('briefDone',true);}
 function run(){clearInterval(tm);if(matchMedia('(prefers-reduced-motion: reduce)').matches){st=99;fin();return;}tm=setInterval(function(){st++;if(st>=DC.brief().secs.length){st=99;fin();}draw();},900);}
 if(!st)run();draw();};

/* Report editor */
V.report=function(r){var sel=null;
 function model(){var b=DC.brief(),E=DC.get('edits',{}),x=DC.get('extra',[]),all=b.secs.map(function(s){return{id:s.id,h:s.h,html:E[s.id]||DC.secHtml(s),ed:!!E[s.id]};}).concat(x.map(function(s){return{id:s.id,h:s.h,html:E[s.id]||'<p>Click to write this section.</p>',own:1,ed:!!E[s.id]};}));
  var ord=DC.get('order',[]);all.sort(function(a,c){var i=ord.indexOf(a.id),j=ord.indexOf(c.id);return(i<0?99:i)-(j<0?99:j);});return{t:b.title,ar:b.ar,s:all};}
 function move(id,to){var L=model().s.map(function(x){return x.id;}),i=L.indexOf(id);L.splice(i,1);L.splice(Math.max(0,to),0,id);DC.set('order',L);draw();}
 function draw(){var m=model(),B=DC.briefs().infl,vs=DC.get('versions',[{n:'v1',d:'AI draft, 2 days ago'},{n:'v2',d:'Scenario section added, yesterday'}]);
  r.innerHTML='<div class="dcx-row dcx-bar"><nav aria-label="Breadcrumb"><a href="Canvas.dc.html">Inflation &amp; government expenditure</a> / Report</nav><span class="dcx-acts2">'+tag(B.status)+'<button class="btn" data-act="share">Share</button><a class="btn" href="Demo8Export.dc.html">Export</a>'+(/Draft|back|conditions/.test(B.status)?'<a class="btn pri" href="AEnd.dc.html">Send to Karim for fact-check</a>':'')+'</span></div>'+
  '<div class="dcx-3"><nav class="card dcx-pad" aria-label="Report sections"><h2>Sections</h2><ol class="dcx-out">'+m.s.map(function(s,i){return'<li draggable="true" data-id="'+s.id+'"'+(sel===s.id?' class="on"':'')+'><button data-go>'+esc(s.h)+'</button><button class="dcx-ib" data-up aria-label="Move '+esc(s.h)+' up"'+(i?'':' disabled')+'>↑</button><button class="dcx-ib" data-dn aria-label="Move '+esc(s.h)+' down"'+(i<m.s.length-1?'':' disabled')+'>↓</button></li>';}).join('')+'</ol><button class="btn" data-add>+ Add section</button></nav>'+
  '<main class="dcx-col"><h1 class="dcx-h"'+(m.ar?' dir="rtl"':'')+'>'+esc(m.t)+'</h1><article class="card dcx-doc"'+(m.ar?' dir="rtl" lang="ar"':'')+'>'+m.s.map(function(s){return'<section id="s-'+s.id+'"><div class="dcx-row"><h2>'+esc(s.h)+'</h2><span>'+(s.ed?'<span class="dcx-tag">Edited by you</span> <button class="btn" data-un="'+s.id+'">Restore draft</button>':'')+(s.own?' <button class="btn" data-del="'+s.id+'">Remove</button>':'')+'</span></div><div class="dcx-ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Edit '+esc(s.h)+'" data-ed="'+s.id+'">'+s.html+'</div></section>';}).join('')+'</article><p class="dcx-mut">Click any paragraph to edit it. Changes are saved in this browser.</p></main>'+
  '<aside class="dcx-col">'+cmBox('infl')+'<section class="card dcx-pad"><h2>Versions</h2><ul class="dcx-vers"><li><strong>Now</strong> · live draft</li>'+vs.slice().reverse().map(function(v){return'<li><strong>'+esc(v.n)+'</strong> · '+esc(v.d)+(v.e?' <button class="dcx-link" data-ver="'+esc(v.n)+'">Restore</button>':'')+'</li>';}).join('')+'</ul><button class="btn" data-sv>Save this version</button></section></aside></div>';
  r.querySelectorAll('.dcx-out li').forEach(function(li,i){var id=li.dataset.id;li.querySelector('[data-go]').onclick=function(){sel=id;r.querySelectorAll('.dcx-out li').forEach(function(x){x.classList.toggle('on',x===li);});document.getElementById('s-'+id).scrollIntoView({behavior:'smooth',block:'start'});};li.querySelector('[data-up]').onclick=function(){move(id,i-1);};li.querySelector('[data-dn]').onclick=function(){move(id,i+1);};
   li.ondragstart=function(e){e.dataTransfer.setData('text/plain',id);};li.ondragover=function(e){e.preventDefault();li.classList.add('over');};li.ondragleave=function(){li.classList.remove('over');};li.ondrop=function(e){e.preventDefault();var d=e.dataTransfer.getData('text/plain');if(d&&d!==id&&model().s.some(function(x){return x.id===d;}))move(d,i);else li.classList.remove('over');};});
  r.querySelector('[data-add]').onclick=function(){DC.ask({title:'Add a section',label:'Section title',ok:'Add section',need:'Give the section a title.',go:function(v){var id='x'+Date.now();DC.set('extra',DC.get('extra',[]).concat([{id:id,h:v}]));sel=id;draw();document.getElementById('s-'+id).scrollIntoView({behavior:'smooth'});}});};
  r.querySelectorAll('[data-ed]').forEach(function(d){var was=d.innerHTML;d.addEventListener('paste',function(e){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});d.onblur=function(){if(d.innerHTML!==was){var E={};E[d.dataset.ed]=d.innerHTML;DC.patch('edits',E);setTimeout(draw,150);DC.toast('Saved');}};});
  r.querySelectorAll('[data-un]').forEach(function(b){b.onclick=function(){var E=Object.assign({},DC.get('edits',{}));delete E[b.dataset.un];DC.set('edits',E);draw();DC.toast('Draft text restored');};});
  r.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){DC.set('extra',DC.get('extra',[]).filter(function(s){return s.id!==b.dataset.del;}));draw();DC.toast('Section removed');};});
  r.querySelector('[data-sv]').onclick=function(){var n='v'+(vs.length+1);DC.set('versions',vs.concat([{n:n,d:'Saved by you, just now',e:{edits:DC.get('edits',{}),extra:DC.get('extra',[]),order:DC.get('order',[])}}]));draw();DC.toast(n+' saved');};
  r.querySelectorAll('[data-ver]').forEach(function(b){b.onclick=function(){var v=vs.filter(function(x){return x.n===b.dataset.ver;})[0];Object.keys(v.e).forEach(function(k){DC.set(k,v.e[k]);});draw();DC.toast(v.n+' restored');};});
  wireCm(r,draw);}
 draw();};

/* Dr. Hany reads a brief; anyone opens a report */
function reader(r,hany){var id=DC.qs('b')||'infl';if(!DC.briefs()[id])id='infl';
 function draw(){var B=DC.briefs()[id],b=DC.anyBrief(id),F=id==='infl'?DC.flags():[],cl=DC.CLAIMS(),D=DC.get('decision',{})[id],open=/Waiting|Draft|fact check/.test(B.status);
  var infl=id==='infl',next='';
  if(hany)next=D?'<p class="dcx-pad card">Your decision: <strong>'+esc(B.status)+'</strong>'+(D.note?'. '+esc(D.note):'')+'</p><a class="btn" href="Dm3Decide.dc.html?b='+id+'">Change decision</a>':/Approved|Sent back/.test(B.status)?'':'<a class="btn pri" href="Dm3Decide.dc.html?b='+id+'">Continue to decision</a>';
  else if(infl&&B.status==='Draft'&&DC.role()==='mona')next='<a class="btn pri" href="Report.dc.html">Continue editing</a>';
  else if(infl&&B.status==='In fact check'&&DC.role()==='karim')next='<a class="btn pri" href="Res4FactCheck.dc.html">Open fact-check</a>';
  else if(DC.role()==='hany')next='<a class="btn pri" href="Dm2Read.dc.html?b='+id+'">Open in my inbox</a>';
  r.innerHTML='<div class="dcx-read"><div class="dcx-col"><div>'+(hany?'':'<nav aria-label="Breadcrumb"><a href="Reports.dc.html">Reports</a> /</nav>')+'<p class="dcx-mut">Brief by '+esc(B.by)+(hany||/Waiting|Approved/.test(B.status)?', fact-checked by Karim Saad':'')+'</p><h1 class="dcx-h"'+(b.ar?' dir="rtl" lang="ar"':'')+'>'+esc(b.title)+'</h1>'+tag(B.status)+'</div>'+
  (F.length&&(hany||DC.get('signed'))?'<div class="dcx-warn" role="note"><strong>'+F.length+' claim'+(F.length>1?'s':'')+' flagged by the researcher and left out of the brief:</strong><ul>'+F.map(function(i){return'<li>“'+esc(cl[i].t)+'” '+(cl[i].d?DC.cite({l:DC.DOCS[cl[i].d].s+' p. '+cl[i].p,h:DC.docHref(cl[i].d,cl[i].p)}):'No source found.')+'</li>';}).join('')+'</ul></div>':'')+
  doc(b,hany?function(s){return'<button class="btn" data-on="'+esc(s.h)+'">Comment</button>';}:null)+'</div>'+
  '<aside class="dcx-col">'+cmBox(id)+next+'<button class="btn" data-act="dl" data-x="'+id+'" data-f="pdf">Download PDF</button><button class="btn" data-act="dl" data-x="'+id+'" data-f="docx">Download Word</button></aside></div>';
  wireCm(r,draw);}
 draw();}
V.read=function(r){reader(r,true);};V.view=function(r){reader(r,false);};

/* any workspace other than the inflation one */
V.ws=function(r){var id=DC.qs('w'),w=DC.workspaces().filter(function(x){return x.id===id;})[0];
 if(!w||w.id==='014'){r.innerHTML='<h1 class="dcx-h">Workspace not found</h1><p>It may have been cleared when the journey was restarted.</p><a class="btn pri" href="Workspaces.dc.html">All workspaces</a>';return;}
 var B=w.brief&&DC.briefs()[w.brief];
 r.innerHTML='<nav aria-label="Breadcrumb"><a href="Workspaces.dc.html">Workspaces</a> / WS-'+esc(w.id)+'</nav><div class="dcx-row"><div><h1 class="dcx-h">'+esc(w.name)+'</h1><p class="dcx-mut">Owner '+esc(w.owner)+' · '+esc(w.team)+' · updated '+esc(w.when.toLowerCase())+'</p></div>'+tag(w.stage)+'</div>'+
 '<div class="dcx-kpis">'+[['Documents',w.docs],['Findings',w.finds],['Need review',w.review]].map(function(k){return'<div class="card dcx-pad"><span class="dcx-mut">'+k[0]+'</span><strong>'+k[1]+'</strong></div>';}).join('')+'</div><p class="dcx-warn">'+esc(w.note)+'</p>'+
 '<div class="dcx-read"><section class="card dcx-pad"><h2>'+(w.items.length?'Latest findings':'Findings')+'</h2>'+(w.items.length?'<ul class="dcx-items">'+w.items.map(function(f){return'<li><div><strong>'+esc(f[0])+'</strong>'+DC.cite({l:DC.DOCS[f[1]].s+' p. '+f[2],h:DC.docHref(f[1],f[2])})+'</div>'+tag(f[3])+'</li>';}).join('')+'</ul><p class="dcx-mut">Showing '+w.items.length+' of '+w.finds+'.</p>':'<p class="dcx-mut">No findings yet. Add documents to start extraction.</p><a class="btn pri" href="Demo2Extract.dc.html">Add documents</a>')+'</section>'+
 '<aside class="dcx-col"><section class="card dcx-pad"><h2>'+(w.list.length?'Main documents':'Scope')+'</h2>'+(w.list.length?'<ul class="dcx-items">'+w.list.map(function(d){return'<li><a href="'+DC.docHref(d,1)+'">'+esc(DC.DOCS[d].t)+'</a></li>';}).join('')+'</ul>':'<ul class="dcx-items">'+(w.dims||[]).map(function(d){return'<li>'+esc(d)+'</li>';}).join('')+'</ul>')+'</section>'+(B?'<section class="card dcx-pad"><h2>Brief</h2><p>'+esc(B.title)+'</p>'+tag(B.status)+'<p><a class="btn pri" href="ReportView.dc.html?b='+B.id+'">Open brief</a></p></section>':'')+'</aside></div>';};

/* source documents */
var fs26={
 14:['المصروفات حسب التقسيم الاقتصادي','تعرض هذه الصفحة تقديرات المصروفات للعام المالي 2025/26 حسب الأبواب الاقتصادية.','تمثل مدفوعات الفوائد أكبر بنود المصروفات في موازنة العام المالي','Interest payments, largest spending line'],
 26:['الأجور وتعويضات العاملين','المصروفات حسب الباب، بالمليار جنيه.',null,'Compensation of employees',[['الأجور وتعويضات العاملين','٦٧٩٫١',1],['شراء السلع والخدمات','١٦٦٫٠'],['الفوائد','٢٣٠٠٫٠'],['الدعم والمنح والمزايا الاجتماعية','٧٤٢٫٠'],['الاستثمارات وبنود أخرى','٧١٢٫٩'],['الإجمالي','٤٦٠٠٫٠']]],
 27:['شراء السلع والخدمات','المصروفات حسب الباب، بالمليار جنيه.',null,'Purchases of goods and services',[['شراء السلع والخدمات','١٦٦٫٠',1]]],
 29:['الفوائد','مدفوعات الفوائد حسب نوع الدين، بالمليار جنيه.',null,'Domestic interest payments',[['فوائد الدين المحلي','٢ ٠٤٠٫٠',1],['فوائد الدين الخارجي','٢٦٠٫٠'],['الإجمالي','٢٣٠٠٫٠']]],
 37:['الدعم والمنح والمزايا الاجتماعية','يوضح الجدول مخصصات الدعم حسب النوع، بالمليار جنيه.','تتأثر تكلفة الدعم بأسعار السلع الغذائية مع ثبات الكميات','Food and petroleum subsidies',[['دعم السلع التموينية','١٦٠٫٠',1],['دعم المواد البترولية','٧٥٫٠',1],['باقي الدعم والمنح والمزايا','٥٠٧٫٠'],['الإجمالي','٧٤٢٫٠']]],
 41:['هيكل الدين المحلي','يعرض هذا الجزء آجال استحقاق الدين المحلي.','يُعاد تسعير نحو ٣٥٪ من الدين المحلي خلال عام','Domestic debt repricing within a year']};
DC.PAGES={fs26:fs26,fs22:{40:['الأجور وتعويضات العاملين','بالمليار جنيه.',null,'Compensation of employees, 2021/22',[['الأجور وتعويضات العاملين','٣٦١٫٠',1]]],44:['الدعم والمنح والمزايا الاجتماعية','بالمليار جنيه.','دعم السلع التموينية شاملاً دعم الخبز','Food and petroleum subsidies, 2021/22',[['دعم السلع التموينية','٩٠٫٠',1],['دعم المواد البترولية','٢٨٫٠']]]},
 mpc:{1:['Monetary Policy Committee decision','The Committee reviewed inflation and external conditions.','The overnight deposit rate was kept at 20.00%','Policy rate decision']},
 cpi:{2:['Consumer prices, November 2026','All urban consumers, year on year.','Annual urban headline inflation recorded 12.1%','Headline inflation']},
 imf:{12:['Fiscal developments','Staff estimates for FY 2024/25.','Interest payments as a share of total expenditure: 47%','Interest share of expenditure'],41:['Energy pricing','Fuel prices follow a published indexation formula.','Indexation limits the rise in fuel subsidies','Fuel price indexation']}};
V.doc=function(r){var id=DC.qs('d')||'fs26',D=DC.DOCS[id]||DC.DOCS.fs26;if(!DC.DOCS[id])id='fs26';var P=DC.PAGES[id]||{},p=Math.max(1,Math.min(D.pages,parseInt(DC.qs('p'),10)||Number(Object.keys(P)[0])||1));
 function draw(){var d=P[p],ar=D.ar;history.replaceState(null,'','?d='+id+'&p='+p);
  r.innerHTML='<header class="dcx-row dcx-bar"><button class="btn" data-back>← Back</button><div class="dcx-grow"><h1 class="dcx-h2">'+esc(D.t)+'</h1><p class="dcx-mut">'+esc(D.pub)+' · '+esc(D.lang)+', '+D.pages+' pages</p></div><form class="dcx-pg"><button class="btn" type="button" data-p="-1" aria-label="Previous page"'+(p<2?' disabled':'')+'>‹</button><label>Page <input name="p" inputmode="numeric" value="'+p+'" aria-label="Page number"> of '+D.pages+'</label><button class="btn" type="button" data-p="1" aria-label="Next page"'+(p>=D.pages?' disabled':'')+'>›</button></form><button class="btn" data-act="print">Print page</button></header>'+
  '<div class="dcx-read"><article class="card dcx-page"'+(ar?' dir="rtl" lang="ar"':'')+'><p class="dcx-mut">'+(ar?'البيان المالي للموازنة العامة للدولة · صفحة '+p:esc(D.t)+' · page '+p)+'</p>'+(d?'<h2>'+esc(d[0])+'</h2><p>'+esc(d[1])+'</p>'+(d[4]?'<table class="dcx-t"><tbody>'+d[4].map(function(x){return'<tr'+(x[2]?' class="hi"':'')+'><th scope="row">'+esc(x[0])+'</th><td>'+esc(x[1])+'</td></tr>';}).join('')+'</tbody></table>':'')+(d[2]?'<p><mark>'+esc(d[2])+'</mark></p>':''):'<p class="dcx-empty" dir="ltr" lang="en">No finding was taken from this page, so the prototype has no sample text for it. Choose a finding from the list to see a filled page.</p>')+'</article>'+
  '<aside class="card dcx-pad"><h2>Findings in this document</h2>'+(Object.keys(P).length?'<ul class="dcx-jump">'+Object.keys(P).map(function(k){return'<li><button data-j="'+k+'" aria-pressed="'+(Number(k)===p)+'">'+esc(P[k][3])+'<small>Page '+k+'</small></button></li>';}).join('')+'</ul>':'<p class="dcx-mut">No findings from this document yet.</p>')+'</aside></div>';
  r.querySelector('[data-back]').onclick=function(){if(history.length>1)history.back();else location.href='Evidence.dc.html';};
  r.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){p+=Number(b.dataset.p);draw();};});r.querySelectorAll('[data-j]').forEach(function(b){b.onclick=function(){p=Number(b.dataset.j);draw();};});
  r.querySelector('form').onsubmit=function(e){e.preventDefault();var n=parseInt(e.target.elements.p.value,10);if(n>=1&&n<=D.pages){p=n;draw();}else DC.toast('Enter a page from 1 to '+D.pages);};}
 draw();};

/* ---------- start ---------- */
function setup(){
 document.querySelectorAll('[data-view]').forEach(function(r){if(r._v)return;r._v=1;V[r.dataset.view](r);});
 var s=document.querySelector('.dcs-side');if(s&&!s._r){s._r=1;var k=DC.role(),own=s.querySelector('.dcs-name');if(own&&own.textContent!==DC.ME[k].n&&SIDE[k]){s.innerHTML=SIDE[k];var a=s.querySelector('.dcs-nav[href="'+page+'"]');if(a)a.setAttribute('aria-current','page');}}
}
var page=(location.pathname.split('/').pop()||'index.html');
var owner=/^(A0|AHome|AEnd|Demo|Main|index)/.test(page)?'mona':/^R(0|End|es\d|Home)/.test(page)?'karim':/^D(0|m\d)/.test(page)?'hany':null;
if(owner&&!(DC.role()==='hany'&&page==='Demo7Decide.dc.html')&&!(DC.role()==='karim'&&page==='Demo2Extract.dc.html'))DC.set('role',owner);
if(page==='AEnd.dc.html'){DC.set('sent',true);var dd=Object.assign({},DC.get('decision',{}));if(dd.infl&&dd.infl.v!=='ok'){delete dd.infl;DC.set('decision',dd);DC.set('signed',false);DC.set('marks',{0:'ok'});}}
new MutationObserver(function(){clearTimeout(setup.t);setup.t=setTimeout(setup,30);}).observe(document,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',setup);setTimeout(setup,200);
})();
