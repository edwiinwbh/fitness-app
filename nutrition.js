/* Nutrition V6.25 — local-only diet log. All values are snapshots, not medical targets. */
(function(root){
'use strict';
const KEY='personal-fitness-nutrition-v1', MEALS=['早餐','午餐','晚餐','加餐','训练前','训练后','宵夜'];
const METRICS=[['k','热量','kcal'],['p','蛋白质','g'],['c','碳水','g'],['f','脂肪','g']];
const INIT={train:{k:2600,p:150,c:340,f:71},rest:{k:2400,p:150,c:290,f:71}};
const CATEGORIES=['主食','肉鱼蛋奶','蔬果坚果','广东餐食','饮料','补剂','酒类','其他','自定义'];
const SOURCES={usda:'USDA FoodData Central · 通用食品参考',generic:'通用食品估算 · 非特定品牌，烹调方式有差异',recipe:'按常见配方及可食份量估算 · 非餐厅实测',alcohol:'按常见酒精度及酒液估算 · 以实际酒标为准',label:'本人食品包装营养标签',manual:'本人手动填写',creatine:'纯一水肌酸 · 不计常规能量与三大营养素',hk:'香港食物安全中心 · 同类餐食参考'};
const num=(v,min=0,max=1e7)=>v!==null&&v!==undefined&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
const rnd=(n,d=2)=>Math.round(n*10**d)/10**d;
const cp=x=>JSON.parse(JSON.stringify(x));
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const shift=(s,delta)=>{let d=new Date(s+'T12:00:00');d.setDate(d.getDate()+delta);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='1900-01-01'&&s<='9999-12-31'&&Number.isFinite(Date.parse(s+'T12:00:00'))&&shift(s,0)===s;
const cleanStr=(v,max=160)=>typeof v==='string'?v.trim().slice(0,max):'';
const cleanId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)?v:null;
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const safeEntries=o=>obj(o)?Object.entries(o):[];
const zero=()=>({k:0,p:0,c:0,f:0,a:0});
const calcEnergy=(p,c,f,a=0)=>4*p+4*c+9*f+7*a;
function nutrition(v){if(!obj(v))return null;const p=num(v.p,0,10000),c=num(v.c,0,10000),f=num(v.f,0,10000),a=num(v.a??0,0,10000);const k=v.k===null||v.k===undefined||v.k===''?null:num(v.k,0,100000);if([p,c,f,a].includes(null)||((v.k!==null&&v.k!==undefined&&v.k!=='')&&k===null))return null;return {k:rnd(k===null?calcEnergy(p,c,f,a):k,4),p:rnd(p,4),c:rnd(c,4),f:rnd(f,4),a:rnd(a,4)}}
const values=(k,p,c,f,a=0)=>nutrition({k,p,c,f,a});
const scale=(v,factor)=>Object.fromEntries(Object.keys(zero()).map(k=>[k,rnd((v[k]||0)*factor,4)]));
const sum=rows=>rows.reduce((a,e)=>{const v=e.n||e;for(const k of Object.keys(a))a[k]+=(v[k]||0);return a},zero());
const sameGoals=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function cleanGoal(g){if(!obj(g))return null;let k=num(g.k,1500,6500),p=num(g.p,20,400),c=num(g.c,20,950),f=num(g.f,20,300);return [k,p,c,f].includes(null)?null:{k,p,c,f}}
function cleanTargets(t){if(!obj(t))return null;const train=cleanGoal(t.train),rest=cleanGoal(t.rest);return train&&rest?{train,rest}:null}
const fixedSource= (code,detail='')=>SOURCES[code]+(detail?' · '+detail:'');
function food(id,name,cat,basis,state,n,units,unit,alias=[],source='generic',detail=''){
 const u={ [basis]:1,...units };
 return {id,name,cat,basis,state,n:values(...n),units:u,unit,alias,source:fixedSource(source,detail),estimated:source!=='label'&&source!=='creatine',updatedAt:0};
}
const F=[
food('rice','米饭（熟）','主食','g','熟重',[130,2.69,28.17,.28],{碗:150,份:200},'碗',['米饭','白米饭','白饭','饭','熟米饭'],'usda','SR28 NDB 20445；可食熟重'),
food('rice_raw','大米（生）','主食','g','生重',[365,7.1,80,0.7],{份:75},'g',['大米','生米'],'generic'),
food('rice_noodle','米粉／濑粉（熟）','主食','g','熟重',[109,1.8,24.9,.2],{碗:200,份:200},'碗',['米粉','濑粉','河粉','粉条','熟米粉']),
food('guotiao','粿条（熟）','主食','g','熟重',[112,1.8,25,.5],{碗:200,份:200},'碗',['粿条','沙河粉']),
food('noodle','面条（熟）','主食','g','熟重',[138,4.5,25,2.1],{碗:200,份:200},'碗',['面条','面','熟面']),
food('mantou','馒头','主食','g','熟重',[226,7,47,1.1],{个:70,份:70},'个',['白馒头']),
food('bread','白面包','主食','g','成品',[265,9,49,3.2],{片:30,份:60},'片',['面包','吐司']),
food('wheatbread','全麦面包','主食','g','成品',[247,12,41,3.5],{片:30,份:60},'片',['全麦吐司']),
food('sweetpotato','红薯（蒸）','主食','g','熟重',[86,1.6,20.1,.1],{个:150,份:150},'个',['红薯','番薯','地瓜']),
food('potato','土豆（水煮）','主食','g','熟重',[87,1.9,20.1,.1],{个:150,份:150},'个',['土豆','马铃薯']),
food('oats','燕麦片（干）','主食','g','干重',[379,13.2,67.7,6.5],{勺:15,份:40},'份',['燕麦','燕麦片']),
food('corn','玉米（熟，可食粒）','主食','g','熟重',[96,3.4,21,1.5],{份:100,根:100},'根',['玉米']),
food('congee','白粥','主食','g','熟重',[46,1,10,.1],{碗:300},'碗',['稀饭','粥','白粥']),
food('chicken','鸡胸肉（熟，去皮）','肉鱼蛋奶','g','熟重',[165,31,0,3.6],{份:100},'份',['鸡胸','鸡胸肉','熟鸡胸','鸡肉'],'usda','通用烤熟鸡胸 SR Legacy FDC 171477'),
food('chicken_raw','鸡胸肉（生，去皮）','肉鱼蛋奶','g','生重',[120,22.5,0,2.6],{份:100},'g',['生鸡胸','生鸡胸肉']),
food('chicken_leg','鸡腿肉（熟，去皮）','肉鱼蛋奶','g','熟重',[180,26,0,8],{只:100,份:100},'份',['鸡腿','鸡腿肉']),
food('beef','瘦牛肉（熟）','肉鱼蛋奶','g','熟重',[200,29,0,9],{份:100},'份',['牛肉','瘦牛肉','熟牛肉']),
food('beef_raw','瘦牛肉（生）','肉鱼蛋奶','g','生重',[145,21,0,6.5],{份:100},'g',['生牛肉']),
food('pork','瘦猪肉（熟）','肉鱼蛋奶','g','熟重',[190,28,0,8],{份:100},'份',['猪肉','瘦肉','瘦猪肉']),
food('pork_belly','五花肉（熟）','肉鱼蛋奶','g','熟重',[450,14,0,44],{份:80},'份',['五花肉','烧肉']),
food('goose','烧鹅（带皮，可食）','肉鱼蛋奶','g','熟重',[300,20,1,24],{份:100},'份',['烧鹅','鹅肉'],'recipe','带皮肥瘦差异大；不含骨重'),
food('fish','白肉鱼（清蒸，可食）','肉鱼蛋奶','g','熟重',[118,23,0,3],{份:100},'份',['鱼肉','鱼','清蒸鱼','白肉鱼']),
food('salmon','三文鱼（熟）','肉鱼蛋奶','g','熟重',[206,22,0,12],{份:100},'份',['三文鱼','鲑鱼']),
food('shrimp','虾仁（熟）','肉鱼蛋奶','g','熟重',[99,24,.2,.3],{份:100},'份',['虾','虾仁']),
food('egg','鸡蛋（水煮，去壳）','肉鱼蛋奶','g','熟重',[155,12.6,1.1,10.6],{个:50,份:50},'个',['鸡蛋','水煮蛋','蛋','煮鸡蛋'],'usda','SR28 NDB 01129；去壳'),
food('eggwhite','蛋白（水煮）','肉鱼蛋奶','g','熟重',[52,10.9,.7,.2],{个:33,份:33},'个',['蛋白','鸡蛋白']),
food('milk','全脂纯牛奶','肉鱼蛋奶','ml','成品',[62,3.2,4.8,3.4],{杯:250,盒:250,瓶:250,份:250},'杯',['纯牛奶','牛奶','全脂奶']),
food('lowfatmilk','低脂纯牛奶','肉鱼蛋奶','ml','成品',[45,3.3,4.9,1.2],{杯:250,盒:250,瓶:250},'杯',['低脂牛奶','低脂奶']),
food('yogurt','原味无糖酸奶','肉鱼蛋奶','g','成品',[63,4,5,3],{杯:150,盒:150,份:150},'盒',['酸奶','原味酸奶','无糖酸奶']),
food('tofu','北豆腐','肉鱼蛋奶','g','成品',[85,9,2,4.5],{份:150,块:100},'份',['豆腐','北豆腐']),
food('banana','香蕉（去皮）','蔬果坚果','g','生重',[89,1.09,22.84,.33],{根:120,个:120,份:120},'根',['香蕉'],'usda','SR27 NDB 09040；可食重'),
food('apple','苹果（可食）','蔬果坚果','g','生重',[52,.3,13.8,.2],{个:180,份:180},'个',['苹果']),
food('orange','橙子（去皮）','蔬果坚果','g','生重',[47,.9,11.8,.1],{个:130,份:130},'个',['橙子','橘子']),
food('grape','葡萄','蔬果坚果','g','生重',[69,.7,18,.2],{份:150},'份',['葡萄']),
food('broccoli','西兰花（清煮）','蔬果坚果','g','熟重',[35,2.4,7.2,.4],{份:150},'份',['西兰花','花椰菜']),
food('greens','青菜（清煮，不含油）','蔬果坚果','g','熟重',[20,1.8,3,.3],{份:150},'份',['青菜','菜心','生菜','小白菜','叶菜']),
food('tomato','番茄','蔬果坚果','g','生重',[18,.9,3.9,.2],{个:120,份:120},'个',['番茄','西红柿']),
food('nuts','混合坚果','蔬果坚果','g','成品',[600,19,21,52],{份:25,勺:15},'份',['坚果','混合坚果']),
food('peanuts','花生仁','蔬果坚果','g','成品',[567,25.8,16.1,49.2],{份:25,勺:15},'份',['花生','花生仁']),
food('oil','食用油','其他','g','成品',[884,0,0,100],{勺:10},'勺',['油','炒菜油','花生油','橄榄油']),
food('goose_rice','烧鹅饭','广东餐食','g','成品',[176,9,22,5.5],{份:420,碗:420},'份',['烧鹅饭','烧鹅盖饭'],'recipe','约250g熟米饭+100g烧鹅可食肉+70g配菜/汁；肥瘦及油汁需调整'),
food('goose_lai','烧鹅濑粉','广东餐食','g','成品',[110,5.3,11.5,4.7],{碗:500,份:500},'碗',['烧鹅濑粉','烧鹅米粉','烧鹅粉'],'recipe','约200g熟粉+100g烧鹅肉+汤及配菜；含汤总重500g'),
food('beef_rice','牛肉饭','广东餐食','g','成品',[150,8.2,22,3.5],{份:450,碗:450},'份',['牛肉饭','牛肉盖饭'],'recipe','熟米饭、牛肉、青菜及少量汁油'),
food('pork_rice','猪脚饭','广东餐食','g','成品',[185,8.5,23,6.8],{份:450,碗:450},'份',['猪脚饭','猪手饭','隆江猪脚饭'],'recipe','熟米饭、猪脚可食部分、配菜及汁；皮脂差异大'),
food('beef_guotiao','牛肉粿条（汤）','广东餐食','g','成品',[83,5.5,12,1.4],{碗:500,份:500},'碗',['牛肉粿条','牛肉汤粿条','牛肉粉'],'recipe','含汤；约200g熟粿条、80g牛肉、汤和菜'),
food('fishball','鱼丸粿条（汤）','广东餐食','g','成品',[76,3.2,12,1.6],{碗:500,份:500},'碗',['鱼丸粿条','鱼丸粉'],'recipe'),
food('char_siu','叉烧饭','广东餐食','g','成品',[167,8.8,25,3.9],{份:430,碗:430},'份',['叉烧饭'],'recipe'),
food('chicken_rice','白切鸡饭','广东餐食','g','成品',[162,9,23,4.1],{份:430,碗:430},'份',['白切鸡饭','鸡饭'],'recipe'),
food('changfen','肠粉','广东餐食','g','成品',[136,4.5,24,2.4],{份:250},'份',['肠粉','猪肉肠粉','鸡蛋肠粉'],'recipe','馅料与酱汁另按实际修正'),
food('wonton','云吞汤米粉','广东餐食','g','成品',[71,3.3,11,1.6],{碗:500},'碗',['云吞米粉','云吞汤米粉','馄饨米粉'],'hk','常见粥粉面饭营养资料表'),
food('congeemeat','瘦肉粥','广东餐食','g','成品',[60,4,8,1.4],{碗:400},'碗',['瘦肉粥','肉粥'],'recipe'),
food('soy','无糖豆浆','饮料','ml','成品',[33,3,1.7,1.7],{杯:250,瓶:250,盒:250},'杯',['豆浆','无糖豆浆']),
food('water','白水','饮料','ml','成品',[0,0,0,0],{杯:250,瓶:500},'杯',['水','白水','矿泉水']),
food('tea','无糖茶','饮料','ml','成品',[0,0,0,0],{杯:250,瓶:500},'杯',['茶','无糖茶']),
food('coffee','黑咖啡（无糖）','饮料','ml','成品',[2,.1,0,0],{杯:250},'杯',['黑咖啡','咖啡']),
food('cola','普通含糖可乐','饮料','ml','成品',[42,0,10.6,0],{罐:330,瓶:500,杯:250},'罐',['可乐','普通可乐']),
food('juice','橙汁','饮料','ml','成品',[45,.7,10.4,.2],{杯:250,瓶:300},'杯',['橙汁','果汁']),
food('creatine','一水肌酸（纯）','补剂','g','粉剂',[0,0,0,0],{勺:3,份:3},'勺',['肌酸','一水肌酸','纯肌酸'],'creatine'),
food('baijiu','白酒（53%vol）','酒类','ml','酒液',[293,0,0,0,41.8],{杯:25,两:50,瓶:500},'杯',['白酒','茅台'],'alcohol','53%vol × 0.789g/ml × 7 kcal/g'),
food('spirit','洋酒／威士忌（40%vol）','酒类','ml','酒液',[221,0,0,0,31.6],{杯:30,瓶:700},'杯',['洋酒','威士忌','白兰地','轩尼诗','XO'],'alcohol','40%vol，不含糖及调酒'),
food('wine','红酒（13%vol）','酒类','ml','酒液',[85,.1,2.6,0,10.3],{杯:150,瓶:750},'杯',['红酒','葡萄酒'],'alcohol','13%vol 干红示例'),
food('beer','啤酒（4.5%vol）','酒类','ml','酒液',[43,.4,3.6,0,3.55],{罐:330,瓶:500,杯:250},'罐',['啤酒'],'alcohol','4.5%vol；实际以酒标为准')
];
const BASE=new Map(F.map(f=>[f.id,f]));
const blankState=()=>({version:1,goals:[{date:'1900-01-01',updatedAt:0,targets:cp(INIT)}],days:{},foods:{},favorites:[],portions:{},recent:[],updatedAt:0});
function cleanFood(f){
 if(!obj(f)||!cleanId(f.id)||!cleanStr(f.name))return null;const n=nutrition(f.n),basis=['g','ml'].includes(f.basis)?f.basis:null;if(!n||!basis||n.k>1000||n.p+n.c+n.f>130||n.a>100)return null;
 const units={[basis]:1};for(const [u,v] of safeEntries(f.units)){if(['个','碗','份','杯','勺','片','根','只','罐','盒','瓶','块','两'].includes(u)&&num(v,.01,5000)!==null)units[u]=Number(v)}
 const unit=Object.hasOwn(units,f.unit)?f.unit:basis;
 return {id:f.id,name:cleanStr(f.name),cat:CATEGORIES.includes(f.cat)||f.cat==='其他'?f.cat:'自定义',basis,state:cleanStr(f.state,30)||'成品',n,units,unit,alias:Array.isArray(f.alias)?f.alias.map(a=>cleanStr(a,80)).filter(Boolean).slice(0,20):[],source:cleanStr(f.source,260)||SOURCES.manual,estimated:f.estimated!==false,updatedAt:num(f.updatedAt,0,1e16)||0};
}
const allFoods=s=>[...F.map(f=>s.foods[f.id]||f),...Object.values(s.foods).filter(f=>!BASE.has(f.id))];
const findFood=(s,id)=>s.foods[id]||BASE.get(id)||null;
function cleanEntry(e){
 if(!obj(e)||!cleanId(e.id)||!MEALS.includes(e.meal)||!cleanStr(e.name))return null;const n=nutrition(e.n),qty=num(e.qty,.001,10000);if(!n||qty===null)return null;
 return {id:e.id,meal:e.meal,name:cleanStr(e.name),foodId:cleanId(e.foodId)||'',qty,unit:cleanStr(e.unit,12)||'份',size:num(e.size,.001,10000),basis:['g','ml'].includes(e.basis)?e.basis:'',n,source:cleanStr(e.source,260)||SOURCES.manual,estimated:e.estimated!==false,updatedAt:num(e.updatedAt,0,1e16)||0};
}
function cleanDay(d){
 if(!obj(d))return null;const t=cleanTargets(d.targets);if(!t)return null;
 const deleted={};for(const [id,ts] of safeEntries(d.deleted))if(cleanId(id)&&num(ts,0,1e16)!==null)deleted[id]=Number(ts);
 const entries=(Array.isArray(d.entries)?d.entries:[]).slice(0,1000).map(cleanEntry).filter(e=>e&&(!Object.hasOwn(deleted,e.id)||deleted[e.id]<e.updatedAt));
 return {targets:t,override:['auto','train','rest'].includes(d.override)?d.override:'auto',complete:d.complete===true,createdAt:num(d.createdAt,0,1e16)||0,updatedAt:num(d.updatedAt,0,1e16)||0,entries:[...new Map(entries.map(e=>[e.id,e])).values()],deleted};
}
function normalize(v){
 const out=blankState();if(!obj(v)||v.version!==1)return out;
 for(const g of Array.isArray(v.goals)?v.goals:[]){const target=cleanTargets(g?.targets);if(target&&validDate(g.date))out.goals.push({date:g.date,targets:target,updatedAt:num(g.updatedAt,0,1e16)||0})}
 const map=new Map();for(const g of out.goals){if(!map.has(g.date)||map.get(g.date).updatedAt<=g.updatedAt)map.set(g.date,g)}out.goals=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date));
 for(const [d,day] of safeEntries(v.days)){const x=validDate(d)?cleanDay(day):null;if(x)out.days[d]=x}
 for(const [id,f] of safeEntries(v.foods)){const x=cleanFood(f);if(x&&x.id===id)out.foods[id]=x}
 for(const [id,list] of safeEntries(v.portions)){if(!cleanId(id)||!obj(list))continue;const f=findFood(out,id);if(!f)continue;out.portions[id]={};for(const [u,size] of safeEntries(list))if(u!==f.basis&&Object.hasOwn(f.units,u)&&num(size,.001,5000)!==null)out.portions[id][u]=Number(size)}
 const validList=a=>Array.isArray(a)?[...new Set(a.filter(id=>typeof id==='string'&&findFood(out,id)))].slice(0,300):[];
 out.favorites=validList(v.favorites);out.recent=validList(v.recent).slice(0,20);out.updatedAt=num(v.updatedAt,0,1e16)||0;
 return out;
}
function targetsAt(s,date){return cp(s.goals.filter(g=>g.date<=date).at(-1)?.targets||INIT)}
function dayFor(s,date,create=false,now=Date.now()){
 if(s.days[date])return s.days[date];
 const d={targets:targetsAt(s,date),override:'auto',complete:false,createdAt:now,updatedAt:now,entries:[],deleted:{}};
 if(create)s.days[date]=d;return d;
}
function dayType(d,date,trainingDates){return d.override==='auto'?(trainingDates.has(date)?'train':'rest'):d.override}
function goalFor(d,date,trainingDates){return d.targets[dayType(d,date,trainingDates)]}
function defaultSize(s,f,unit){return unit===f.basis?1:s.portions[f.id]?.[unit]??f.units[unit]}
function defaultQty(f,unit){return unit===f.basis?(f.id==='creatine'?3:100):1}
function createEntry(f,meal,qty,unit,size,now=Date.now()){
 if(!f||!MEALS.includes(meal)||!Object.hasOwn(f.units,unit)||num(qty,.001,10000)===null||num(size,.001,5000)===null)return null;
 if(unit===f.basis)size=1;const amount=qty*size; if(amount>10000)return null;
 return {id:uid(),meal,name:f.name,foodId:f.id,qty:Number(qty),unit,size:Number(size),basis:f.basis,n:scale(f.n,amount/100),source:f.source,estimated:f.estimated||unit!==f.basis,updatedAt:now};
}
function addEntries(s,date,entries,now=Date.now()){
 if(!validDate(date)||date>today()||!entries.length||entries.some(e=>!cleanEntry(e)))return false;
 const d=dayFor(s,date,true,now);if(d.entries.length+entries.length>1000)return false;
 for(const e of entries){d.entries.push(cp(e));if(e.foodId&&findFood(s,e.foodId))s.recent=[e.foodId,...s.recent.filter(id=>id!==e.foodId)].slice(0,20)}
 d.complete=false;d.updatedAt=now;return true;
}
function copyMeal(s,from,meal,to,dest,now=Date.now()){
 if(!validDate(to)||to>today()||!MEALS.includes(dest))return 0;
 const rows=s.days[from]?.entries.filter(e=>e.meal===meal)||[];const xs=rows.map(e=>({...cp(e),id:uid(),meal:dest,updatedAt:now}));return xs.length&&addEntries(s,to,xs,now)?xs.length:0;
}
function mergeState(local,incoming){
 const a=normalize(local),b=normalize(incoming),out=normalize({...a,goals:[...a.goals,...b.goals]});
 for(const [id,f] of Object.entries(b.foods))if(!out.foods[id]||out.foods[id].updatedAt<f.updatedAt)out.foods[id]=f;
 for(const [date,d] of Object.entries(b.days)){
  const old=out.days[date];if(!old){out.days[date]=d;continue}
  const deleted={...old.deleted};for(const [id,ts] of Object.entries(d.deleted))deleted[id]=Math.max(deleted[id]??-1,ts);
  const map=new Map();for(const e of [...old.entries,...d.entries])if(!map.has(e.id)||map.get(e.id).updatedAt<e.updatedAt)map.set(e.id,e);
  const newest=d.updatedAt>old.updatedAt?d:old;
  out.days[date]={...newest,deleted,entries:[...map.values()].filter(e=>!Object.hasOwn(deleted,e.id)||e.updatedAt>deleted[e.id])};
 }
 if(b.updatedAt>a.updatedAt){out.favorites=b.favorites;out.portions={...a.portions,...b.portions};out.recent=[...new Set([...b.recent,...a.recent])].slice(0,20)}
 out.updatedAt=Math.max(a.updatedAt,b.updatedAt);return normalize(out);
}
const normalizeText=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[（(].*?[）)]/g,'');
const CN={零:0,〇:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,半:.5};
function chineseNumber(s){
 if(/^\d+(?:\.\d+)?$/.test(s))return Number(s);if(Object.hasOwn(CN,s))return CN[s];
 if(s.includes('十')){let [a,b]=s.split('十');return (a?CN[a]||0:1)*10+(b?CN[b]||0:0)}
 if(s.includes('点')){let [a,b]=s.split('点');return chineseNumber(a)+Number('0.'+[...b].map(c=>CN[c]??c).join(''))}
 return null;
}
const QPAT='(\\d+(?:\\.\\d+)?|[零〇一二两三四五六七八九十半点]+)(公斤|千克|毫升|ml|kg|克|g|斤|两|碗|份|个|杯|勺|片|根|只|罐|盒|瓶|块)';
function quantity(raw,f,s){
 if(!raw)return {qty:defaultQty(f,f.unit),unit:f.unit,size:defaultSize(s,f,f.unit),defaulted:true};
 const m=raw.match(new RegExp('^'+QPAT+'$','i'));if(!m)return null;let q=chineseNumber(m[1]),u=m[2].toLowerCase();if(q===null||q<=0)return null;
 if(['公斤','千克','kg','斤'].includes(u)){q*=u==='斤'?500:1000;u='g'}else if(u==='克')u='g';else if(u==='毫升')u='ml';else if(u==='两'&&f.basis==='g'){q*=50;u='g'}
 const size=defaultSize(s,f,u);return num(size,.001,5000)!==null?{qty:q,unit:u,size,defaulted:false}:null;
}
function parseText(text,s){
 let alias=[];for(const f of allFoods(s))for(const a of [f.name,...f.alias]){const n=normalizeText(a);if(n)alias.push([n,f])}alias.sort((a,b)=>b[0].length-a[0].length);
 const recognized=[],unknown=[];for(const raw of String(text||'').split(/[，,、;；+\n]+|以及|和(?=[一二两三四五六七八九十半\d])/).map(x=>x.trim()).filter(Boolean).slice(0,40)){
  const part=normalizeText(raw).replace(/^(吃了|喝了|吃|喝|约|大约|差不多)/,'').replace(/(左右|大概)$/,'');
  let result=null;
  for(const [name,f] of alias){const i=part.indexOf(name);if(i<0)continue;const pre=part.slice(0,i).replace(/^(约|大约)/,''),post=part.slice(i+name.length).replace(/^(约|大约)/,'');if(pre&&post)continue;const q=quantity(pre||post,f,s);if(!q)continue;result={food:f,...q,raw};break}
  if(result)recognized.push(result);else unknown.push(raw);
 }
 return {recognized,unknown};
}
function labelParse(raw){
 const text=String(raw||'').replace(/\r/g,'\n').replace(/：/g,':').normalize('NFKC');const lines=text.split(/\n/).map(l=>l.trim()).filter(Boolean);
 const find=(re,unit)=>{for(const l of lines){const m=l.match(re);if(m){const rest=l.slice((m.index||0)+m[0].length);const x=rest.match(unit==='energy'?/(\d+(?:\.\d+)?)\s*(kcal|kJ|千卡|千焦)?/i:/(\d+(?:\.\d+)?)\s*(?:g|克)?/i);if(x)return {n:Number(x[1]),unit:x[2]||''}}}return null};
 const energy=find(/^(?:能量|热量|energy|calories?)/i,'energy');
 const p=find(/^(?:蛋白质|protein)/i,'g'),c=find(/^(?:碳水化合物|碳水|total\s+carbohydrate|carbohydrate)/i,'g'),f=find(/^(?:总脂肪|脂肪|total\s+fat|fat)/i,'g');
 const serving=text.match(/(?:每份|serving\s*size)[^\n\d]{0,20}(\d+(?:\.\d+)?)\s*(g|克|ml|毫升)/i),hundred=text.match(/(?:每|per\s*)100\s*(g|克|ml|毫升)/i);
 // If both columns are present, do not assume which numbers OCR copied.
 const ambiguous=!!(hundred&&serving);let amount=hundred?100:serving?Number(serving[1]):null,basis=(hundred?.[1]||serving?.[2]||'').toLowerCase();basis=['ml','毫升'].includes(basis)?'ml':basis?'g':null;
 let k=null;if(energy){const u=energy.unit.toLowerCase();if(['kj','千焦'].includes(u))k=rnd(energy.n/4.184,2);else if(['kcal','千卡'].includes(u)||/calories/i.test(text))k=energy.n}
 return {k,p:p?.n??null,c:c?.n??null,f:f?.n??null,amount,basis,ambiguous};
}
function stats(s,dates,trainingDates){
 const days=dates.map(date=>({date,d:s.days[date]})).filter(x=>x.d&&x.d.entries.length);
 const averaged=rows=>{const accum=sum(rows.flatMap(x=>x.d.entries));return rows.length?scale(accum,1/rows.length):null};
 const rate={};for(const [k] of METRICS){rate[k]=days.length?days.filter(x=>sum(x.d.entries)[k]>=goalFor(x.d,x.date,trainingDates)[k]).length/days.length:null}
 return {days:days.length,missing:dates.length-days.length,complete:days.filter(x=>x.d.complete).length,avg:averaged(days),rate,train:averaged(days.filter(x=>dayType(x.d,x.date,trainingDates)==='train')),rest:averaged(days.filter(x=>dayType(x.d,x.date,trainingDates)==='rest')),trainDays:days.filter(x=>dayType(x.d,x.date,trainingDates)==='train').length,restDays:days.filter(x=>dayType(x.d,x.date,trainingDates)==='rest').length};
}
function suggestion(goal,total){
 const gap=Object.fromEntries(METRICS.map(([k])=>[k,Math.max(0,goal[k]-total[k])]));
 if(gap.k<100||gap.p<7&&gap.c<15&&gap.f<7)return null;
 const candidates=[
  [['rice',50,100,150,200,250],['sweetpotato',100,150,200,250],['potato',100,150,200,250]],
  [['chicken',50,80,100,120,150],['fish',50,80,100,120,150],['tofu',75,100,150,200],['egg',50,100]],
  [['broccoli',100,150],['greens',100,150],['nuts',10,15,20]]
 ].map(group=>[null,...group.flatMap(([id,...quantities])=>quantities.map(amount=>({id,amount,n:scale(BASE.get(id).n,amount/100)})))]);
 const score=v=>['k','p','c','f'].reduce((score,k)=>{const denom=Math.max(k==='k'?160:k==='p'?20:k==='c'?35:14,gap[k]);const diff=(v[k]-gap[k])/denom;return score+diff*diff*(diff>0?2.5:1)},0);
 const base=score(zero());let best=null;
 for(const a of candidates[0])for(const b of candidates[1])for(const c of candidates[2]){
  const items=[a,b,c].filter(Boolean);if(!items.length)continue;const n=sum(items);if(n.k>gap.k+60||n.f>gap.f+5||n.c>gap.c+25)continue;const point=score(n)+items.length*.025;if(!best||point<best.score)best={items,n,score:point};
 }
 return best&&best.score<base*.9?best:null;
}
function dailyMeasurements(training,body){
 const w=new Map(),waist=new Map();for(const v of training||[]){const n=num(v.value,20,350);if(validDate(v.date)&&n!==null)w.set(v.date,n)}
 for(const v of (body||[]).slice().sort((a,b)=>(a.savedAt||0)-(b.savedAt||0))){const n=num(v.weight,20,350),c=num(v.measures?.waist,30,250);if(validDate(v.date)&&v.date<=today()){if(n!==null)w.set(v.date,n);if(c!==null)waist.set(v.date,c)}}
 const list=m=>[...m].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value}));return {weight:list(w),waist:list(waist)};
}
function trend14(s,date,trainingDates,measurements,prDates){
 const dates=Array.from({length:14},(_,i)=>shift(date,i-13)),old=dates.slice(0,7),recent=dates.slice(7),w=measurements.weight.filter(x=>dates.includes(x.date));
 const w0=w.filter(x=>old.includes(x.date)),w1=w.filter(x=>recent.includes(x.date)),waist=measurements.waist.filter(x=>dates.includes(x.date));
 const avg=a=>a.reduce((n,x)=>n+x.value,0)/a.length;
 const st=stats(s,dates,trainingDates);let delta=w0.length>=3&&w1.length>=3?rnd(avg(w1)-avg(w0),2):null;
 let waistDelta=waist.length>=2&&waist[0].date<=shift(waist.at(-1).date,-7)?rnd(waist.at(-1).value-waist[0].value,1):null;
 let advice='先持续记录完整饮食及同条件体重；样本不足，暂不给热量调整建议。';
 if(st.complete>=10&&delta!==null){
  const full=stats(s,dates.filter(d=>s.days[d]?.complete),trainingDates);
  const fullDates=dates.filter(d=>s.days[d]?.complete&&s.days[d]?.entries.length);const near=full.avg&&Math.abs(full.avg.k-fullDates.reduce((a,d)=>a+goalFor(s.days[d],d,trainingDates).k,0)/fullDates.length)<=200;
  if(delta<=.05&&near&&full.avg.k>=1800)advice='两周体重均值增加不明显。若确认饮食完整、恢复良好且实际摄入接近目标，可考虑每日增加100–150 kcal，继续观察；不自动修改目标。';
  else if(delta>=.15&&delta<=.25)advice='两周周均体重变化在设定的参考范围内，可考虑维持现有目标，继续结合训练及体型观察。';
  else if(delta>.4&&waistDelta!==null&&waistDelta>=1)advice='体重均值上升较快，同时腰围记录增加。先复核测量条件、饮食完整性及水分变化，再考虑适度调整热量；不建议骤减。';
  else advice='继续观察同条件体重、腰围与训练表现。单次体重变化不等于肌肉增长，不自动调整目标。';
 }
 return {dates,st,delta,waistDelta,w0:w0.length,w1:w1.length,pr:prDates.filter(d=>dates.includes(d)).length,advice};
}
const core={F,INIT,MEALS,METRICS,CATEGORIES,KEY,blankState,normalize,cleanGoal,cleanTargets,cleanFood,cleanEntry,dayFor,targetsAt,dayType,goalFor,defaultSize,defaultQty,createEntry,addEntries,copyMeal,mergeState,parseText,labelParse,sum,values,nutrition,scale,calcEnergy,stats,suggestion,dailyMeasurements,trend14,findFood,allFoods,today,shift,validDate,num,uid,rnd,cp};
if(typeof module==='object'&&module.exports){module.exports=core;return}
if(!root?.document)return;
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), fmt=(v,k)=>v==null?'—':String(rnd(v,k==='k'?0:1)), units=b=>b==='g'?'g':'ml';
let state=blankState(), storageError='', date=today(), trainingDates=new Set(), measurements={weight:[],waist:[]},prDates=[], mode='text',selectedFood='rice',editing=null,lastPhoto='',epoch=0,undo=null,built=false;
try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(x.version!==1)throw Error('版本');state=normalize(x)}}catch(e){storageError='饮食数据读取失败，请先保留原备份；本次写入已暂停。'}
function message(s,bad=false){const el=$('nutMsg');if(el){el.textContent=s;el.style.color=bad?'#ffb5b5':'#9de8d7';el.hidden=!s}}
function write(next){if(storageError){message(storageError,true);return false}try{next.updatedAt=Date.now();localStorage.setItem(KEY,JSON.stringify(next));state=next;return true}catch(e){message('保存失败：存储空间或权限异常，原记录未更改。',true);return false}}
function change(fn,notice){let next=cp(state);if(fn(next)===false){message('未保存，请检查录入内容。',true);return false}if(!write(next))return false;renderDay();if(notice)message(notice);return true}
function bridge(){try{const b=root.fitnessNutritionBridge?.()||{};trainingDates=new Set(b.trainingDates||[]);prDates=b.prDates||[];measurements=dailyMeasurements(b.weights||[],bodyRows)}catch(e){}}
let bodyRows=[];
async function refreshBody(){try{const r=await root.fitnessBodySummaries?.();if(Array.isArray(r)){bodyRows=r;bridge();if(built&&!$('nutritionPage').classList.contains('hidden'))renderStats()}}catch(e){}}
const opts=(a,sel)=>a.map(v=>'<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+esc(v)+'</option>').join('');
const small=(label,value)=>'<div class="nutSmall"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
const nums=(n)=>METRICS.map(([k,l,u])=>l+' '+fmt(n[k],k)+' '+u).join(' · ');
const field=(label,id,type='number',value='',extra='')=>'<label>'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+esc(value??'')+'" '+extra+'></label>';
const nfield=(label,id,v)=>field(label,id,'number',v,'min="0" step="any" inputmode="decimal"');
function mount(){
 const page=$('nutritionPage');if(!page)return;
 const style=document.createElement('style');style.textContent=`
 #nutritionPage{max-width:960px;margin:auto;padding:0 0 32px;color:inherit}
 #nutritionPage .nutPanel{border:1px solid #354151;background:#171f2b;border-radius:18px;padding:15px;margin:12px 0}
 #nutritionPage h2,#nutritionPage h3{margin:0 0 12px;font-size:1.12rem;line-height:1.4}
 #nutritionPage .nutMuted{color:#a9bacb;font-size:.86rem;line-height:1.5}
 #nutritionPage .nutRow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 #nutritionPage .nutRow>*{min-width:0}
 #nutritionPage .nutGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #nutritionPage .nutFour{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
 #nutritionPage .nutMetric{border-radius:14px;border:1px solid #39534f;background:#19332f;padding:12px;min-width:0}
 #nutritionPage .nutMetric strong{font-size:1.35rem;color:#a6eadd;font-weight:750;display:block;margin:5px 0}
 #nutritionPage .nutTrack{height:7px;background:#304842;border-radius:10px;overflow:hidden;margin:9px 0 6px}
 #nutritionPage .nutTrack i{display:block;height:100%;border-radius:10px;background:#84d9ca}
 #nutritionPage label{display:block;color:#b5c2d1;font-size:.88rem;min-width:0}
 #nutritionPage input,#nutritionPage textarea,#nutritionPage select{box-sizing:border-box;width:100%;background:#101721;border:1px solid #445366;color:#e9eef5;border-radius:11px;padding:10px;font-size:16px;margin-top:4px;min-width:0}
 #nutritionPage textarea{resize:vertical;min-height:66px}
 #nutritionPage button{background:#243141;color:#e4edf5;border:1px solid #415061;border-radius:11px;padding:10px 12px;font-size:.9rem;line-height:1.3;min-height:42px;cursor:pointer}
 #nutritionPage button.nutPrimary,#nutritionPage button.nutActive{background:#82d9c9;color:#102b2c;border-color:#82d9c9;font-weight:700}
 #nutritionPage button:disabled{opacity:.45;cursor:default}
 #nutritionPage .nutDanger{color:#ffb7b7}
 #nutritionPage .nutSpread{display:flex;justify-content:space-between;align-items:center;gap:12px}
 #nutritionPage .nutItem{padding:10px 0;border-bottom:1px solid #334150}
 #nutritionPage .nutItem:last-child{border-bottom:0}
 #nutritionPage .nutItem strong{font-size:1rem}
 #nutritionPage .nutMeal{margin:12px 0 0;border-top:1px solid #344352;padding-top:12px}
 #nutritionPage .nutSmall{display:flex;flex-direction:column;gap:4px;padding:9px 10px;background:#22313b;border-radius:10px;font-size:.84rem;color:#b5c3cf}
 #nutritionPage .nutSmall strong{color:#e0eee9;font-size:1rem}
 #nutritionPage details>summary{cursor:pointer;color:#9dded2;font-weight:650;margin:3px 0}
 #nutritionPage details[open]>summary{margin-bottom:12px}
 #nutritionPage .nutNote{padding:10px 12px;background:#1e3432;border:1px solid #3c635a;border-radius:12px;margin:10px 0;line-height:1.5}
 #nutritionPage .nutMsg{margin:8px 0;font-size:.88rem;overflow-wrap:anywhere}
 #nutritionPage .nutPhoto[hidden]{display:none}
 #nutritionPage .nutPhoto{max-width:100%;max-height:180px;display:block;border-radius:12px;margin:10px 0}
 #nutritionPage .nutLink{color:#9fddd1}
 #nutritionPage .nutDate{display:grid;grid-template-columns:42px minmax(0,1fr) 42px 58px;gap:7px;align-items:end}
 #nutritionPage .nutBtnFull{width:100%;margin-top:10px}
 #nutritionPage .nutChartRow{display:grid;grid-template-columns:52px 1fr 66px 60px;align-items:center;gap:6px;font-size:.8rem;padding:4px 0}
 #nutritionPage .nutChartRow .nutTrack{margin:0}
 @media(min-width:680px){#nutritionPage .nutFour{grid-template-columns:repeat(4,minmax(0,1fr))}}
 `;document.head.appendChild(style);
 page.innerHTML=`
 <div class="nutPanel"><div class="nutSpread"><h2>饮食营养</h2><span id="nutDayTag" class="nutMuted"></span></div>
 <div class="nutDate"><button id="nutPrev" aria-label="前一天">‹</button><input id="nutDate" type="date" aria-label="饮食日期"><button id="nutNext" aria-label="后一天">›</button><button id="nutToday">今天</button></div>
 <div id="nutMetrics" class="nutFour" style="margin-top:12px"></div>
 <div class="nutRow" style="margin-top:12px"><label style="flex:1">当天目标<select id="nutType"><option value="auto">自动（按训练记录）</option><option value="train">训练日</option><option value="rest">休息日</option></select></label><button id="nutComplete" style="margin-top:19px">标为全天记录完整</button></div>
 <div id="nutDayHint" class="nutMuted" style="margin-top:8px"></div></div>
 <div class="nutPanel"><h3>记录饮食</h3><div id="nutMsg" class="nutMsg" role="status" aria-live="polite" hidden></div>
 <label>餐次<select id="nutMeal"></select></label>
 <div id="nutModes" class="nutRow" style="margin:10px 0"><button data-mode="text">文字</button><button data-mode="food">食物库</button><button data-mode="manual">手填</button><button data-mode="photo">照片／标签</button></div>
 <div id="nutEditor"></div><div id="nutQuick" style="margin-top:12px"></div></div>
 <div class="nutPanel"><h3>当天餐次</h3><div id="nutMeals"></div><div id="nutUndo"></div></div>
 <div class="nutPanel" id="nutAdvice"></div>
 <div class="nutPanel"><details id="nutHistory"><summary>历史饮食</summary><div id="nutHistoryList"></div></details></div>
 <div class="nutPanel"><details id="nutStats"><summary>营养统计 · 增肌联动</summary><label>统计周期<select id="nutRange"><option value="7">近7天</option><option value="30">近30天</option><option value="month">所选月份</option></select></label><div id="nutStatsBody"></div></details></div>
 <div class="nutPanel"><details><summary>营养目标设置</summary><div id="nutGoals"></div></details></div>
 <div class="nutPanel"><details><summary>数据与备份</summary><div class="nutMuted">数据保存在当前浏览器，完整训练备份包含饮食记录。换设备或清除缓存前请导出。通用食物仅为参考，餐厅及份量存在差异。包装食品以实际营养标签为准。<br>数据参考：<a class="nutLink" href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a>；广东餐食按常见可食份量和配方估算。</div><div class="nutRow" style="margin-top:10px"><button id="nutExport">导出饮食备份</button><button id="nutImport">导入饮食备份</button><input id="nutImportFile" type="file" accept=".json,application/json" hidden style="display:none"></div></details></div>
 `;
 $('nutMeal').innerHTML=opts(MEALS,defaultMeal());$('nutDate').max=today();
 $('nutDate').onchange=()=>setDate($('nutDate').value);$('nutPrev').onclick=()=>setDate(shift(date,-1));$('nutNext').onclick=()=>setDate(shift(date,1));$('nutToday').onclick=()=>setDate(today());
 $('nutType').onchange=()=>{change(s=>{const d=dayFor(s,date,true);d.override=$('nutType').value;d.updatedAt=Date.now()},'当天目标已更新。')};
 $('nutComplete').onclick=()=>change(s=>{const d=dayFor(s,date,true);if(!d.entries.length)return false;d.complete=!d.complete;d.updatedAt=Date.now()},'记录状态已更新。');
 $('nutModes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){editing=null;openMode(b.dataset.mode)}};
 $('nutMeal').onchange=()=>{if(mode==='food')foodPreview()};
 $('nutHistory').ontoggle=()=>renderHistory();$('nutStats').ontoggle=()=>renderStats();$('nutRange').onchange=renderStats;
 $('nutExport').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='fitness-nutrition-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 $('nutImport').onclick=()=>$('nutImportFile').click();$('nutImportFile').onchange=async()=>{try{const f=$('nutImportFile').files[0];if(f){const x=JSON.parse(await f.text());if(!root.fitnessNutritionImport(x.nutrition||x))throw Error('格式');message('饮食备份已合并。')}}catch(e){message('无法导入：请使用有效饮食备份。',true)}$('nutImportFile').value=''};
 built=true;openMode('text');renderGoals();renderDay();if(storageError)message(storageError,true);
}
function defaultMeal(){const h=new Date().getHours();return h<10?'早餐':h<15?'午餐':h<17?'加餐':h<22?'晚餐':'宵夜'}
function setDate(v){if(!validDate(v)||v>today())return;date=v;editing=null;undo=null;openMode(mode==='photo'?'text':mode);bridge();renderDay();message('')}
function renderDay(){if(!built)return;bridge();$('nutDate').value=date;$('nutDate').max=today();$('nutNext').disabled=date>=today();
 const d=dayFor(state,date),g=goalFor(d,date,trainingDates),total=sum(d.entries),t=dayType(d,date,trainingDates);
 $('nutDayTag').textContent=t==='train'?'训练日':'休息日';$('nutType').value=d.override;$('nutComplete').disabled=!d.entries.length;$('nutComplete').textContent=d.complete?'✓ 全天完整（可取消）':'标为全天记录完整';
 $('nutMetrics').innerHTML=METRICS.map(([k,l,u])=>{const diff=g[k]-total[k],pct=Math.max(0,Math.min(100,total[k]/g[k]*100));return '<div class="nutMetric"><div>'+l+'</div><strong>'+fmt(total[k],k)+' <small style="font-size:.7rem">'+u+'</small></strong><div class="nutMuted">目标 '+fmt(g[k],k)+' '+u+'</div><div class="nutTrack"><i style="width:'+pct+'%"></i></div><div class="nutMuted">'+(diff<0?'超出 ':'剩余 ')+fmt(Math.abs(diff),k)+' '+u+'</div></div>'}).join('');
 $('nutDayHint').textContent=!d.entries.length?'当天尚未记录饮食。'+(trainingDates.has(date)?' 已关联正式训练。':' 保存正式训练后自动切换训练日。'):d.complete?'当天目标已保留 · 全天记录完整。':'当天目标已保留 · 全天记录结束后可标为完整。';
 renderMeals();renderAdvice(g,total,d);renderQuick();renderHistory();renderStats();
}
function renderQuick(){const quick=[...new Set([...state.favorites,...state.recent])].filter(id=>id!=='creatine').slice(0,6);const cr=findFood(state,'creatine'),dose=defaultSize(state,cr,'勺'),has=dayFor(state,date).entries.some(e=>e.foodId==='creatine');const on=allFoods(state).find(f=>/ON乳清蛋白粉/i.test(f.name));
 $('nutQuick').innerHTML='<div class="nutMuted" style="margin-bottom:6px">快捷录入</div><div class="nutRow">'+quick.map(id=>'<button data-food="'+esc(id)+'">'+esc(findFood(state,id).name)+'</button>').join('')+'<button id="nutCreatine">'+(has?'肌酸已记录':'肌酸 '+fmt(dose,'p')+'g')+'</button><button id="nutOn">'+(on?'ON乳清蛋白粉':'ON乳清 · 建立标签档案')+'</button></div>';
 $('nutQuick').querySelectorAll('[data-food]').forEach(b=>b.onclick=()=>{selectedFood=b.dataset.food;editing=null;openMode('food')});$('nutCreatine').disabled=has;$('nutCreatine').onclick=()=>{const e=createEntry(cr,$('nutMeal').value,1,'勺',dose);if(e)change(s=>addEntries(s,date,[e]),'一水肌酸已记入'+$('nutMeal').value+'。')};$('nutOn').onclick=()=>{if(on){selectedFood=on.id;openMode('food')}else{openMode('photo');customForm(null,'ON乳清蛋白粉')}};
}
function openMode(m){mode=m;epoch++;if(lastPhoto){URL.revokeObjectURL(lastPhoto);lastPhoto=''}$('nutModes').querySelectorAll('button').forEach(b=>b.classList.toggle('nutActive',b.dataset.mode===mode));if(m==='text')textMode();else if(m==='food')foodMode();else if(m==='manual')manualMode(editing);else photoMode()}
function textMode(){const ed=$('nutEditor');ed.innerHTML='<textarea id="nutText" placeholder="例如：一碗烧鹅濑粉、两个鸡蛋、一杯牛奶"></textarea><button class="nutPrimary nutBtnFull" id="nutParse">识别食物与份量</button><div class="nutMuted" style="margin-top:7px">使用本地食物库匹配文字；未识别的食物可手动添加。</div><div id="nutParsed"></div>';$('nutParse').onclick=()=>{const x=parseText($('nutText').value,state);const rootEl=$('nutParsed');rootEl.innerHTML=(x.unknown.length?'<div class="nutNote">未识别：'+esc(x.unknown.join('、'))+'。可切换食物库或手填。</div>':'')+x.recognized.map((r,i)=>'<div class="nutItem"><strong>'+esc(r.food.name)+'</strong><div class="nutGrid">'+nfield('数量（'+r.unit+'）','nutTQ'+i,r.qty)+(r.unit===r.food.basis?'<div class="nutMuted">按实际'+esc(r.food.basis)+'计算</div>':nfield('每'+r.unit+'（'+r.food.basis+'）','nutTS'+i,r.size))+'</div><div id="nutTN'+i+'" class="nutMuted"></div></div>').join('')+(x.recognized.length?'<button id="nutTextAdd" class="nutPrimary nutBtnFull">添加 '+x.recognized.length+' 项到餐次</button>':'');
 const rows=()=>x.recognized.map((r,i)=>createEntry(r.food,$('nutMeal').value,num($('nutTQ'+i).value,.001,10000),r.unit,r.unit===r.food.basis?1:num($('nutTS'+i).value,.001,5000)));const preview=()=>rows().forEach((r,i)=>$('nutTN'+i).textContent=r?nums(r.n)+(r.estimated?' · 估算':''):'请检查份量');rootEl.querySelectorAll('input').forEach(el=>el.oninput=preview);preview();if($('nutTextAdd'))$('nutTextAdd').onclick=()=>{const rs=rows();if(rs.some(r=>!r)){message('请检查食物份量。',true);return}if(change(s=>addEntries(s,date,rs),'已添加 '+rs.length+' 项饮食。')){$('nutText').value='';rootEl.innerHTML=''}};if(!x.recognized.length&&!x.unknown.length)message('请输入食物名称和份量。',true)};
}
function foodMode(){const ed=$('nutEditor');ed.innerHTML='<div class="nutGrid"><label>搜索<input type="search" id="nutSearch" placeholder="米饭、烧鹅、鸡蛋…"></label><label>分类<select id="nutCat">'+opts(['全部','收藏',...CATEGORIES],'全部')+'</select></label></div><label style="margin-top:8px">食物<select id="nutFoodSelect"></select></label><div id="nutFoodDetail"></div><div class="nutRow" style="margin-top:9px"><button id="nutNewFood">+ 自定义食物</button><button id="nutEditFood">编辑食物档案</button></div>';
 const filter=()=>{const q=normalizeText($('nutSearch').value),cat=$('nutCat').value;const fs=allFoods(state).filter(f=>(cat==='全部'||cat==='收藏'&&state.favorites.includes(f.id)||cat===f.cat)&&(!q||[f.name,...f.alias].some(a=>normalizeText(a).includes(q))));$('nutFoodSelect').innerHTML=fs.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('');if(fs.some(f=>f.id===selectedFood))$('nutFoodSelect').value=selectedFood;else selectedFood=fs[0]?.id||'';foodDetail()};$('nutSearch').oninput=filter;$('nutCat').onchange=filter;$('nutFoodSelect').onchange=()=>{selectedFood=$('nutFoodSelect').value;foodDetail()};$('nutNewFood').onclick=()=>{openMode('photo');customForm()};$('nutEditFood').onclick=()=>{const f=findFood(state,selectedFood);if(f){openMode('photo');customForm(f)}};filter();
}
function foodDetail(){const f=findFood(state,selectedFood),el=$('nutFoodDetail');if(!f){el.innerHTML='<div class="nutMuted">没有找到食物，可新增自定义食物。</div>';$('nutEditFood').disabled=true;return}$('nutEditFood').disabled=false;el.innerHTML='<div class="nutMuted" style="margin:9px 0">'+esc(f.state)+' · 每100'+esc(f.basis)+'：'+esc(nums(f.n))+'<br>'+esc(f.source)+(f.estimated?' · 估算':'')+'</div><div class="nutGrid">'+nfield('数量','nutFQty',defaultQty(f,f.unit))+'<label>单位<select id="nutFUnit">'+opts(Object.keys(f.units),f.unit)+'</select></label></div><div id="nutFSizeWrap"></div><div id="nutFPreview" class="nutNote"></div><div class="nutRow"><button id="nutFAdd" class="nutPrimary" style="flex:1">添加到餐次</button><button id="nutFav">'+(state.favorites.includes(f.id)?'★ 已收藏':'☆ 收藏')+'</button></div>';
 const updateUnit=()=>{const u=$('nutFUnit').value;$('nutFQty').value=defaultQty(f,u);$('nutFSizeWrap').innerHTML=u===f.basis?'':'<div class="nutGrid" style="margin-top:8px">'+nfield('每'+u+'实际'+f.basis,'nutFSize',defaultSize(state,f,u))+'<label style="align-self:center"><input id="nutSaveSize" type="checkbox" style="width:auto;margin:0 5px 0 0">记住该份量</label></div>';if($('nutFSize'))$('nutFSize').oninput=foodPreview;foodPreview()};$('nutFUnit').onchange=updateUnit;$('nutFQty').oninput=foodPreview;$('nutFAdd').onclick=()=>{const u=$('nutFUnit').value,sz=u===f.basis?1:num($('nutFSize').value,.001,5000),e=createEntry(f,$('nutMeal').value,num($('nutFQty').value,.001,10000),u,sz);if(!e){message('请填写有效份量。',true);return}change(s=>{if($('nutSaveSize')?.checked){s.portions[f.id]??={};s.portions[f.id][u]=sz}return addEntries(s,date,[e])},'已记录 '+f.name+'。')};$('nutFav').onclick=()=>{if(change(s=>{s.favorites=s.favorites.includes(f.id)?s.favorites.filter(i=>i!==f.id):[f.id,...s.favorites]},'收藏已更新。'))$('nutFav').textContent=state.favorites.includes(f.id)?'★ 已收藏':'☆ 收藏'};updateUnit()}
function foodPreview(){const f=findFood(state,selectedFood);if(!f||!$('nutFPreview'))return;const u=$('nutFUnit').value,sz=u===f.basis?1:num($('nutFSize')?.value,.001,5000),e=createEntry(f,$('nutMeal').value,num($('nutFQty').value,.001,10000),u,sz);$('nutFPreview').textContent=e?nums(e.n)+(e.estimated?' · 估算':''):'请填写有效份量。';$('nutFAdd').disabled=!e}
function manualMode(e=null){const ed=$('nutEditor');if(e)$('nutMeal').value=e.meal;ed.innerHTML=(e?'<div class="nutMuted">编辑已保存的食物</div>':'')+field('食物名称','nutMName','text',e?.name||'','maxlength="160" placeholder="例：公司午餐"')+'<div class="nutGrid">'+nfield('食用数量','nutMQty',e?.qty||1)+field('单位','nutMUnit','text',e?.unit||'份','maxlength="12"')+nfield('热量 kcal（可按营养素计算）','nutMK',e?.n.k??'')+nfield('蛋白质 g','nutMP',e?.n.p??'')+nfield('碳水 g','nutMC',e?.n.c??'')+nfield('脂肪 g','nutMF',e?.n.f??'')+'</div>'+nfield('酒精 g（含酒精饮品选填）','nutMA',e?.n.a??0)+'<label style="margin-top:8px"><input id="nutMLabel" type="checkbox" style="width:auto" '+(e&&!e.estimated?'checked':'')+'> 数值来自实际营养标签或实测</label><div id="nutMPreview" class="nutMuted" style="margin:8px 0"></div><button id="nutMAdd" class="nutPrimary nutBtnFull">'+(e?'保存修改':'添加到餐次')+'</button>'+(e?'<button id="nutCancelEdit" class="nutBtnFull">取消编辑</button>':'');
 const readN=()=>nutrition({k:$('nutMK').value,p:$('nutMP').value,c:$('nutMC').value,f:$('nutMF').value,a:$('nutMA').value||0});const preview=()=>{const n=readN();$('nutMPreview').textContent=n?nums(n):'请填写三大营养素；不含的填0。填写标签热量时优先采用标签。';$('nutMAdd').disabled=!n};ed.querySelectorAll('input').forEach(x=>x.oninput=preview);if(e)$('nutMQty').onchange=()=>{const q=num($('nutMQty').value,.001,10000);if(q!==null&&$('nutMUnit').value===e.unit){const n=scale(e.n,q/e.qty);for(const [k,id] of [['k','nutMK'],['p','nutMP'],['c','nutMC'],['f','nutMF'],['a','nutMA']])$(id).value=rnd(n[k],3);preview()}};
 $('nutMAdd').onclick=()=>{const n=readN(),q=num($('nutMQty').value,.001,10000),name=$('nutMName').value.trim(),u=$('nutMUnit').value.trim(),now=Date.now();if(!n||q===null||!name||!u){message('请填写名称、份量及营养数据。',true);return}const r=cleanEntry({id:e?.id||uid(),meal:$('nutMeal').value,name,foodId:e?.foodId||'',qty:q,unit:u,basis:e?.basis||'',size:e?.unit===u?e.size:null,n,source:$('nutMLabel').checked?SOURCES.label:e?e.source+' · 手动调整':SOURCES.manual,estimated:!$('nutMLabel').checked,updatedAt:now});if(!r)return;if(change(s=>{if(e){const d=s.days[date],i=d?.entries.findIndex(x=>x.id===e.id);if(i==null||i<0)return false;d.entries[i]=r;d.complete=false;d.updatedAt=now;return true}return addEntries(s,date,[r],now)},e?'记录已修改。':'已添加饮食。')){editing=null;manualMode()}};if(e)$('nutCancelEdit').onclick=()=>{editing=null;openMode('manual')};preview();
}
function photoMode(){const ed=$('nutEditor');ed.innerHTML='<label>拍摄或上传照片<input type="file" id="nutPhotoFile" accept="image/*" capture="environment"></label><img class="nutPhoto" id="nutPhotoPreview" hidden alt="上传的营养标签或食物"><div class="nutMuted">标签 OCR 可从实际图片读取文字（首次需要联网下载识别组件）。普通菜品照片尚未接入视觉识别服务，可参照照片选食物和份量，不生成虚假结果。</div><div class="nutRow" style="margin:10px 0"><button id="nutOCR" class="nutPrimary">识别营养标签</button><button id="nutPhotoFoods">选择食物与份量</button></div><div id="nutOCRStatus" class="nutMuted" role="status"></div><details id="nutRawDetails"><summary>粘贴或修改标签文字</summary><textarea id="nutRaw" placeholder="每100g&#10;能量 1600kJ&#10;蛋白质 20g&#10;脂肪 5g&#10;碳水化合物 50g"></textarea><button id="nutRawParse">提取标签数值</button></details><div id="nutCustom"></div>';
 $('nutPhotoFile').onchange=()=>{if(lastPhoto)URL.revokeObjectURL(lastPhoto);const f=$('nutPhotoFile').files[0];if(f){lastPhoto=URL.createObjectURL(f);$('nutPhotoPreview').src=lastPhoto;$('nutPhotoPreview').hidden=false}else{$('nutPhotoPreview').hidden=true;lastPhoto=''}};
 $('nutPhotoFoods').onclick=()=>openMode('food');$('nutRawParse').onclick=()=>applyLabel(labelParse($('nutRaw').value));$('nutOCR').onclick=async()=>{const f=$('nutPhotoFile').files[0];if(!f){$('nutOCRStatus').textContent='请先选择实际标签图片。';return}const current=epoch;const active=()=>current===epoch&&!!$('nutOCRStatus');let worker;try{$('nutOCR').disabled=true;$('nutOCRStatus').textContent='正在加载识别组件…';await loadOCR();worker=await root.Tesseract.createWorker(['chi_sim','eng'],1,{logger:m=>{if(active())$('nutOCRStatus').textContent=m.status==='recognizing text'?'识别中 '+Math.round((m.progress||0)*100)+'%':'正在加载识别模型…'}});const result=await worker.recognize(f);if(!active())return;const txt=result.data.text||'';$('nutRaw').value=txt;$('nutRawDetails').open=true;if(!txt.trim()){$('nutOCRStatus').textContent='没有读出文字，请手动填写标签。';return}applyLabel(labelParse(txt))}catch(e){if(active())$('nutOCRStatus').textContent='识别未完成（网络、照片清晰度或组件加载问题）。请直接手填或粘贴标签文字。'}finally{if(worker)try{await worker.terminate()}catch(e){}if(active())$('nutOCR').disabled=false}};
 customForm();
}
let ocrLoading=null;function loadOCR(){if(root.Tesseract?.createWorker)return Promise.resolve();if(ocrLoading)return ocrLoading;ocrLoading=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';s.onload=()=>root.Tesseract?.createWorker?resolve():reject(Error('OCR'));s.onerror=()=>{s.remove();reject(Error('OCR network'))};document.head.appendChild(s)}).catch(e=>{ocrLoading=null;throw e});return ocrLoading}
function customForm(f=null,name=''){const el=$('nutCustom');if(!el)return;el.innerHTML='<div class="nutMeal"><h3>'+(f?'编辑食物档案':'建立食物档案')+'</h3>'+field('食物名称','nutCName','text',f?.name||name,'maxlength="160"')+'<div class="nutGrid"><label>分类<select id="nutCCat">'+opts(CATEGORIES,f?.cat||(name?'补剂':'自定义'))+'</select></label><label>状态<select id="nutCState">'+opts(['成品','生重','熟重','干重','粉剂','酒液'],f?.state|| (name?'粉剂':'成品'))+'</select></label><label>营养数据计量单位<select id="nutCBasis">'+opts(['g','ml'],f?.basis||'g')+'</select></label>'+nfield('标签对应份量（如100g或30g）','nutCAmount',100)+nfield('热量 kcal（可空）','nutCK',f?.n.k??'')+nfield('蛋白质 g','nutCP',f?.n.p??'')+nfield('碳水 g','nutCC',f?.n.c??'')+nfield('脂肪 g','nutCF',f?.n.f??'')+nfield('酒精 g（选填）','nutCA',f?.n.a??0)+'<label>常用单位<select id="nutCUnit">'+opts(['份','勺','个','碗','杯','片','根','只','罐','盒','瓶','块'],f?.unit&&f.unit!==f.basis?f.unit:name?'勺':'份')+'</select></label>'+nfield('每常用单位实际份量（g/ml）','nutCSize',f?defaultSize(state,f,f.unit):name?'':100)+'</div><label style="margin:10px 0"><input id="nutCLabel" type="checkbox" style="width:auto" '+(f&&!f.estimated||name?'checked':'')+'> 按实际包装标签录入</label><button id="nutCSave" class="nutPrimary nutBtnFull">保存食物档案</button><div class="nutMuted">档案更新只用于之后录入，已保存的历史饮食不会变化。</div></div>';
 $('nutCSave').onclick=()=>{const nm=$('nutCName').value.trim(),basis=$('nutCBasis').value,amount=num($('nutCAmount').value,.001,5000),size=num($('nutCSize').value,.001,5000),u=$('nutCUnit').value,n=nutrition({k:$('nutCK').value,p:$('nutCP').value,c:$('nutCC').value,f:$('nutCF').value,a:$('nutCA').value||0});if(!nm||!amount||!size||!n){message('请填写食物名称、标签份量、三大营养素和常用份量。',true);return}const id=f?.id||uid(),record=cleanFood({id,name:nm,cat:$('nutCCat').value,basis,state:$('nutCState').value,n:scale(n,100/amount),units:{...(f?.basis===basis?f.units:{}),[basis]:1,[u]:size},unit:u,alias:f?.alias||[],source:$('nutCLabel').checked?SOURCES.label:SOURCES.manual,estimated:!$('nutCLabel').checked,updatedAt:Date.now()});if(!record){message('营养档案数值异常，请核对标签单位及份量。',true);return}if(change(s=>{s.foods[id]=record;delete s.portions[id]},'食物档案已保存。')){selectedFood=id;openMode('food')}};
}
function applyLabel(p){if(p.ambiguous){$('nutOCRStatus').textContent='检测到每100g和每份两个口径，请选择同一列数值手填，避免混算。';return}if(p.amount!=null){$('nutCAmount').value=p.amount;$('nutCSize').value=p.amount}if(p.basis)$('nutCBasis').value=p.basis;for(const [k,id] of [['k','nutCK'],['p','nutCP'],['c','nutCC'],['f','nutCF']])if(p[k]!=null)$(id).value=p[k];$('nutCLabel').checked=true;$('nutOCRStatus').textContent='已提取可辨认的数值；请核对原标签、单位和份量，缺失项手填后保存。'}
function renderMeals(){const el=$('nutMeals'),d=dayFor(state,date);if(!d.entries.length){el.innerHTML='<div class="nutMuted">尚无饮食记录。</div>';return}el.innerHTML=MEALS.map((m,i)=>{const es=d.entries.filter(e=>e.meal===m);if(!es.length)return '';return '<section class="nutMeal"><div class="nutSpread"><strong>'+m+'</strong><span class="nutMuted">'+fmt(sum(es).k,'k')+' kcal</span></div><div class="nutMuted">'+esc(nums(sum(es)))+'</div>'+es.map(e=>'<div class="nutItem"><div class="nutSpread"><strong>'+esc(e.name)+'</strong><span>'+fmt(e.n.k,'k')+' kcal</span></div><div class="nutMuted">'+esc(e.qty+' '+e.unit+(e.size&&e.basis&&e.unit!==e.basis?' · '+fmt(e.qty*e.size,'p')+e.basis:''))+' · 蛋白 '+fmt(e.n.p,'p')+'g / 碳水 '+fmt(e.n.c,'c')+'g / 脂肪 '+fmt(e.n.f,'f')+'g'+(e.estimated?' · 估算':'')+'</div><details><summary style="font-size:.8rem">数据来源</summary><div class="nutMuted">'+esc(e.source)+(e.n.a?' · 酒精 '+fmt(e.n.a,'p')+'g':'')+'</div></details><div class="nutRow"><button data-edit="'+esc(e.id)+'">编辑</button><button class="nutDanger" data-del="'+esc(e.id)+'">删除</button></div></div>').join('')+'<details style="margin:8px 0"><summary>复制此餐</summary><div class="nutGrid"><label>目标日期<input id="nutCopyDate'+i+'" type="date" value="'+today()+'" max="'+today()+'"></label><label>目标餐次<select id="nutCopyMeal'+i+'">'+opts(MEALS,m)+'</select></label></div><button data-copy="'+i+'" class="nutBtnFull">复制到指定餐次</button></details></section>'}).join('');
 el.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editing=d.entries.find(e=>e.id===b.dataset.edit);openMode('manual');$('nutEditor').scrollIntoView({block:'center',behavior:'smooth'})});
 el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const e=d.entries.find(e=>e.id===b.dataset.del),ds=date;if(!e)return;const now=Date.now();if(change(s=>{const day=s.days[ds];day.entries=day.entries.filter(x=>x.id!==e.id);day.deleted[e.id]=now;day.updatedAt=now;day.complete=false},'已删除饮食记录。')){undo={date:ds,e};renderUndo()}});
 el.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.copy),to=$('nutCopyDate'+i).value,m=$('nutCopyMeal'+i).value;change(s=>copyMeal(s,date,MEALS[i],to,m)>0,'餐次已复制至 '+to+' '+m+'。')});
 renderUndo();
}
function renderUndo(){if(!$('nutUndo'))return;$('nutUndo').innerHTML=undo&&undo.date===date?'<button id="nutUndoButton" style="margin-top:10px">撤销上次删除</button>':'';if($('nutUndoButton'))$('nutUndoButton').onclick=()=>{const e={...undo.e,updatedAt:Math.max(Date.now(),(state.days[date]?.deleted[undo.e.id]||0)+1)};if(change(s=>addEntries(s,date,[e]),'已恢复记录。')){undo=null;renderUndo()}}}
function renderAdvice(g,total,d){const el=$('nutAdvice');el.innerHTML='<h3>营养建议</h3>';if(!d.entries.length){el.innerHTML+='<div class="nutMuted">先记录当天饮食，再根据实际差额提供建议。</div>';return}if(d.complete){el.innerHTML+='<div class="nutMuted">全天记录已完整。以连续多天摄入和体重趋势为参考，不必为单日差额强行补食。</div>';return}const s=suggestion(g,total);if(!s){el.innerHTML+='<div class="nutMuted">'+(total.k>=g.k?'当天热量已达到目标；不必为单项数值强行补食。':'暂无适合当前差额的简单组合，可继续正常饮食。')+'</div>';return}const names=s.items.map(x=>BASE.get(x.id).name+' '+x.amount+'g').join('、');el.innerHTML+='<div class="nutNote">可考虑：'+esc(names)+'。清淡烹调，按实际食欲调整。<div class="nutMuted" style="margin-top:6px">预计补充：'+esc(nums(s.n))+'<br>预计全天：'+esc(nums(sum([total,s.n])))+'</div></div><div class="nutMuted">普通食物估算，仅作参考，不自动添加记录。</div>'}
function renderHistory(){if(!built||!$('nutHistory').open)return;const ds=Object.keys(state.days).filter(d=>state.days[d].entries.length).sort().reverse();$('nutHistoryList').innerHTML=ds.length?ds.map(d=>'<div class="nutItem nutSpread"><div><strong>'+d+'</strong><div class="nutMuted">'+(dayType(state.days[d],d,trainingDates)==='train'?'训练日':'休息日')+' · '+fmt(sum(state.days[d].entries).k,'k')+' kcal · '+state.days[d].entries.length+'项</div></div><button data-date="'+d+'">查看</button></div>').join(''):'<div class="nutMuted">尚无历史饮食。</div>';$('nutHistoryList').querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{setDate(b.dataset.date);$('nutritionPage').scrollIntoView({behavior:'smooth',block:'start'})})}
function renderGoals(){const t=targetsAt(state,today());$('nutGoals').innerHTML='<div class="nutMuted">设置从今天起适用的目标；已记录日保留原快照。</div>'+['train','rest'].map(type=>'<h3 style="margin-top:12px">'+(type==='train'?'训练日':'休息日')+'</h3><div class="nutGrid">'+METRICS.map(([k,l,u])=>nfield(l+' '+u,'nutG'+type+k,t[type][k])).join('')+'</div>').join('')+'<button id="nutGSave" class="nutPrimary nutBtnFull">保存以后目标</button>';$('nutGSave').onclick=()=>{const target={};for(const type of ['train','rest'])target[type]=Object.fromEntries(METRICS.map(([k])=>[k,$('nutG'+type+k).value]));const clean=cleanTargets(target);if(!clean){message('目标无效，请检查数据。',true);return}if(change(s=>{const now=Date.now();s.goals=s.goals.filter(x=>x.date!==today());s.goals.push({date:today(),targets:clean,updatedAt:now});s.goals.sort((a,b)=>a.date.localeCompare(b.date));return true},'营养目标已保存；已有饮食日期保持原值。'))renderGoals()}}
function renderStats(){if(!built||!$('nutStats').open)return;const range=$('nutRange').value;let days=range==='month'?[...Array(Number(date.slice(8,10)))].map((_,i)=>date.slice(0,8)+String(i+1).padStart(2,'0')):Array.from({length:Number(range)},(_,i)=>shift(date,i-Number(range)+1));if(range==='month'&&date.slice(0,7)!==today().slice(0,7)){const end=new Date(Number(date.slice(0,4)),Number(date.slice(5,7)),0).getDate();days=Array.from({length:end},(_,i)=>date.slice(0,8)+String(i+1).padStart(2,'0'))}
 const st=stats(state,days,trainingDates),tr=trend14(state,date,trainingDates,measurements,prDates);const avgBlock=(v)=>METRICS.map(([k,l,u])=>small(l,fmt(v?.[k],k)+' '+u)).join('');
 $('nutStatsBody').innerHTML='<div class="nutMuted" style="margin:10px 0">已记录 '+st.days+' 天 · 缺失 '+st.missing+' 天 · 完整 '+st.complete+' 天。缺失不计入平均；部分记录可能低估实际摄入。</div><div class="nutFour">'+avgBlock(st.avg)+'</div><h3 style="margin-top:15px">目标达成率</h3><div class="nutFour">'+METRICS.map(([k,l])=>small(l,st.rate[k]==null?'—':Math.round(st.rate[k]*100)+'%')).join('')+'</div><div class="nutMuted">达到或超过目标的已记录天数比例，超出不代表更好。</div><h3 style="margin-top:15px">训练日 vs 休息日</h3><div class="nutGrid"><div><div class="nutMuted">训练日 '+st.trainDays+'天</div>'+avgBlock(st.train)+'</div><div><div class="nutMuted">休息日 '+st.restDays+'天</div>'+avgBlock(st.rest)+'</div></div><h3 style="margin-top:15px">近14天 · 热量与体重</h3><div class="nutChartRow nutMuted"><span>日期</span><span>热量</span><span>kcal</span><span>kg</span></div>'+tr.dates.map(d=>{const r=state.days[d],k=r?.entries.length?sum(r.entries).k:null,w=measurements.weight.find(x=>x.date===d)?.value;return '<div class="nutChartRow"><span>'+d.slice(5)+'</span><div class="nutTrack"><i style="width:'+(k==null?0:Math.min(100,k/Math.max(3200,...tr.dates.map(x=>sum(state.days[x]?.entries||[]).k))*100))+'%"></i></div><span>'+fmt(k,'k')+'</span><span>'+fmt(w,'p')+'</span></div>'}).join('')+'<div class="nutGrid" style="margin-top:10px">'+small('两周周均体重差',tr.delta==null?'样本不足':(tr.delta>0?'+':'')+tr.delta+' kg')+small('腰围变化',tr.waistDelta==null?'样本不足':tr.waistDelta+' cm')+small('正式PR突破',tr.pr+' 次')+small('完整饮食',tr.st.complete+'/14 天')+'</div><div class="nutNote">'+esc(tr.advice)+'</div><div class="nutMuted">至少10天完整记录、每周3次体重后才生成调整提示；体重及腰围读取现有记录。</div>';
}
root.fitnessNutritionExport=()=>cp(state);
root.fitnessNutritionImport=incoming=>{if(!obj(incoming)||incoming.version!==1||!obj(incoming.days))return false;const okay=write(mergeState(state,incoming));if(okay&&built){renderGoals();renderDay();openMode(mode)}return okay};
root.fitnessNutritionOpen=()=>{if(!built)mount();if(!built)return;bridge();renderDay();refreshBody()};
root.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&& !storageError)try{const x=JSON.parse(e.newValue);if(x.version===1){state=normalize(x);if(built)renderDay()}}catch(err){}});
})(typeof window==='object'?window:globalThis);
