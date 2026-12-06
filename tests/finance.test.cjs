const assert=require('node:assert/strict');
const {MODEL_DEFAULTS,normalizeModel,calculateModel}=require('../finance.js');
const base=calculateModel(MODEL_DEFAULTS);
assert.deepEqual(base,{revenue:84000,material:16800,tax:3360,fixed:22000,beforeTax:45200,balance:41840,breakEven:9,hours:72,annualRevenue:1008000,overNpdLimit:false});
assert.equal(calculateModel({...MODEL_DEFAULTS,taxRate:6}).balance,40160);
const zero=calculateModel({...MODEL_DEFAULTS,visits:0});
assert.equal(zero.revenue,0);assert.equal(zero.tax,0);assert.equal(zero.material,0);assert.equal(zero.balance,-22000);
assert.equal(calculateModel({...MODEL_DEFAULTS,rent:0,other:0}).breakEven,0);
assert.equal(calculateModel({...MODEL_DEFAULTS,visits:5,ticket:1500,material:45,rent:40000,other:20000}).balance,-56175);
assert.equal(calculateModel({...MODEL_DEFAULTS,visits:40,ticket:5000}).overNpdLimit,false);
assert.equal(calculateModel({...MODEL_DEFAULTS,visits:41,ticket:5000}).overNpdLimit,true);
assert.equal(calculateModel({...MODEL_DEFAULTS,visits:60,ticket:7000,hours:8}).hours,480);
for(const bad of [null,undefined,{},[],{visits:NaN,ticket:Infinity,material:-5,rent:'15000',other:999999,taxRate:0,hours:null}])assert.deepEqual(normalizeModel(bad),MODEL_DEFAULTS);
assert.equal(normalizeModel({...MODEL_DEFAULTS,visits:24.4,ticket:3549,hours:3.26}).visits,24);
assert.equal(normalizeModel({...MODEL_DEFAULTS,visits:24.4,ticket:3549,hours:3.26}).ticket,3500);
assert.equal(normalizeModel({...MODEL_DEFAULTS,hours:3.26}).hours,3.5);
let scenarios=0;
for(const taxRate of [4,6])for(const ticket of [1500,3500,7000])for(const material of [5,20,45])for(const rent of [0,15000,40000])for(const other of [0,7000,20000])for(const visits of [0,5,24,60]){
 const m={visits,ticket,material,rent,other,taxRate,hours:3};const x=calculateModel(m);
 const revenue=visits*ticket,materialCost=revenue*material/100,tax=revenue*taxRate/100;
 assert.equal(x.balance,revenue-materialCost-tax-rent-other);
 assert.equal(x.balance,x.beforeTax-x.tax);
 const netAt=n=>n*ticket*(100-material-taxRate)/100-rent-other;
 assert.ok(netAt(x.breakEven)>=0);
 if(x.breakEven>0)assert.ok(netAt(x.breakEven-1)<0);
 assert.ok(Object.values(x).every(v=>typeof v==='boolean'||Number.isFinite(v)));
 scenarios++;
}
console.log(`Passed ${scenarios} scenarios + zero revenue, losses, NPD limit, input validation and migration checks.`);
