// اختبار تقسيم الأقساط وتواريخها بأرقام فعلية
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'../src/03-contracts.js'),'utf8');
const fn=n=>{const i=src.indexOf(`function ${n}(`),j=src.indexOf('\n}',i);return src.slice(i,j+2)};
const ctx={N:x=>Number(x)||0,r:x=>Math.round((x+Number.EPSILON)*100)/100,uid:()=>'x',today:()=>'2027-01-01',unit:1,draft:null};
ctx.S=()=>({round:ctx.unit});vm.createContext(ctx);vm.runInContext(fn('addDate')+fn('calcPlan'),ctx);
for(const unit of [1,5,10,50])for(const total of [100,999.5,7350,33333.33])for(const advance of [0,50])for(const count of [1,3,12,60])for(const mode of ['count','amount']){
  ctx.unit=unit;ctx.draft={total,advance,mode,count,amount:ctx.r((total-advance)/count),period:'monthly',repeat:1,first:'2027-01-31'};
  const a=ctx.calcPlan(),sum=ctx.r(a.reduce((t,i)=>t+i.amount,0));
  assert.strictEqual(sum,ctx.r(total-advance));assert(a.every(i=>i.amount>0));
}
assert.strictEqual(ctx.addDate('2027-01-31','monthly',1),'2027-02-28');
assert.strictEqual(ctx.addDate('2027-01-31','monthly',13),'2028-02-29');
console.log('Installment plan tests passed.');
