export interface PortalInfo {
  url: string;
  name: string;
  classification: string;
}

export const PORTAL_CLASSIFICATIONS = {
  1: { en: "National Government Portal", hi: "राष्ट्रीय सरकारी पोर्टल" },
  2: { en: "State Government Portal", hi: "राज्य सरकारी पोर्टल" },
  3: { en: "Department Website", hi: "विभागीय वेबसाइट" },
  4: { en: "ServicePlus Portal", hi: "सर्विसप्लस पोर्टल" },
  5: { en: "RTPS Portal", hi: "आरटीपीएस पोर्टल" },
  6: { en: "eDistrict Portal", hi: "ई-डिस्ट्रिक्ट पोर्टल" }
};

export const STATE_OPTIONS = [
  { id: "national", name: { en: "All India", hi: "अखिल भारतीय" } },
  { id: "andhra_pradesh", name: { en: "Andhra Pradesh", hi: "आंध्र प्रदेश" } },
  { id: "arunachal_pradesh", name: { en: "Arunachal Pradesh", hi: "अरुणाचल प्रदेश" } },
  { id: "assam", name: { en: "Assam", hi: "असम" } },
  { id: "bihar", name: { en: "Bihar", hi: "बिहार" } },
  { id: "chhattisgarh", name: { en: "Chhattisgarh", hi: "छत्तीसगढ़" } },
  { id: "goa", name: { en: "Goa", hi: "गोवा" } },
  { id: "gujarat", name: { en: "Gujarat", hi: "गुजरात" } },
  { id: "haryana", name: { en: "Haryana", hi: "हरियाणा" } },
  { id: "himachal_pradesh", name: { en: "Himachal Pradesh", hi: "हिमाचल प्रदेश" } },
  { id: "jharkhand", name: { en: "Jharkhand", hi: "झारखंड" } },
  { id: "karnataka", name: { en: "Karnataka", hi: "कर्नाटक" } },
  { id: "kerala", name: { en: "Kerala", hi: "केरल" } },
  { id: "madhya_pradesh", name: { en: "Madhya Pradesh", hi: "मध्य प्रदेश" } },
  { id: "maharashtra", name: { en: "Maharashtra", hi: "महाराष्ट्र" } },
  { id: "manipur", name: { en: "Manipur", hi: "मणिपुर" } },
  { id: "meghalaya", name: { en: "Meghalaya", hi: "मेघालय" } },
  { id: "mizoram", name: { en: "Mizoram", hi: "मिज़ोरम" } },
  { id: "nagaland", name: { en: "Nagaland", hi: "नागालैंड" } },
  { id: "odisha", name: { en: "Odisha", hi: "ओडिशा" } },
  { id: "punjab", name: { en: "Punjab", hi: "पंजाब" } },
  { id: "rajasthan", name: { en: "Rajasthan", hi: "राजस्थान" } },
  { id: "sikkim", name: { en: "Sikkim", hi: "सिक्किम" } },
  { id: "tamil_nadu", name: { en: "Tamil Nadu", hi: "तमिलनाडु" } },
  { id: "telangana", name: { en: "Telangana", hi: "तेलंगाना" } },
  { id: "tripura", name: { en: "Tripura", hi: "त्रिपुरा" } },
  { id: "uttar_pradesh", name: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" } },
  { id: "uttarakhand", name: { en: "Uttarakhand", hi: "उत्तराखंड" } },
  { id: "west_bengal", name: { en: "West Bengal", hi: "पश्चिम बंगाल" } },
  // UTs
  { id: "andaman_nicobar", name: { en: "Andaman and Nicobar Islands", hi: "अंडमान और निकोबार द्वीप समूह" } },
  { id: "chandigarh", name: { en: "Chandigarh", hi: "चंडीगढ़" } },
  { id: "dadra_nagar_haveli_daman_diu", name: { en: "Dadra and Nagar Haveli and Daman and Diu", hi: "दादरा और नगर हवेली और दमन और दीव" } },
  { id: "delhi", name: { en: "Delhi", hi: "दिल्ली" } },
  { id: "jammu_kashmir", name: { en: "Jammu and Kashmir", hi: "जम्मू और कश्मीर" } },
  { id: "ladakh", name: { en: "Ladakh", hi: "लद्दाख" } },
  { id: "lakshadweep", name: { en: "Lakshadweep", hi: "लक्षद्वीप" } },
  { id: "puducherry", name: { en: "Puducherry", hi: "पुडुचेरी" } }
];

// Complete official-only portal directory mapping
const PORTAL_DIRECTORY: Record<string, Record<string, PortalInfo>> = {
  "income-certificate": {
    national: { url: "https://serviceonline.gov.in", name: "ServicePlus Portal", classification: "ServicePlus Portal" },
    delhi: { url: "https://edistrict.delhigovt.nic.in", name: "Delhi e-District Portal", classification: "eDistrict Portal" },
    up: { url: "https://edistrict.up.gov.in", name: "UP e-District Portal", classification: "eDistrict Portal" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://serviceonline.bihar.gov.in", name: "Bihar RTPS Portal", classification: "RTPS Portal" },
    rajasthan: { url: "https://sso.rajasthan.gov.in", name: "Rajasthan Single Sign-On", classification: "State Government Portal" }
  },
  "birth-certificate": {
    national: { url: "https://crsorgi.gov.in", name: "Civil Registration System (ORGI)", classification: "National Government Portal" },
    delhi: { url: "https://edistrict.delhigovt.nic.in", name: "Delhi e-District Portal", classification: "eDistrict Portal" },
    up: { url: "https://edistrict.up.gov.in", name: "UP e-District Portal", classification: "eDistrict Portal" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://serviceonline.bihar.gov.in", name: "Bihar RTPS Portal", classification: "RTPS Portal" },
    rajasthan: { url: "https://pehchan.raj.nic.in", name: "Pehchan Birth Registration Portal", classification: "Department Website" }
  },
  "death-certificate": {
    national: { url: "https://crsorgi.gov.in", name: "Civil Registration System (ORGI)", classification: "National Government Portal" },
    delhi: { url: "https://edistrict.delhigovt.nic.in", name: "Delhi e-District Portal", classification: "eDistrict Portal" },
    up: { url: "https://edistrict.up.gov.in", name: "UP e-District Portal", classification: "eDistrict Portal" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://serviceonline.bihar.gov.in", name: "Bihar RTPS Portal", classification: "RTPS Portal" },
    rajasthan: { url: "https://pehchan.raj.nic.in", name: "Pehchan Death Registration Portal", classification: "Department Website" }
  },
  "caste-certificate": {
    national: { url: "https://serviceonline.gov.in", name: "ServicePlus Portal", classification: "ServicePlus Portal" },
    delhi: { url: "https://edistrict.delhigovt.nic.in", name: "Delhi e-District Portal", classification: "eDistrict Portal" },
    up: { url: "https://edistrict.up.gov.in", name: "UP e-District Portal", classification: "eDistrict Portal" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://serviceonline.bihar.gov.in", name: "Bihar RTPS Portal", classification: "RTPS Portal" },
    rajasthan: { url: "https://sso.rajasthan.gov.in", name: "Rajasthan Single Sign-On", classification: "State Government Portal" }
  },
  "domicile-certificate": {
    national: { url: "https://serviceonline.gov.in", name: "ServicePlus Portal", classification: "ServicePlus Portal" },
    delhi: { url: "https://edistrict.delhigovt.nic.in", name: "Delhi e-District Portal", classification: "eDistrict Portal" },
    up: { url: "https://edistrict.up.gov.in", name: "UP e-District Portal", classification: "eDistrict Portal" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://serviceonline.bihar.gov.in", name: "Bihar RTPS Portal", classification: "RTPS Portal" },
    rajasthan: { url: "https://sso.rajasthan.gov.in", name: "Rajasthan Single Sign-On", classification: "State Government Portal" }
  },
  "ration-card": {
    national: { url: "https://nfsa.gov.in", name: "National Food Security Portal", classification: "National Government Portal" },
    delhi: { url: "https://nfs.delhi.gov.in", name: "Delhi Food Security Dept Portal", classification: "Department Website" },
    up: { url: "https://fcs.up.gov.in", name: "UP Food & Civil Supplies Portal", classification: "Department Website" },
    maharashtra: { url: "https://mahafood.gov.in", name: "Maharashtra Food Civil Supplies Dept", classification: "Department Website" },
    karnataka: { url: "https://ahara.kar.nic.in" , name: "Karnataka Food Civil Supplies Dept", classification: "Department Website" },
    bihar: { url: "http://epds.bihar.gov.in", name: "Bihar EPDS Dept Portal", classification: "Department Website" },
    rajasthan: { url: "https://food.rajasthan.gov.in", name: "Rajasthan Food Department Portal", classification: "Department Website" }
  },
  "old-age-pension": {
    national: { url: "https://nsap.nic.in", name: "National Social Assistance Programme", classification: "National Government Portal" },
    delhi: { url: "https://socialwelfare.delhi.gov.in", name: "Delhi Social Welfare Dept Portal", classification: "Department Website" },
    up: { url: "https://sspy-up.gov.in", name: "UP Social Security Pension Portal", classification: "Department Website" },
    maharashtra: { url: "https://aaplesarkar.mahaonline.gov.in", name: "Aaple Sarkar Portal", classification: "State Government Portal" },
    karnataka: { url: "https://sevasindhu.karnataka.gov.in", name: "Seva Sindhu Portal", classification: "State Government Portal" },
    bihar: { url: "https://www.sspmis.bihar.gov.in", name: "Social Security Pension Bihar", classification: "Department Website" },
    rajasthan: { url: "https://sjsp.rajasthan.gov.in", name: "Rajasthan Social Justice Security Portal", classification: "Department Website" }
  },
  "scholarship": {
    national: { url: "https://scholarships.gov.in", name: "National Scholarship Portal", classification: "National Government Portal" },
    delhi: { url: "https://scholarships.gov.in", name: "National Scholarship Portal (Delhi Access)", classification: "National Government Portal" },
    up: { url: "https://scholarship.up.gov.in", name: "UP Scholarship Portal", classification: "State Government Portal" },
    maharashtra: { url: "https://mahadbt.maharashtra.gov.in", name: "MahaDBT Scholarship Portal", classification: "State Government Portal" },
    karnataka: { url: "https://ssp.postmatric.karnataka.gov.in", name: "Karnataka Post Matric Portal", classification: "State Government Portal" },
    bihar: { url: "https://pmsonline.bih.nic.in", name: "Bihar Post Matric Scholarship Portal", classification: "Department Website" },
    rajasthan: { url: "https://sjms.rajasthan.gov.in", name: "Rajasthan SJMS Portal", classification: "Department Website" }
  },
  "ayushman-bharat": {
    national: { url: "https://pmjay.gov.in", name: "Pradhan Mantri Jan Arogya Yojana Portal", classification: "National Government Portal" },
    delhi: { url: "https://pmjay.gov.in", name: "PMJAY Portal (Delhi Service)", classification: "National Government Portal" },
    up: { url: "https://pmjay.gov.in", name: "PMJAY Portal (UP Service)", classification: "National Government Portal" },
    maharashtra: { url: "https://pmjay.gov.in", name: "PMJAY Portal (MH Service)", classification: "National Government Portal" },
    karnataka: { url: "https://pmjay.gov.in", name: "PMJAY Portal (KA Service)", classification: "National Government Portal" },
    bihar: { url: "https://pmjay.gov.in", name: "PMJAY Portal (Bihar Service)", classification: "National Government Portal" },
    rajasthan: { url: "https://pmjay.gov.in", name: "PMJAY Portal (Rajasthan Service)", classification: "National Government Portal" }
  },
  "pm-kisan": {
    national: { url: "https://pmkisan.gov.in", name: "PM Kisan Samman Nidhi Central Portal", classification: "National Government Portal" },
    delhi: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (Delhi Access)", classification: "National Government Portal" },
    up: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (UP Access)", classification: "National Government Portal" },
    maharashtra: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (MH Access)", classification: "National Government Portal" },
    karnataka: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (KA Access)", classification: "National Government Portal" },
    bihar: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (Bihar Access)", classification: "National Government Portal" },
    rajasthan: { url: "https://pmkisan.gov.in", name: "PM Kisan Central Portal (Rajasthan Access)", classification: "National Government Portal" }
  }
};

/**
 * Resolves the highest-priority official government portal for a service and state.
 */
export function getPortalForServiceAndState(serviceId: string, stateId: string): PortalInfo {
  const serviceDirectory = PORTAL_DIRECTORY[serviceId] || PORTAL_DIRECTORY["income-certificate"];
  
  // Normalize state id
  let normalizedState = (stateId || "national").toLowerCase().trim();
  if (normalizedState === "uttar_pradesh" || normalizedState === "uttar pradesh" || normalizedState === "up") {
    normalizedState = "up";
  }
  if (normalizedState === "madhya_pradesh") {
    normalizedState = "mp";
  }
  
  // Resolve mapping or fallback to national
  const portal = serviceDirectory[normalizedState] || serviceDirectory["national"];
  return portal;
}
