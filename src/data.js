/**
 * Kura — Data constants
 * Pure data — no React imports.
 */

// Keep demo-only values behind VITE_DEMO_MODE in the app. Dates are calculated
// at runtime by utils.jsx so document status never becomes stale.
export const DEMO_PIN = '123456';

// ── Document categories ──────────────────────────────────────────────────────
export const VAULT_CAT = {
  all:       { label: 'All Documents', color: '#8A9A9C' },
  identity:  { label: 'Identity',      color: '#D4A24A' },
  medical:   { label: 'Medical',       color: '#5FC9A8' },
  financial: { label: 'Financial',     color: '#E8845A' },
  property:  { label: 'Property',      color: '#6FA8D6' },
  legal:     { label: 'Legal',         color: '#B5C27A' },
};

// ── Demo documents (used on first vault initialisation) ──────────────────────
export const DOCS0 = [
  { id:1,  name:'Aadhar Card',         cat:'identity',  num:'XXXX XXXX 4521',      by:'UIDAI, India',                  issued:'2015-06-10', expires:null,         notes:'Primary government ID' },
  { id:2,  name:'PAN Card',            cat:'identity',  num:'ABCDE1234F',           by:'Income Tax Dept.',             issued:'2018-03-20', expires:null,         notes:'Required for transactions ≥ ₹50k' },
  { id:3,  name:"Driver's License",    cat:'identity',  num:'KA01-2020-0045123',    by:'Karnataka RTO',                issued:'2020-03-15', expires:'2040-03-15', notes:'' },
  { id:4,  name:'Passport',            cat:'identity',  num:'M1234567',             by:'Min. of External Affairs',     issued:'2021-08-20', expires:'2031-08-19', notes:'36 pages' },
  { id:5,  name:'Health Insurance',    cat:'medical',   num:'STAR-HI-2026-890123',  by:'Star Health Insurance',        issued:'2026-01-01', expires:'2026-07-10', notes:'₹5 Lakhs sum insured' },
  { id:6,  name:'COVID Vaccination',   cat:'medical',   num:'COWIN-23901127',        by:'Ministry of Health',          issued:'2021-09-15', expires:null,         notes:'2 doses + booster (Mar 2022)' },
  { id:7,  name:'Blood Group Report',  cat:'medical',   num:'APL-2024-BLR-00123',   by:'Apollo Diagnostics, BLR',     issued:'2024-11-20', expires:null,         notes:'O+ · Rh: Positive' },
  { id:8,  name:'Voter ID (EPIC)',     cat:'identity',  num:'KA/24/152/345678',     by:'Election Commission of India', issued:'2020-01-10', expires:null,         notes:'' },
  { id:9,  name:'Ophthalmology Rx',    cat:'medical',   num:'RX-2026-01-14523',     by:'Manipal Hospital, BLR',       issued:'2026-01-14', expires:'2026-04-14', notes:'-0.75/-1.00 OD/OS' },
  { id:10, name:'EPF Account',         cat:'financial', num:'KA/1234/56789',         by:'EPFO, India',                 issued:'2022-06-01', expires:null,         notes:'UAN: 100000000000' },
  { id:11, name:'Rental Agreement',    cat:'property',  num:'BLR-RENT-2025-4521',   by:'Notary Public, Bengaluru',    issued:'2025-06-01', expires:'2026-05-31', notes:'1BHK Koramangala' },
];

// ── Emergency card ───────────────────────────────────────────────────────────
// Production vaults start with an empty card. Demo values are only used when
// VITE_DEMO_MODE is explicitly enabled.
export const EMPTY_EMERGENCY = {
  bloodType:   '',
  allergies:   [],
  medications: [],
  conditions:  [],
  contact:     { name: '', phone: '' },
  donor:       false,
};

export const DEMO_EMERGENCY = {
  bloodType:   'O+',
  allergies:   ['Penicillin'],
  medications: ['None currently'],
  conditions:  ['Mild myopia (corrected)'],
  contact:     { name: 'Mom', phone: '+91 98765 43210' },
  donor:       true,
};


