// ─────────────────────────────────────────────────────────────
//  Frontend-only mock API  –  no backend required
//  All data lives in localStorage under "medkhoj_*" keys.
// ─────────────────────────────────────────────────────────────

const MEDICINE_DB = {
  'crocin 500mg': {
    name: 'Crocin 500mg', manufacturer: 'GSK', quantity: '15 tablets',
    price: 32, category: 'Analgesic / Antipyretic', whenToTake: 'After meals',
    sideEffects: 'Rare: nausea, liver stress with overdose',
    explanation: 'Paracetamol-based painkiller & fever reducer. Widely used for headache, cold and mild pain.',
    composition: [{ ingredient: 'Paracetamol', dosage: '500mg' }],
    alternatives: [
      { name: 'Calpol 500mg', manufacturer: 'GlaxoSmithKline', price: 18 },
      { name: 'Paracip 500mg', manufacturer: 'Cipla', price: 14 },
      { name: 'Pacimol 500mg', manufacturer: 'Ipca', price: 12 },
    ],
  },
  'augmentin 625mg': {
    name: 'Augmentin 625mg', manufacturer: 'GSK', quantity: '6 tablets',
    price: 210, category: 'Antibiotic', whenToTake: 'With meals',
    sideEffects: 'Diarrhoea, nausea, skin rash',
    explanation: 'Broad-spectrum antibiotic for bacterial infections of ear, throat, lungs and urinary tract.',
    composition: [{ ingredient: 'Amoxicillin', dosage: '500mg' }, { ingredient: 'Clavulanic Acid', dosage: '125mg' }],
    alternatives: [
      { name: 'Mox CV 625', manufacturer: 'Aristo', price: 98 },
      { name: 'Clavam 625', manufacturer: 'Alkem', price: 110 },
      { name: 'Amoxyclav 625', manufacturer: 'Cipla', price: 125 },
    ],
  },
  'pantoprazole 40mg': {
    name: 'Pantoprazole 40mg', manufacturer: 'Sun Pharma', quantity: '15 tablets',
    price: 85, category: 'Antacid / PPI', whenToTake: 'Before meals (empty stomach)',
    sideEffects: 'Headache, diarrhoea, stomach pain',
    explanation: 'Proton pump inhibitor that reduces stomach acid. Used for GERD, ulcers and acidity.',
    composition: [{ ingredient: 'Pantoprazole Sodium', dosage: '40mg' }],
    alternatives: [
      { name: 'Pan 40', manufacturer: 'Alkem', price: 42 },
      { name: 'Pantocid 40', manufacturer: 'Sun Pharma', price: 38 },
      { name: 'Pantop 40', manufacturer: 'Aristo', price: 35 },
    ],
  },
  'dolo 650mg': {
    name: 'Dolo 650mg', manufacturer: 'Micro Labs', quantity: '15 tablets',
    price: 30, category: 'Analgesic / Antipyretic', whenToTake: 'After meals',
    sideEffects: 'Rare at prescribed dose; avoid alcohol',
    explanation: 'Higher-dose paracetamol used for stronger fever and pain relief, popular during flu season.',
    composition: [{ ingredient: 'Paracetamol', dosage: '650mg' }],
    alternatives: [
      { name: 'Crocin Advance 650mg', manufacturer: 'GSK', price: 28 },
      { name: 'Paracip 650mg', manufacturer: 'Cipla', price: 22 },
      { name: 'Pyrigesic 650mg', manufacturer: 'East India Pharma', price: 18 },
    ],
  },
  'metformin 500mg': {
    name: 'Metformin 500mg', manufacturer: 'Sun Pharma', quantity: '20 tablets',
    price: 28, category: 'Anti-diabetic', whenToTake: 'With or after meals',
    sideEffects: 'Nausea, stomach upset (usually reduces over time)',
    explanation: 'First-line treatment for Type 2 diabetes. Lowers blood glucose by reducing liver glucose production.',
    composition: [{ ingredient: 'Metformin Hydrochloride', dosage: '500mg' }],
    alternatives: [
      { name: 'Glycomet 500mg', manufacturer: 'USV', price: 18 },
      { name: 'Glumet 500mg', manufacturer: 'Zydus', price: 15 },
      { name: 'Obimet 500mg', manufacturer: 'Glenmark', price: 14 },
    ],
  },
  'cetirizine 10mg': {
    name: 'Cetirizine 10mg', manufacturer: 'Cipla', quantity: '10 tablets',
    price: 35, category: 'Antihistamine', whenToTake: 'At bedtime (causes drowsiness)',
    sideEffects: 'Drowsiness, dry mouth',
    explanation: 'Second-generation antihistamine for allergic rhinitis, urticaria (hives) and hay fever.',
    composition: [{ ingredient: 'Cetirizine Hydrochloride', dosage: '10mg' }],
    alternatives: [
      { name: 'Cetzine 10mg', manufacturer: 'Cipla', price: 18 },
      { name: 'Okacet 10mg', manufacturer: 'Cipla', price: 15 },
      { name: 'Alerid 10mg', manufacturer: 'Cipla', price: 14 },
    ],
  },
  'azithromycin 500mg': {
    name: 'Azithromycin 500mg', manufacturer: 'Cipla', quantity: '3 tablets',
    price: 145, category: 'Antibiotic (Macrolide)', whenToTake: 'Once daily on empty stomach',
    sideEffects: 'Nausea, abdominal pain, diarrhoea',
    explanation: 'Short-course antibiotic for respiratory, skin and ear infections. Effective against atypical bacteria.',
    composition: [{ ingredient: 'Azithromycin', dosage: '500mg' }],
    alternatives: [
      { name: 'Zithromax 500mg', manufacturer: 'Pfizer', price: 110 },
      { name: 'Azibact 500mg', manufacturer: 'Cipla', price: 88 },
      { name: 'Azee 500mg', manufacturer: 'Cipla', price: 75 },
    ],
  },
  'combiflam': {
    name: 'Combiflam', manufacturer: 'Sanofi', quantity: '20 tablets',
    price: 54, category: 'Analgesic / Anti-inflammatory', whenToTake: 'After meals',
    sideEffects: 'Stomach irritation, avoid in kidney/liver conditions',
    explanation: 'Combination of Ibuprofen and Paracetamol for stronger pain and fever relief.',
    composition: [{ ingredient: 'Ibuprofen', dosage: '400mg' }, { ingredient: 'Paracetamol', dosage: '325mg' }],
    alternatives: [
      { name: 'Brufen Plus', manufacturer: 'Abbott', price: 38 },
      { name: 'Ibugesic Plus', manufacturer: 'Cipla', price: 32 },
      { name: 'Maxofen-P', manufacturer: 'Micro Labs', price: 28 },
    ],
  },
  'omeprazole 20mg': {
    name: 'Omeprazole 20mg', manufacturer: 'AstraZeneca', quantity: '15 capsules',
    price: 65, category: 'Antacid / PPI', whenToTake: '30 minutes before breakfast',
    sideEffects: 'Headache, diarrhoea, nausea',
    explanation: 'Proton pump inhibitor for acid reflux, peptic ulcers and GERD. Reduces gastric acid production.',
    composition: [{ ingredient: 'Omeprazole', dosage: '20mg' }],
    alternatives: [
      { name: 'Omez 20mg', manufacturer: 'Dr. Reddy\'s', price: 32 },
      { name: 'Ocid 20mg', manufacturer: 'Cipla', price: 28 },
      { name: 'Lomac 20mg', manufacturer: 'Cipla', price: 25 },
    ],
  },
};

