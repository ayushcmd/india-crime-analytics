// LGD state codes cross-checked against https://dilrmp.gov.in/dilrmpold/dashboard/state-list-dashboard (not district codes). Keep aliases explicit, never fuzzy-match.
const entries=[
 ['01','Jammu & Kashmir',['Jammu and Kashmir']],['02','Himachal Pradesh',[]],['03','Punjab',[]],['04','Chandigarh',[]],['05','Uttarakhand',['Uttaranchal']],['06','Haryana',[]],['07','Delhi',['NCT of Delhi','National Capital Territory of Delhi']],['08','Rajasthan',[]],['09','Uttar Pradesh',[]],['10','Bihar',[]],['11','Sikkim',[]],['12','Arunachal Pradesh',[]],['13','Nagaland',[]],['14','Manipur',[]],['15','Mizoram',[]],['16','Tripura',[]],['17','Meghalaya',[]],['18','Assam',[]],['19','West Bengal',[]],['20','Jharkhand',[]],['21','Odisha',['Orissa']],['22','Chhattisgarh',[]],['23','Madhya Pradesh',[]],['24','Gujarat',[]],['38','Dadra & Nagar Haveli and Daman & Diu',['Dadra and Nagar Haveli and Daman and Diu','The Dadra and Nagar Haveli and Daman and Diu','Dadra & Nagar Haveli & Daman & Diu']],['27','Maharashtra',[]],['29','Karnataka',[]],['30','Goa',[]],['31','Lakshadweep',[]],['32','Kerala',[]],['33','Tamil Nadu',['Tamilnadu']],['34','Puducherry',['Pondicherry']],['35','Andaman & Nicobar Islands',['Andaman and Nicobar Islands','A & N Islands']],['36','Telangana',[]],['37','Ladakh',[]],['28','Andhra Pradesh',[]]
]
export const jurisdictions=entries.map(([code,name,aliases])=>({code,name,aliases}))
const normalize=value=>typeof value==='string'?value.trim().replace(/\s+/g,' ').toLowerCase():''
const names=new Map(jurisdictions.flatMap(j=>[j.name,...j.aliases].map(name=>[normalize(name),j])))
export function resolveState(name,code){
 const byName=names.get(normalize(name))
 if(code===undefined||code===null||code==='')return byName??null
 const normalized=typeof code==='number'&&Number.isInteger(code)?String(code).padStart(2,'0'):typeof code==='string'&&/^\d{1,2}$/.test(code)?code.padStart(2,'0'):null
 const byCode=jurisdictions.find(j=>j.code===normalized)
 // A conflicting code/name must never silently select another jurisdiction.
 return byCode&&byName&&byCode.code===byName.code?byCode:null
}
