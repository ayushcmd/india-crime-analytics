// UI translations only; canonical data identifiers never change.
const stateNames={
  "All India": "सम्पूर्ण भारत",
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  "Assam": "असम",
  "Bihar": "बिहार",
  "Chhattisgarh": "छत्तीसगढ़",
  "Goa": "गोवा",
  "Gujarat": "गुजरात",
  "Haryana": "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jharkhand": "झारखंड",
  "Karnataka": "कर्नाटक",
  "Kerala": "केरल",
  "Madhya Pradesh": "मध्य प्रदेश",
  "Maharashtra": "महाराष्ट्र",
  "Manipur": "मणिपुर",
  "Meghalaya": "मेघालय",
  "Mizoram": "मिज़ोरम",
  "Nagaland": "नागालैंड",
  "Odisha": "ओडिशा",
  "Punjab": "पंजाब",
  "Rajasthan": "राजस्थान",
  "Sikkim": "सिक्किम",
  "Tamil Nadu": "तमिलनाडु",
  "Telangana": "तेलंगाना",
  "Tripura": "त्रिपुरा",
  "Uttar Pradesh": "उत्तर प्रदेश",
  "Uttarakhand": "उत्तराखंड",
  "West Bengal": "पश्चिम बंगाल",
  "Andaman & Nicobar Islands": "अंडमान और निकोबार द्वीपसमूह",
  "Chandigarh": "चंडीगढ़",
  "Dadra & Nagar Haveli and Daman & Diu": "दादरा और नगर हवेली और दमन और दीव",
  "Delhi": "दिल्ली",
  "Jammu & Kashmir": "जम्मू और कश्मीर",
  "Ladakh": "लद्दाख",
  "Lakshadweep": "लक्षद्वीप",
  "Puducherry": "पुदुचेरी"
}
const metricNames={
  "total": "दर्ज साइबर अपराध के सभी मामले",
  "Fraud": "धोखाधड़ी (Fraud)",
  "Cheating": "छल (Cheating)",
  "Data theft": "डेटा की चोरी",
  "Organized cyber crimes": "संगठित साइबर अपराध"
}
export const translate=(language,en,hi)=>language==='hi'?hi:en
export const stateLabel=(name,language)=>language==='hi'?(stateNames[name]??name):name
export const metricLabel=(name,language)=>language==='hi'?(metricNames[name]??name):name==='total'?'All registered cybercrime cases':name
