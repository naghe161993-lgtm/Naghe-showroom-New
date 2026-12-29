const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../src/99-notifications.js'),'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(src,ctx);
const plan=ctx.planDueNotifications;
const opt={alerts:true,due:true,late:true,before:true,beforeDays:2,group:true,time:'09:00'};
const now=new Date(2026,11,29,8,0),rows=[{date:'2027-01-02',name:'أ',amount:'100'}];
const a=plan(rows,opt,now);
assert.strictEqual(a[0].at.getDate(),31);               // قبل الموعد بيومين
assert(a[0].body.includes('قريباً'));
assert(a[1].body.includes('اليوم'));
assert(a[2].body.includes('متأخرة'));
assert.strictEqual(plan(rows,{...opt,alerts:false},now).length,0);
assert.strictEqual(plan([],opt,now).length,0);
const many=Array.from({length:200},()=>({date:'2026-12-29',name:'ب',amount:'1'}));
assert.strictEqual(plan(many,{...opt,group:false},now).length,60);
assert(plan(many,opt,new Date(2026,11,29,10,0))[0].at.getDate()===30); // فات وقت اليوم
console.log('Due notification planning tests passed.');