// ── localStorage keys ──
const SAVINGS_KEY = 'medkhoj_savings';
const REMINDERS_KEY = 'medkhoj_reminders';

function readKey(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function writeKey(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ── Medicine search ──
export function searchMedicine(name) {
  return new Promise((resolve, reject) => {
    const key = name.trim().toLowerCase();
    // Try exact match first, then partial
    let result = MEDICINE_DB[key];
    if (!result) {
      const found = Object.keys(MEDICINE_DB).find((k) => k.includes(key) || key.includes(k));
      result = found ? MEDICINE_DB[found] : null;
    }
    if (result) {
      resolve({ data: { data: result } });
    } else {
      // Generic fallback
      resolve({
        data: {
          data: {
            name: name.trim(),
            manufacturer: 'Various',
            quantity: 'N/A',
            price: 100,
            category: 'General',
            whenToTake: 'As prescribed',
            sideEffects: 'Consult your doctor',
            explanation: `No pre-loaded data found for "${name}". Please consult a pharmacist for generic alternatives.`,
            composition: [],
            alternatives: [],
          },
        },
      });
    }
  });
}

export function getSuggestions() {
  return Promise.resolve({ data: { data: Object.values(MEDICINE_DB).map((m) => m.name) } });
}

// ── Savings ──
export function saveSaving(data) {
  return new Promise((resolve) => {
    const savings = readKey(SAVINGS_KEY);
    const entry = { ...data, _id: uid(), createdAt: new Date().toISOString() };
    savings.unshift(entry);
    writeKey(SAVINGS_KEY, savings);
    resolve({ data: { success: true, entry } });
  });
}

export function getSavings() {
  return new Promise((resolve) => {
    const savings = readKey(SAVINGS_KEY);
    const total = savings.reduce((sum, s) => sum + (s.amountSaved || Math.max(0, (s.originalPrice || 0) - (s.alternativePrice || 0))), 0);

    // Build monthly aggregation
    const monthMap = {};
    savings.forEach((s) => {
      const d = new Date(s.createdAt);
      const label = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
      monthMap[label] = (monthMap[label] || 0) + (s.amountSaved || Math.max(0, (s.originalPrice || 0) - (s.alternativePrice || 0)));
    });
    const monthly = Object.entries(monthMap).map(([month, amount]) => ({ month, amount: Math.round(amount) }));

    resolve({ data: { data: savings, total: Math.round(total), monthly } });
  });
}

// ── Reminders ──
export function createReminder(data) {
  return new Promise((resolve) => {
    const reminders = readKey(REMINDERS_KEY);
    const entry = { ...data, _id: uid(), createdAt: new Date().toISOString() };
    reminders.unshift(entry);
    writeKey(REMINDERS_KEY, reminders);
    resolve({ data: { success: true, entry } });
  });
}

export function getReminders() {
  return new Promise((resolve) => {
    resolve({ data: { data: readKey(REMINDERS_KEY) } });
  });
}

export function deleteReminder(id) {
  return new Promise((resolve) => {
    const reminders = readKey(REMINDERS_KEY).filter((r) => r._id !== id);
    writeKey(REMINDERS_KEY, reminders);
    resolve({ data: { success: true } });
  });
}

// ── Image scan (mock) ──
export function scanImage(formData) {
  return new Promise((resolve) => {
    // Randomly pick a medicine from the DB as a mock "scan result"
    const names = Object.values(MEDICINE_DB).map((m) => m.name);
    const picked = names[Math.floor(Math.random() * names.length)];
    resolve({ data: { medicines: [picked] } });
  });
}

// ── Chat history (localStorage) ──
const CHAT_KEY = 'medkhoj_chat';

export function getChatHistory() {
  return new Promise((resolve) => {
    resolve({ data: { data: readKey(CHAT_KEY) } });
  });
}

export function saveChat(messages) {
  return new Promise((resolve) => {
    writeKey(CHAT_KEY, messages);
    resolve({ data: { success: true } });
  });
}
