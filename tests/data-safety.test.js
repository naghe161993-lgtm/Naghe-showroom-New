// يشغّل main.js الحقيقي داخل بيئة متصفح وهمية
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const code=fs.readFileSync(path.join(__dirname,'../www/main.js'),'utf8');
function stub(){const t=function(){};const c=new Map();return new Proxy(t,{get(_,k){if(c.has(k))return c.get(k);if(k===Symbol.toPrimitive)return()=>'';if(k==='then')return undefined;if(k===Symbol.iterator)return[][Symbol.iterator].bind([]);if(k==='length')return 0;const v=stub();c.set(k,v);return v},set(_,k,v){c.set(k,v);return true},apply:()=>stub(),construct:()=>stub()})}
function boot(raw){const store=new Map(raw===undefined?[]:[['nageh_installments_v1',raw]]);
const ls={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const g={console:{log(){},warn(){},info(){},error(){}},localStorage:ls,sessionStorage:ls,document:stub(),navigator:{onLine:true,userAgent:''},indexedDB:stub(),crypto:globalThis.crypto,structuredClone:x=>x===undefined?x:JSON.parse(JSON.stringify(x)),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},MutationObserver:class{observe(){}},TextEncoder,URL,Blob,addEventListener(){},removeEventListener(){},matchMedia:()=>stub(),requestAnimationFrame:()=>0,history:stub(),location:stub(),scrollTo(){},Image:stub()};
g.window=g;vm.createContext(g);vm.runInContext(code,g);return{run:s=>vm.runInContext(s,g),store}}
const seed={customers:[{id:'c1',name:'ع'}],products:[{id:'p1',name:'م',qty:0}],productUnits:[{id:'u1',productId:'p1',status:'sold',stockCounted:true,soldTo:'ع',salePrice:100,linkedContractId:'k1'}],
contracts:[{id:'k1',customer:'c1',unitId:'u1',item:'م',total:100,advance:20,shares:[],installments:[{id:'i1',amount:80,payments:[{id:'y1',amount:30}]}]}],
cashMoves:[{id:'a',type:'in',amount:20,sourceType:'contractAdvance',sourceId:'k1'},{id:'b',type:'in',amount:30,sourceType:'contractPayment',sourceId:'y1'},{id:'m',type:'in',amount:5}],trash:[{id:'t',type:'cashMove',detail:{}}]};
const a=boot(JSON.stringify(seed));const bal=()=>a.run("db.cashMoves.reduce((t,v)=>t+v.amount,0)"),unit=()=>a.run("db.productUnits[0].status");
a.run("deleteRecord('contracts','k1')");assert.strictEqual(bal(),5);assert.strictEqual(unit(),'available');assert.strictEqual(a.run("db.products[0].qty"),1);
a.run("restore('k1')");assert.strictEqual(bal(),55);assert.strictEqual(unit(),'sold');assert.strictEqual(a.run("db.contracts.length"),1);assert.strictEqual(a.run("db.products[0].qty"),0);
a.run("deleteRecord('contracts','k1');db.productUnits[0].status='sold';restore('k1')");assert.strictEqual(a.run("db.contracts.length"),0,'لا استرجاع لوحدة بيعت مجدداً');
a.run("db.productUnits[0].status='available';purge('k1')");assert.strictEqual(bal(),5);assert.strictEqual(a.run("db.trash.length"),1);
const b=boot('{"customers":[');assert.strictEqual(b.run('dbLoadFailed'),true);assert.strictEqual(b.run('save()'),false);assert.strictEqual(b.store.get('nageh_installments_v1'),'{"customers":[');assert.strictEqual(b.store.get('nageh_corrupt_copy_v1'),'{"customers":[');
b.run("window.nagehSetDB({customers:[{id:'z'}]})");assert.strictEqual(b.run('dbLoadFailed'),false);assert.strictEqual(b.run('save()'),true);
assert.strictEqual(boot().run('dbLoadFailed'),false);
console.log('Data safety behaviour tests passed.');
