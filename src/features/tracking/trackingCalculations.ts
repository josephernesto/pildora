export const weeklyAndMonthly = (taken:number,total:number)=>({weekly: total?Math.round((taken/total)*100):0, monthly: total?Math.round((taken/total)*100):0});
