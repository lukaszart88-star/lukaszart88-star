function estimate({volume,minutes,costPerHour,automatedShare,monthlyCost,setupCost}){
  const fields={volume:[volume,1e7],minutes:[minutes,1440],costPerHour:[costPerHour,1e5],automatedShare:[automatedShare,100],monthlyCost:[monthlyCost,1e9],setupCost:[setupCost,1e9]};
  for(const [name,[value,max]] of Object.entries(fields)) if(typeof value!=="number"||!Number.isFinite(value)||value<0||value>max)throw new Error("Invalid "+name+" (0–"+max+")");
  const hours=volume*minutes/60*automatedShare/100;
  const gross=hours*costPerHour;
  const net=gross-monthlyCost;
  return {hoursReleased:hours,grossLaborValue:gross,netMonthlyValue:net,firstYearValue:12*net-setupCost,paybackMonths:net>0?setupCost/net:null};
}
export {estimate};
