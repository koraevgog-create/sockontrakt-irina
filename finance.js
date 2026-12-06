// Pure monthly scenario model. Amounts are in rubles, percentage rates in percent.
const MODEL_DEFAULTS=Object.freeze({visits:24,ticket:3500,material:20,rent:15000,other:7000,taxRate:4,hours:3});
const MODEL_BOUNDS=Object.freeze({visits:[0,60,1],ticket:[1500,7000,100],material:[5,45,1],rent:[0,40000,1000],other:[0,20000,500],hours:[1,8,.5]});
function normalizeModel(input={}){
 const result={...MODEL_DEFAULTS};
 for(const [key,[min,max,step]] of Object.entries(MODEL_BOUNDS)){
  const value=input?.[key];
  if(typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max)result[key]=min+Math.round((value-min)/step)*step;
 }
 result.taxRate=input?.taxRate===6?6:4;
 return result;
}
function calculateModel(input){
 const m=normalizeModel(input),revenue=m.visits*m.ticket;
 const material=Math.round(revenue*m.material/100),tax=Math.round(revenue*m.taxRate/100);
 const fixed=m.rent+m.other,beforeTax=revenue-material-fixed;
 // Integer percentage numerator avoids floating point ceilings at exact boundaries.
 const breakEven=Math.ceil(fixed*100/(m.ticket*(100-m.material-m.taxRate)));
 return {revenue,material,tax,fixed,beforeTax,balance:beforeTax-tax,breakEven,hours:m.visits*m.hours,annualRevenue:revenue*12,overNpdLimit:revenue*12>2400000};
}
if(typeof module!=='undefined')module.exports={MODEL_DEFAULTS,normalizeModel,calculateModel};
