// Stable application IDs; original five are retained for compatibility.
const entries = [
 ['Maharashtra','MH'],['Delhi','DL'],['Karnataka','KA'],['Tamil Nadu','TN'],['Uttar Pradesh','UP'],
 ['Andhra Pradesh','AP'],['Arunachal Pradesh','AR'],['Assam','AS'],['Bihar','BR'],['Chhattisgarh','CG'],
 ['Goa','GA'],['Gujarat','GJ'],['Haryana','HR'],['Himachal Pradesh','HP'],['Jharkhand','JH'],['Kerala','KL'],
 ['Madhya Pradesh','MP'],['Manipur','MN'],['Meghalaya','ML'],['Mizoram','MZ'],['Nagaland','NL'],['Odisha','OD'],
 ['Punjab','PB'],['Rajasthan','RJ'],['Sikkim','SK'],['Telangana','TS'],['Tripura','TR'],['Uttarakhand','UK'],
 ['West Bengal','WB'],['Jammu & Kashmir','JK'],['Ladakh','LA'],['Chandigarh','CH'],['Puducherry','PY'],
 ['Lakshadweep','LD'],['Andaman & Nicobar Islands','AN'],['Dadra & Nagar Haveli and Daman & Diu','DH']
];
const uts=new Set(['DL','JK','LA','CH','PY','LD','AN','DH']);
const states=entries.map(([name,code],i)=>({id:i+1,name,code,type:uts.has(code)?'union territory':'state'}));
const historical=[
 {name:'Jammu & Kashmir',code:'JK',type:'state',validUntil:'2019-10-30'},
 {name:'Jammu & Kashmir',code:'JK',type:'union territory',validFrom:'2019-10-31'},
 {name:'Ladakh',code:'LA',type:'union territory',validFrom:'2019-10-31'},
 {name:'Dadra & Nagar Haveli',code:'DN',type:'union territory',validUntil:'2020-01-25'},
 {name:'Daman & Diu',code:'DD',type:'union territory',validUntil:'2020-01-25'},
 {name:'Dadra & Nagar Haveli and Daman & Diu',code:'DH',type:'union territory',validFrom:'2020-01-26'},
];
module.exports={states,historical};
