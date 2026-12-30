// Code lists used by the validator.
// No official complete list of state/RoC codes was found, so a code missing
// from STATE_CODES is reported as "unverified", not as an error.

export const STATE_CODES = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LD: 'Lakshadweep',
  LH: 'Ladakh',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  UT: 'Uttarakhand',
  WB: 'West Bengal',
  // Registrar of Companies (RoC) codes that are not state codes
  PN: 'Maharashtra (RoC Pune)',
  TZ: 'Tamil Nadu (RoC Coimbatore)',
  // RoC offices opened on 16 February 2026 (codes from secondary sources)
  DC: 'Delhi (RoC Delhi-II)',
  ME: 'Maharashtra (RoC Nagpur)',
  MR: 'Maharashtra (RoC Mumbai-II)',
  UW: 'Uttar Pradesh (RoC UP-II)',
  WR: 'West Bengal (RoC Kolkata-II)',
}

export const NEW_ROC_CODES = ['DC', 'ME', 'MR', 'UW', 'WR']

// Codes people often type by mistake. These are only hints.
export const STATE_HINTS = {
  CG: 'CT',
  UK: 'UR or UT',
  UA: 'UR or UT',
  LA: 'LH',
}

export const COMPANY_TYPES = {
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  GOI: 'Union Government Company',
  SGC: 'State Government Company',
  NPL: 'Not-for-profit Company (Section 8, earlier Section 25)',
  FLC: 'Public Limited Company (foreign subsidiary)',
  FTC: 'Private Limited Company (foreign subsidiary)',
  GAP: 'Public Company (guarantee and association)',
  GAT: 'Private Company (guarantee and association)',
  ULL: 'Public Company with Unlimited Liability',
  ULT: 'Private Company with Unlimited Liability',
}